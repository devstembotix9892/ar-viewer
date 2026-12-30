import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const MINDAR_URL = 'https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-image.prod.js';
const QRCODE_URL = 'https://cdn.jsdelivr.net/npm/qrcode@1.5.4/+esm';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const setStatus = (text) => { $('status').textContent = text; };

// ---------------------------------------------------------------- scene
// holder (follows the anchor or marker) > root (position) > pivot (user turn and size) > model

const renderer = new THREE.WebGLRenderer({ canvas: $('canvas'), antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, 1, 0.01, 1000);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const sun = new THREE.DirectionalLight(0xffffff, 1.5);
sun.position.set(1, 3, 2);
scene.add(sun);

const holder = new THREE.Group();
const root = new THREE.Group();
const pivot = new THREE.Group();
scene.add(holder);
holder.add(root);
root.add(pivot);
root.visible = false;

const reticle = new THREE.Mesh(
    new THREE.RingGeometry(0.07, 0.09, 40).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0xf97316 })
);
reticle.matrixAutoUpdate = false;
reticle.visible = false;
scene.add(reticle);

let experience = {};
let model = null;
let parts = [];          // top-level objects, in the order the editor exported them
let mixer = null;
let clipGroups = [];     // [{ owner, actions }]
let mode = 'start';      // start | room | image | preview
let dragMode = 'move';
let baseScale = 1;
const clock = new THREE.Clock();
const effects = new Set();

function resize() {
    if (renderer.xr.isPresenting) return;
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    if (mode === 'image') fitCameraToVideo();
}
addEventListener('resize', resize);

// ---------------------------------------------------------------- model

async function loadModel(url) {
    const gltf = await new GLTFLoader().loadAsync(url, (e) => {
        if (e.total) setStatus(`Loading 3D model... ${Math.round(e.loaded / e.total * 100)}%`);
    });

    gltf.scene.traverse((o) => { if (o.userData.arExperience) experience = o.userData.arExperience; });
    model = gltf.scene;
    const exportRoot = model.children.find((o) => o.userData.arExperience);
    parts = exportRoot ? exportRoot.children.slice() : model.children.slice();

    // Skinned and animated models: size them in their first pose.
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    if (box.isEmpty()) throw new Error('The model has nothing to show.');
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const unit = 1 / Math.max(size.x, size.y, size.z, 1e-6);
    model.scale.setScalar(unit);
    model.position.set(-center.x * unit, -box.min.y * unit, -center.z * unit);
    pivot.add(model);

    setupClips(gltf.animations);
}

function setupClips(clips) {
    if (!clips.length) return;
    mixer = new THREE.AnimationMixer(model);
    const meta = new Map((experience.clips || []).map((c) => [c.name, c.group]));
    const groups = new Map();
    clips.forEach((clip, i) => {
        // Files not made by the editor have no groups: play everything.
        const key = meta.has(clip.name) ? meta.get(clip.name) : `clip-${i}`;
        if (!groups.has(key)) groups.set(key, { owner: null, actions: [], current: -1 });
        const group = groups.get(key);
        group.actions.push(mixer.clipAction(clip));
        for (const track of clip.tracks) {
            if (group.owner) break;
            const { nodeName } = THREE.PropertyBinding.parseTrackName(track.name);
            group.owner = actionOwner(THREE.PropertyBinding.findNode(model, nodeName));
        }
    });
    clipGroups = [...groups.values()];
    for (const group of clipGroups) {
        if (group.owner?.userData.arAction.type !== 'animation') playNextClip(group);
    }
}

function playNextClip(group) {
    const previous = group.actions[group.current];
    group.current += 1;
    if (group.current >= group.actions.length) group.current = previous ? -1 : 0;
    const next = group.actions[group.current];
    if (previous) previous.fadeOut(0.25);
    if (next) next.reset().fadeIn(0.25).play();
}

// ---------------------------------------------------------------- tap actions

function actionOwner(object) {
    while (object && object !== model) {
        if (object.userData.arAction) return object;
        object = object.parent;
    }
    return null;
}

const isShown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };

function runEffect(target, seconds, update, done) {
    for (const e of effects) if (e.target === target) { e.done(); effects.delete(e); }
    effects.add({ target, seconds, time: 0, update, done });
}

