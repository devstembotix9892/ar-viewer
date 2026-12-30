// Live mode of the AR viewer: opened by the "Live on phone" button of the
// Blockzie 3D editor with a link like /ar-viewer/#s=<session id>.
// Loads the GLB of the scene once and then follows the movement messages.
// The messages are written in blockzie-gui, src/components/three-editor/live-view.
(function () {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const sessionId = params.get('s') || '';
  if (!/^[0-9a-f]{32}$/.test(sessionId)) return;

  const DEFAULT_BROKER = 'wss://broker.hivemq.com:8884/mqtt';
  // Anyone who knows the link could send messages, so models load only from our storage.
  const MODEL_PREFIX = 'https://storage.googleapis.com/';
  const SILENCE_MS = 9000;
  const SMOOTHING = 10;
  // Longest side of the scene in the units of the #model entity.
  const FIT_SIZE = 5;

  /**
   * @param {object} entity the A-Frame entity that gets the scene
   * @param {{getBox: Function, onSize: Function, onBackground: Function}} view measures a model;
   *   is told the size and the background of the scene
   */
  const start = (entity, { getBox, onSize, onBackground }) => {
    const THREE = window.AFRAME.THREE;
    const fit = new THREE.Group();
    entity.setObject3D('live', fit);

    let revision = -1;
    let root = null;
    let isFitted = false;
    let loading = false;
    let failed = false;
    let playing = false;
    let stopped = false;
    let lastMessageAt = 0;
    let picture = null; // the background that came with the model
    let color = null; // null: use the picture, -1: no background
    const showBackground = () => {
      if (color === null) onBackground(picture);
      else onBackground(color < 0 ? null : { color });
    };
    let targets = new Map();
    let objects = new Map();

    const applyLook = (object, values) => {
      object.visible = values !== 0 && values[10] === 1;
      if (values === 0 || values.length < 13) return;
      object.traverse((part) => {
        if (!part.isMesh && !part.isLine && !part.isPoints) return;
        // A child with its own id gets its own colour.
        let owner = part;
        while (owner !== object && typeof owner.userData.liveId === 'undefined') owner = owner.parent;
        if (owner !== object) return;
        if (values[11] >= 0 && part.material.color) part.material.color.setHex(values[11]);
        part.material.opacity = values[12];
        if (values[12] < 1 && !part.material.transparent) {
          part.material.transparent = true;
          part.material.needsUpdate = true;
        }
      });
    };

    const snap = (object, values) => {
      if (values === 0) return;
      object.position.fromArray(values, 0);
      object.quaternion.fromArray(values, 3);
      object.scale.fromArray(values, 7);
    };

    const dispose = (model) => model.traverse((part) => {
      if (part.geometry) part.geometry.dispose();
      if (part.material) {
        Object.values(part.material).forEach((value) => value && value.isTexture && value.dispose());
        part.material.dispose();
      }
    });

    // Only the first model sets the size, so that the scene does not jump later.
    const fitModel = (model) => {
      const box = getBox(model);
      if (box.isEmpty()) return;
      const size = box.getSize(new THREE.Vector3());
      const scale = FIT_SIZE / Math.max(size.x, size.y, size.z, 0.001);
      fit.scale.setScalar(scale);
      fit.position.copy(box.getCenter(new THREE.Vector3())).multiplyScalar(-scale);
      isFitted = true;
      onSize(size.multiplyScalar(scale));
    };

    const showModel = (model) => {
      if (root) {
        fit.remove(root);
        dispose(root);
      }
      objects = new Map();
      root = model;
      if (!model) return;
      picture = null;
      model.traverse((part) => {
        const { background } = part.userData;
        if (background && background.image) picture = background;
        if (part.material) {
          // The loader shares one material between objects, but each needs its own colour.
          part.material = part.material.clone();
          // This page draws without colour management, so textures must stay as they are.
          ['map', 'emissiveMap'].forEach((slot) => {
            if (part.material[slot]) part.material[slot].encoding = THREE.LinearEncoding;
          });
        }
        if (part.isSkinnedMesh) part.frustumCulled = false;
        const id = part.userData.liveId;
        if (typeof id !== 'undefined' && !objects.has(id)) objects.set(id, part);
      });
      objects.forEach((object, id) => {
        const values = targets.get(id);
        if (typeof values === 'undefined') return;
        snap(object, values);
        applyLook(object, values);
      });
      if (!isFitted) fitModel(model);
      fit.add(model);
      showBackground();
    };

    const loadModel = (url, wanted, attempt) => {
      failed = false;
      loading = false;
      if (!url) {
        showModel(null);
        return;
      }
      if (!url.startsWith(MODEL_PREFIX)) {
        failed = true;
        return;
      }
      loading = true;
      new THREE.GLTFLoader().load(url, (gltf) => {
        if (wanted !== revision) return;
        loading = false;
        showModel(gltf.scene);
      }, undefined, (error) => {
        if (wanted !== revision) return;
        console.error('Live model failed:', error);
        if (attempt < 3) {
          setTimeout(() => wanted === revision && loadModel(url, wanted, attempt + 1), 1500);
        } else {
          loading = false;
          failed = true;
        }
      });
    };

    let askedAt = 0;
    // Used when frames of a scene arrive before the full message that starts it.
    const askForAll = () => {
        if (Date.now() - askedAt < 500) return;
        askedAt = Date.now();
        send('hi');
    };

    const receive = (message) => {
      lastMessageAt = Date.now();
      stopped = Boolean(message.bye);
      if (stopped) return;
      if (message.r !== revision) {
        // A new revision starts with a full message. Partial ones cannot be used.
        if (!message.f) {
          askForAll();
          return;
        }
        revision = message.r;
        targets = new Map();
        objects = new Map();
        loadModel(message.u, revision, 0);
      }
      Object.keys(message.n || {}).forEach((key) => {
        const id = Number(key);
        const values = message.n[key];
        targets.set(id, values);
        const object = objects.get(id);
        if (!object) return;
        const wasHidden = !object.visible;
        applyLook(object, values);
        if (wasHidden) snap(object, values);
      });
      if ('p' in message) playing = message.p === 1;
      if ('b' in message && message.b !== color) {
        color = Number.isInteger(message.b) ? message.b : null;
        // The first background comes together with the model.
        if (root) showBackground();
      }
    };

    const phoneId = Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => byte.toString(16)).join('');
    const topic = `blockzie/live3d/${sessionId}`;
    const client = window.mqtt.connect(params.get('b') || DEFAULT_BROKER, {
      reconnectPeriod: 2000,
      connectTimeout: 10000
    });
    const send = (type) => {
      if (client.connected) client.publish(`${topic}/up`, JSON.stringify({ id: phoneId, t: type }));
    };
    client.on('connect', () => client.subscribe(`${topic}/down`, { qos: 1 }, () => send('hi')));
    client.on('message', (name, payload) => {
      try {
        receive(JSON.parse(payload.toString()));
      } catch (error) {
        console.error('Live message failed:', error);
      }
    });
    let beat = 0;
    setInterval(() => {
      beat += 1;
      // Ask for everything until it came, then only say that we are still here.
      if (revision < 0 || Date.now() - lastMessageAt > SILENCE_MS) send('hi');
      else if (beat % 2 === 0) send('on');
    }, 2000);
    window.addEventListener('pagehide', () => send('bye'));
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') send('hi');
    });

    const position = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    let before = performance.now();
    const animate = (now) => {
      requestAnimationFrame(animate);
      const blend = 1 - Math.exp(-SMOOTHING * Math.min((now - before) / 1000, 0.1));
      before = now;
      objects.forEach((object, id) => {
        const values = targets.get(id);
        if (!values) return;
        object.position.lerp(position.fromArray(values, 0), blend);
        object.quaternion.slerp(quaternion.fromArray(values, 3), blend);
        object.scale.lerp(scale.fromArray(values, 7), blend);
      });
    };
    requestAnimationFrame(animate);

    /** @param {boolean} isPlaced false until the scene is in front of the camera */
    return (isPlaced) => {
      if (stopped) return 'The computer stopped sharing';
      if (!client.connected) return 'Connecting...';
      if (Date.now() - lastMessageAt > SILENCE_MS) return 'Waiting for the computer...';
      if (failed) return '⚠️ Failed to load model.';
      if (loading) return '⏳ Loading 3D scene...';
      if (!isPlaced) return 'Starting...';
      return playing ? '🟢 Live' : 'Press Run on the computer';
    };
  };

  window.BlockzieLive = { start };
})();