let audio = null;
function stopSound() {
    audio?.pause();
    audio = null;
    if ('speechSynthesis' in window) speechSynthesis.cancel();
}
function playSound(src, spokenText) {
    stopSound();
    if (src) {
        audio = new Audio(src);
        audio.play().catch((err) => console.warn('Sound could not play', err));
    } else if (spokenText && 'speechSynthesis' in window) {
        speechSynthesis.speak(new SpeechSynthesisUtterance(spokenText));
    }
}

let infoTimer = 0;
function showInfo(text) {
    $('info').textContent = text;
    $('info').hidden = false;
    clearTimeout(infoTimer);
    infoTimer = setTimeout(() => { $('info').hidden = true; }, 5000);
}

function runAction(object) {
    const action = object.userData.arAction;
    if (action.text) showInfo(action.text);
    if (action.audio) playSound(action.audio);

    if (action.type === 'animation') {
        clipGroups.filter((g) => g.owner === object).forEach(playNextClip);
    } else if (action.type === 'spin') {
        const start = object.quaternion.clone();
        const turn = new THREE.Quaternion();
        const up = new THREE.Vector3(0, 1, 0);
        runEffect(object, 1, (t) => object.quaternion.copy(start).premultiply(turn.setFromAxisAngle(up, t * Math.PI * 2)),
            () => object.quaternion.copy(start));
    } else if (action.type === 'jump') {
        const y = object.position.y;
        const height = new THREE.Box3().setFromObject(object).getSize(new THREE.Vector3()).y /
            (object.parent.getWorldScale(new THREE.Vector3()).y || 1);
        runEffect(object, 0.7, (t) => { object.position.y = y + Math.sin(t * Math.PI) * height * 0.6; },
            () => { object.position.y = y; });
    } else if (action.type === 'grow') {
        const start = object.scale.clone();
        runEffect(object, 0.8, (t) => object.scale.copy(start).multiplyScalar(1 + Math.sin(t * Math.PI) * 0.5),
            () => object.scale.copy(start));
    } else if (action.type === 'color') {
        object.userData.arColored = !object.userData.arColored;
        object.traverse((o) => {
            if (!o.isMesh || Array.isArray(o.material) || !o.material.color) return;
            if (!o.userData.arMaterial) {
                o.userData.arMaterial = o.material;
                o.userData.arColorMaterial = o.material.clone();
                o.userData.arColorMaterial.color.set(action.color || '#f97316');
            }
            o.material = object.userData.arColored ? o.userData.arColorMaterial : o.userData.arMaterial;
        });
    }
}

// ---------------------------------------------------------------- touch: tap, move, turn, resize

const raycaster = new THREE.Raycaster();
const pointers = new Map();
let gesture = null;

function castFrom(x, y) {
    const cam = renderer.xr.isPresenting ? renderer.xr.getCamera().cameras[0] : camera;
    if (!cam) return false;
    raycaster.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam);
    return true;
}

// Where a touch meets the surface that the model stands on, in the holder's space.
function surfacePoint(x, y) {
    if (!castFrom(x, y)) return null;
    const normal = new THREE.Vector3(0, 1, 0).applyQuaternion(root.getWorldQuaternion(new THREE.Quaternion()));
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, root.getWorldPosition(new THREE.Vector3()));
    const point = raycaster.ray.intersectPlane(plane, new THREE.Vector3());
    // Near the horizon a tiny finger move would throw the model far away.
    if (!point || point.distanceTo(raycaster.ray.origin) > (mode === 'room' ? 8 : 100000)) return null;
    return holder.worldToLocal(point);
}

function setScale(value) {
    pivot.scale.setScalar(THREE.MathUtils.clamp(value, baseScale * 0.1, baseScale * 10));
}

function startGesture() {
    const p = [...pointers.values()];
    if (p.length === 1) {
        const at = surfacePoint(p[0].x, p[0].y);
        gesture = { offset: at ? root.position.clone().sub(at) : null, x: p[0].x };
    } else if (p.length >= 2) {
        gesture = {
            distance: Math.hypot(p[1].x - p[0].x, p[1].y - p[0].y) || 1,
            angle: Math.atan2(p[1].y - p[0].y, p[1].x - p[0].x),
            scale: pivot.scale.x,
            turn: pivot.rotation.y
        };
    } else {
        gesture = null;
    }
}

const touch = $('touch');
touch.addEventListener('pointerdown', (e) => {
    try { touch.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, tap: pointers.size === 0 });
    if (pointers.size > 1) pointers.forEach((p) => { p.tap = false; });
    startGesture();
});
touch.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    p.x = e.clientX;
    p.y = e.clientY;
    if (Math.hypot(p.x - p.startX, p.y - p.startY) > 10) p.tap = false;
    if (p.tap || !root.visible || !gesture) return;

    const list = [...pointers.values()];
    if (list.length === 1) {
        if (dragMode === 'rotate') {
            pivot.rotation.y += (p.x - gesture.x) * 0.01;
            gesture.x = p.x;
        } else if (gesture.offset) {
            const at = surfacePoint(p.x, p.y);
            if (at) {
                root.position.copy(at.add(gesture.offset));
                releaseAnchor();
            }
        }
    } else {
        const [a, b] = list;
        setScale(gesture.scale * Math.hypot(b.x - a.x, b.y - a.y) / gesture.distance);
        pivot.rotation.y = gesture.turn - (Math.atan2(b.y - a.y, b.x - a.x) - gesture.angle);
    }
});
function endPointer(e) {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    pointers.delete(e.pointerId);
    if (p.tap && e.type === 'pointerup') tap(p.x, p.y);
    if (!pointers.size && mode === 'room' && root.visible) wantAnchor = true;
    startGesture();
}
touch.addEventListener('pointerup', endPointer);
touch.addEventListener('pointercancel', endPointer);
touch.addEventListener('wheel', (e) => { if (root.visible) setScale(pivot.scale.x * (e.deltaY > 0 ? 0.92 : 1.08)); }, { passive: true });

function tap(x, y) {
    if (mode === 'room' && !root.visible) {
        if (reticle.visible) placeAtReticle();
        return;
    }
    if (!root.visible || !castFrom(x, y)) return;
    const hit = raycaster.intersectObject(model, true).find((h) => isShown(h.object));
    const owner = hit && actionOwner(hit.object);
    if (owner) runAction(owner);
}

$('tool-drag').onclick = () => setDragMode(dragMode === 'move' ? 'rotate' : 'move');
$('tool-bigger').onclick = () => setScale(pivot.scale.x * 1.2);
$('tool-smaller').onclick = () => setScale(pivot.scale.x / 1.2);
$('tool-stand').onclick = () => { root.rotation.x = root.rotation.x ? 0 : Math.PI / 2; };
$('tool-reset').onclick = () => {
    pivot.rotation.set(0, 0, 0);
    pivot.scale.setScalar(baseScale);
    if (mode === 'room') {
        releaseAnchor();
        root.visible = false;
        setStatus('Point at the floor or a table, then tap to place.');
    } else {
        root.position.set(0, 0, 0);
    }
};
function setDragMode(value) {
    dragMode = value;
    $('tool-drag').textContent = value === 'move' ? 'Drag: Move' : 'Drag: Rotate';
}

// ---------------------------------------------------------------- story

let step = 0;
let storyOpen = false;
function openStory() {
    if (storyOpen || !experience.steps?.length) return;
    storyOpen = true;
    showStep(0);
}
function showStep(index) {
    const steps = experience.steps;
    step = index;
    const s = steps[step];
    $('story').hidden = false;
    $('story-count').textContent = `${step + 1} of ${steps.length}`;
    $('story-title').textContent = s.title || '';
    $('story-text').textContent = s.text || '';
    $('story-back').disabled = step === 0;
    $('story-next').textContent = step === steps.length - 1 ? 'Start again' : 'Next';
    $('story-sound').hidden = !s.audio && !(s.text && 'speechSynthesis' in window);
    const only = Number.isInteger(s.show) ? s.show : -1;
    parts.forEach((part, i) => { part.visible = only < 0 || i === only; });
    stopSound();
    if (s.audio || s.speak) playSound(s.audio, s.text);
}
$('story-back').onclick = () => showStep(Math.max(0, step - 1));
$('story-next').onclick = () => showStep((step + 1) % experience.steps.length);
$('story-sound').onclick = () => playSound(experience.steps[step].audio, experience.steps[step].text);

// ---------------------------------------------------------------- mode switching

function enterMode(next, scale) {
    mode = next;
    baseScale = scale;
    storyOpen = false;
    root.position.set(0, 0, 0);
    root.rotation.set(0, 0, 0);
    pivot.rotation.set(0, 0, 0);
    pivot.scale.setScalar(scale);
    holder.matrixAutoUpdate = true;
    holder.position.set(0, 0, 0);
    holder.quaternion.identity();
    holder.scale.set(1, 1, 1);
    holder.updateMatrix();
    $('start').hidden = true;
    $('exit').hidden = false;
    $('tools').hidden = false;
    $('tool-stand').hidden = next !== 'image';
    setDragMode(next === 'preview' ? 'rotate' : 'move');
    clock.getDelta();
}

function backToStart(message = '') {
    mode = 'start';
    root.visible = false;
    reticle.visible = false;
    scene.background = null;
    stopSound();
    pointers.clear();
    for (const e of effects) e.done();
    effects.clear();
    for (const id of ['story', 'info', 'exit', 'tools']) $(id).hidden = true;
    $('start').hidden = false;
    $('support').textContent = message || supportText;
    setStatus('');
    resize();
}

$('exit').onclick = () => {
    if (mode === 'room') renderer.xr.getSession()?.end();
    else {
        if (mode === 'image') stopImageMode();
        backToStart();
    }
};

// ---------------------------------------------------------------- 3D preview

function startPreview() {
    enterMode('preview', 1);
    scene.background = new THREE.Color(0xdfe6f5);
    camera.fov = 50;
    camera.near = 0.01;
    camera.far = 1000;
    camera.position.set(0, 1.1, 2.4);
    camera.lookAt(0, 0.4, 0);
    resize();
    root.visible = true;
    setStatus('Drag to rotate, pinch or scroll to resize.');
    openStory();
}
$('start-preview').onclick = startPreview;

// ---------------------------------------------------------------- room: surface detection and placement

let hitSource = null;
let anchor = null;
let wantAnchor = false;
let anchorRequest = 0;

function releaseAnchor() {
    anchorRequest += 1;
    wantAnchor = false;
    anchor?.delete();
    anchor = null;
}

function placeAtReticle() {
    const position = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();
    reticle.matrix.decompose(position, quaternion, new THREE.Vector3());
    root.position.copy(position);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(quaternion);
    if (up.y > 0.8) {
        // On a floor or table, stand upright and face the person.
        const eye = new THREE.Vector3().setFromMatrixPosition(renderer.xr.getCamera().matrixWorld);
        root.rotation.set(0, Math.atan2(eye.x - position.x, eye.z - position.z), 0);
    } else {
        root.quaternion.copy(quaternion);
    }
    root.visible = true;
    reticle.visible = false;
    wantAnchor = true;
    setStatus('Drag to move, use two fingers to turn and resize, tap to interact.');
    openStory();
}

async function startRoom() {
    let session;
    try {
        session = await navigator.xr.requestSession('immersive-ar', {
            requiredFeatures: ['hit-test'],
            optionalFeatures: ['anchors', 'dom-overlay', 'local-floor'],
            domOverlay: { root: $('overlay') }
        });
    } catch (err) {
        console.error(err);
        backToStart(`AR could not start: ${err.message}`);
        return;
    }
    session.addEventListener('end', () => {
        hitSource = null;
        anchor = null;
        wantAnchor = false;
        renderer.xr.enabled = false;
        // three restores its own state on the same event first.
        setTimeout(() => backToStart(), 0);
    });

    enterMode('room', Number(experience.size) > 0 ? Number(experience.size) : 0.5);
    root.visible = false;
    setStatus('Move your phone slowly to find a surface...');
    renderer.xr.enabled = true;
    renderer.xr.setReferenceSpaceType('local');
    try {
        await renderer.xr.setSession(session);
        const viewerSpace = await session.requestReferenceSpace('viewer');
        hitSource = await session.requestHitTestSource({ space: viewerSpace });
    } catch (err) {
        console.error(err);
        setStatus('Surface detection is not available on this device.');
    }
}
$('start-room').onclick = startRoom;

function updateRoom(frame) {
    const space = renderer.xr.getReferenceSpace();
    if (!space) return;

    if (!root.visible) {
        const pose = hitSource && frame.getHitTestResults(hitSource)[0]?.getPose(space);
        if (pose) {
            reticle.matrix.fromArray(pose.transform.matrix);
            if (!reticle.visible) setStatus('Surface found. Tap to place.');
        } else if (reticle.visible) {
            setStatus('Move your phone slowly to find a surface...');
        }
        reticle.visible = !!pose;
        return;
    }

    if (wantAnchor && !anchor && !pointers.size) {
        wantAnchor = false;
        if (frame.createAnchor) {
            const request = ++anchorRequest;
            frame.createAnchor(new XRRigidTransform(root.position, root.quaternion), space).then((created) => {
                if (request === anchorRequest && mode === 'room') anchor = created;
                else created.delete();
            }).catch((err) => console.warn('No anchor; the model keeps its position', err));
        }
    }
    if (anchor && !pointers.size) {
        const pose = frame.getPose(anchor.anchorSpace, space);
        if (pose) {
            root.position.copy(pose.transform.position);
            root.quaternion.copy(pose.transform.orientation);
        }
    }
}

// ---------------------------------------------------------------- image: marker and target image tracking

let controller = null;
let imageRun = 0;
const video = $('camera');

const loadImage = (src) => new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('The target image could not be loaded.'));
    img.src = src;
});

// The printed marker has this page's QR code in it, and the QR adds most of the trackable detail.
// Keep this drawing the same as composeMarker() in the editor's ar/arExperience.js.
async function markerImage() {
    const { default: QRCode } = await import(QRCODE_URL);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 512, 512);
    ctx.drawImage(await loadImage('./marker.png'), 0, 0, 512, 512);
    ctx.drawImage(await loadImage(await QRCode.toDataURL(params.get('qr') || location.href)), 196, 176, 120, 120);
    return loadImage(canvas.toDataURL());
}

function fitCameraToVideo() {
    if (!controller || !video.videoWidth) return;
    const scale = Math.max(innerWidth / video.videoWidth, innerHeight / video.videoHeight);
    const width = video.videoWidth * scale;
    const height = video.videoHeight * scale;
    Object.assign(video.style, {
        width: `${width}px`, height: `${height}px`,
        left: `${(innerWidth - width) / 2}px`, top: `${(innerHeight - height) / 2}px`
    });
    const m = controller.getProjectionMatrix();
    camera.fov = 2 * Math.atan(1 / m[5] * innerHeight / height) * 180 / Math.PI;
    camera.near = m[14] / (m[10] - 1);
    camera.far = m[14] / (m[10] + 1);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
}

function stopImageMode() {
    imageRun += 1;
    controller?.stopProcessVideo();
    controller = null;
    video.srcObject?.getTracks().forEach((t) => t.stop());
    video.srcObject = null;
    video.hidden = true;
}

async function startImage() {
    enterMode('image', 0.8);
    const run = ++imageRun;
    const cancelled = () => run !== imageRun;
    root.visible = false;
    root.rotation.x = Math.PI / 2; // stand up out of the picture
    camera.position.set(0, 0, 0);
    camera.quaternion.identity();
    try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('The camera needs an https:// link.');
        setStatus('Opening camera...');
        const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment' } });
        if (cancelled()) { stream.getTracks().forEach((t) => t.stop()); return; }
        video.srcObject = stream;
        video.hidden = false;
        await video.play();
        video.width = video.videoWidth;
        video.height = video.videoHeight;

        setStatus('Preparing image tracking...');
        const { Controller, Compiler } = await import(MINDAR_URL);
        const target = experience.targetImage ? await loadImage(experience.targetImage) : await markerImage();
        const compiler = new Compiler();
        await compiler.compileImageTargets([target], (p) => {
            if (!cancelled()) setStatus(`Preparing image tracking... ${Math.round(p)}%`);
        });
        if (cancelled()) return;

        const post = new THREE.Matrix4();
        const tracker = new Controller({
            inputWidth: video.videoWidth,
            inputHeight: video.videoHeight,
            maxTrack: 1,
            onUpdate: (data) => {
                if (data.type !== 'updateMatrix' || cancelled()) return;
                const found = data.worldMatrix !== null;
                if (found) {
                    holder.matrix.fromArray(data.worldMatrix).multiply(post);
                    holder.matrixWorldNeedsUpdate = true;
                }
                if (found === root.visible) return;
                root.visible = found;
                setStatus(found ? 'Image found. Drag, pinch or tap the model.' : lookFor());
                if (found) openStory();
            }
        });
        controller = tracker;
        const { dimensions: [[w, h]] } = tracker.addImageTargetsFromBuffer(compiler.exportData());
        post.compose(new THREE.Vector3(w / 2, h / 2, 0), new THREE.Quaternion(), new THREE.Vector3(w, w, w));
        holder.matrixAutoUpdate = false;
        fitCameraToVideo();
        await tracker.dummyRun(video);
        if (cancelled()) return;
        tracker.processVideo(video);
        setStatus(lookFor());
    } catch (err) {
        if (cancelled()) return;
        console.error(err);
        stopImageMode();
        backToStart(`Image tracking could not start: ${err.message}`);
    }
}
const lookFor = () => (experience.targetImage ? 'Point the camera at the target image.' : 'Point the camera at the Blockzie marker.');
$('start-image').onclick = startImage;

// ---------------------------------------------------------------- iPhone: Apple Quick Look

const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

async function prepareQuickLook() {
    const { USDZExporter } = await import('three/addons/exporters/USDZExporter.js');
    const { clone } = await import('three/addons/utils/SkeletonUtils.js');
    const wrapper = new THREE.Scene();
    const copy = clone(model);
    const size = Number(experience.size) > 0 ? Number(experience.size) : 0.5;
    copy.scale.multiplyScalar(size);
    copy.position.multiplyScalar(size);
    wrapper.add(copy);
    wrapper.updateMatrixWorld(true);
    const data = await new USDZExporter().parseAsync(wrapper);
    $('start-ios').href = URL.createObjectURL(new Blob([data], { type: 'model/vnd.usdz+zip' }));
    $('start-ios').hidden = false;
}

// ---------------------------------------------------------------- loop and start

renderer.setAnimationLoop((_, frame) => {
    const dt = Math.min(clock.getDelta(), 0.1);
    if (mode === 'start') return;
    if (mode === 'room' && frame) updateRoom(frame);
    if (root.visible) {
        mixer?.update(dt);
        for (const e of effects) {
            e.time += dt;
            if (e.time >= e.seconds) { e.done(); effects.delete(e); } else e.update(e.time / e.seconds);
        }
    }
    renderer.render(scene, camera);
});

let supportText = '';
async function init() {
    resize();
    const url = params.get('url');
    if (!url) {
        setStatus('');
        $('support').textContent = 'This link has no 3D model. Scan the QR code again.';
        return;
    }
    try {
        await loadModel(url);
    } catch (err) {
        console.error(err);
        setStatus('');
        $('support').textContent = `The 3D model could not be loaded: ${err.message}`;
        return;
    }
    setStatus('');
    $('title').textContent = document.title = experience.title || 'AR Experience';
    $('description').textContent = experience.description || '';
    $('start-image').textContent = experience.targetImage ? 'Scan target image' : 'Scan marker';
    $('start-image').disabled = $('start-preview').disabled = false;

    const room = await navigator.xr?.isSessionSupported('immersive-ar').catch(() => false);
    $('start-room').disabled = !room;
    if (!room && isIOS && document.createElement('a').relList.supports('ar')) {
        $('start-room').hidden = true;
        supportText = 'On iPhone, room view shows the model only. Use the marker or 3D preview for story and tap actions.';
        prepareQuickLook().catch((err) => console.error('Quick Look export failed', err));
    } else if (!room) {
        supportText = isSecureContext
            ? 'Room placement needs Chrome on an ARCore Android phone. Marker and 3D preview work here.'
            : 'AR needs an https:// link.';
    }
    $('support').textContent = supportText;
}

window.__arViewer = { get mode() { return mode; }, root, pivot, reticle, holder, camera, renderer, get parts() { return parts; }, get experience() { return experience; }, get clipGroups() { return clipGroups; }, get anchor() { return anchor; } };
init();
