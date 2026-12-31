import{P as Ze,S as Ne,U as We,a as Ve,M as Xe,b as Ye,c as je,W as qe,C as Qe,D as Je,N as Ke}from"./index-CnEMaGDE.js";var C=Uint8Array,F=Uint16Array,$e=Int32Array,me=new C([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),Me=new C([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),_e=new C([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Fe=function(e,r){for(var n=new F(31),t=0;t<31;++t)n[t]=r+=1<<e[t-1];for(var a=new $e(n[30]),t=1;t<30;++t)for(var o=n[t];o<n[t+1];++o)a[o]=o-n[t]<<5|t;return{b:n,r:a}},Re=Fe(me,2),er=Re.b,ve=Re.r;er[28]=258,ve[258]=28;var rr=Fe(Me,0),Te=rr.r,pe=new F(32768);for(var m=0;m<32768;++m){var Z=(m&43690)>>1|(m&21845)<<1;Z=(Z&52428)>>2|(Z&13107)<<2,Z=(Z&61680)>>4|(Z&3855)<<4,pe[m]=((Z&65280)>>8|(Z&255)<<8)>>1}var ee=(function(e,r,n){for(var t=e.length,a=0,o=new F(r);a<t;++a)e[a]&&++o[e[a]-1];var i=new F(r);for(a=1;a<r;++a)i[a]=i[a-1]+o[a-1]<<1;var l;if(n){l=new F(1<<r);var f=15-r;for(a=0;a<t;++a)if(e[a])for(var u=a<<4|e[a],s=r-e[a],c=i[e[a]-1]++<<s,p=c|(1<<s)-1;c<=p;++c)l[pe[c]>>f]=u}else for(l=new F(t),a=0;a<t;++a)e[a]&&(l[a]=pe[i[e[a]-1]++]>>15-e[a]);return l}),N=new C(288);for(var m=0;m<144;++m)N[m]=8;for(var m=144;m<256;++m)N[m]=9;for(var m=256;m<280;++m)N[m]=7;for(var m=280;m<288;++m)N[m]=8;var te=new C(32);for(var m=0;m<32;++m)te[m]=5;var nr=ee(N,9,0),tr=ee(te,5,0),De=function(e){return(e+7)/8|0},Oe=function(e,r,n){return(n==null||n>e.length)&&(n=e.length),new C(e.subarray(r,n))},ar=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],oe=function(e,r,n){var t=new Error(r||ar[e]);if(t.code=e,Error.captureStackTrace&&Error.captureStackTrace(t,oe),!n)throw t;return t},B=function(e,r,n){n<<=r&7;var t=r/8|0;e[t]|=n,e[t+1]|=n>>8},Q=function(e,r,n){n<<=r&7;var t=r/8|0;e[t]|=n,e[t+1]|=n>>8,e[t+2]|=n>>16},ue=function(e,r){for(var n=[],t=0;t<e.length;++t)e[t]&&n.push({s:t,f:e[t]});var a=n.length,o=n.slice();if(!a)return{t:be,l:0};if(a==1){var i=new C(n[0].s+1);return i[n[0].s]=1,{t:i,l:1}}n.sort(function(P,E){return P.f-E.f}),n.push({s:-1,f:25001});var l=n[0],f=n[1],u=0,s=1,c=2;for(n[0]={s:-1,f:l.f+f.f,l,r:f};s!=a-1;)l=n[n[u].f<n[c].f?u++:c++],f=n[u!=s&&n[u].f<n[c].f?u++:c++],n[s++]={s:-1,f:l.f+f.f,l,r:f};for(var p=o[0].s,t=1;t<a;++t)o[t].s>p&&(p=o[t].s);var v=new F(p+1),d=he(n[s-1],v,0);if(d>r){var t=0,$=0,w=d-r,U=1<<w;for(o.sort(function(E,M){return v[M.s]-v[E.s]||E.f-M.f});t<a;++t){var R=o[t].s;if(v[R]>r)$+=U-(1<<d-v[R]),v[R]=r;else break}for($>>=w;$>0;){var b=o[t].s;v[b]<r?$-=1<<r-v[b]++-1:++t}for(;t>=0&&$;--t){var x=o[t].s;v[x]==r&&(--v[x],++$)}d=r}return{t:new C(v),l:d}},he=function(e,r,n){return e.s==-1?Math.max(he(e.l,r,n+1),he(e.r,r,n+1)):r[e.s]=n},Ce=function(e){for(var r=e.length;r&&!e[--r];);for(var n=new F(++r),t=0,a=e[0],o=1,i=function(f){n[t++]=f},l=1;l<=r;++l)if(e[l]==a&&l!=r)++o;else{if(!a&&o>2){for(;o>138;o-=138)i(32754);o>2&&(i(o>10?o-11<<5|28690:o-3<<5|12305),o=0)}else if(o>3){for(i(a),--o;o>6;o-=6)i(8304);o>2&&(i(o-3<<5|8208),o=0)}for(;o--;)i(a);o=1,a=e[l]}return{c:n.subarray(0,t),n:r}},J=function(e,r){for(var n=0,t=0;t<r.length;++t)n+=e[t]*r[t];return n},Ie=function(e,r,n){var t=n.length,a=De(r+2);e[a]=t&255,e[a+1]=t>>8,e[a+2]=e[a]^255,e[a+3]=e[a+1]^255;for(var o=0;o<t;++o)e[a+o+4]=n[o];return(a+4+t)*8},Pe=function(e,r,n,t,a,o,i,l,f,u,s){B(r,s++,n),++a[256];for(var c=ue(a,15),p=c.t,v=c.l,d=ue(o,15),$=d.t,w=d.l,U=Ce(p),R=U.c,b=U.n,x=Ce($),P=x.c,E=x.n,M=new F(19),g=0;g<R.length;++g)++M[R[g]&31];for(var g=0;g<P.length;++g)++M[P[g]&31];for(var h=ue(M,7),A=h.t,W=h.l,k=19;k>4&&!A[_e[k-1]];--k);var V=u+5<<3,D=J(a,N)+J(o,te)+i,O=J(a,p)+J(o,$)+i+14+3*k+J(M,A)+2*M[16]+3*M[17]+7*M[18];if(f>=0&&V<=D&&V<=O)return Ie(r,s,e.subarray(f,f+u));var z,y,I,H;if(B(r,s,1+(O<D)),s+=2,O<D){z=ee(p,v,0),y=p,I=ee($,w,0),H=$;var ie=ee(A,W,0);B(r,s,b-257),B(r,s+5,E-1),B(r,s+10,k-4),s+=14;for(var g=0;g<k;++g)B(r,s+3*g,A[_e[g]]);s+=3*k;for(var G=[R,P],q=0;q<2;++q)for(var X=G[q],g=0;g<X.length;++g){var L=X[g]&31;B(r,s,ie[L]),s+=A[L],L>15&&(B(r,s,X[g]>>5&127),s+=X[g]>>12)}}else z=nr,y=N,I=tr,H=te;for(var g=0;g<l;++g){var _=t[g];if(_>255){var L=_>>18&31;Q(r,s,z[L+257]),s+=y[L+257],L>7&&(B(r,s,_>>23&31),s+=me[L]);var Y=_&31;Q(r,s,I[Y]),s+=H[Y],Y>3&&(Q(r,s,_>>5&8191),s+=Me[Y])}else Q(r,s,z[_]),s+=y[_]}return Q(r,s,z[256]),s+y[256]},or=new $e([65540,131080,131088,131104,262176,1048704,1048832,2114560,2117632]),be=new C(0),ir=function(e,r,n,t,a,o){var i=o.z||e.length,l=new C(t+i+5*(1+Math.ceil(i/7e3))+a),f=l.subarray(t,l.length-a),u=o.l,s=(o.r||0)&7;if(r){s&&(f[0]=o.r>>3);for(var c=or[r-1],p=c>>13,v=c&8191,d=(1<<n)-1,$=o.p||new F(32768),w=o.h||new F(d+1),U=Math.ceil(n/3),R=2*U,b=function(fe){return(e[fe]^e[fe+1]<<U^e[fe+2]<<R)&d},x=new $e(25e3),P=new F(288),E=new F(32),M=0,g=0,h=o.i||0,A=0,W=o.w||0,k=0;h+2<i;++h){var V=b(h),D=h&32767,O=w[V];if($[D]=O,w[V]=D,W<=h){var z=i-h;if((M>7e3||A>24576)&&(z>423||!u)){s=Pe(e,f,0,x,P,E,g,A,k,h-k,s),A=M=g=0,k=h;for(var y=0;y<286;++y)P[y]=0;for(var y=0;y<30;++y)E[y]=0}var I=2,H=0,ie=v,G=D-O&32767;if(z>2&&V==b(h-G))for(var q=Math.min(p,z)-1,X=Math.min(32767,h),L=Math.min(258,z);G<=X&&--ie&&D!=O;){if(e[h+I]==e[h+I-G]){for(var _=0;_<L&&e[h+_]==e[h+_-G];++_);if(_>I){if(I=_,H=G,_>q)break;for(var Y=Math.min(G,_-2),we=0,y=0;y<Y;++y){var se=h-G+y&32767,He=$[se],xe=se-He&32767;xe>we&&(we=xe,O=se)}}}D=O,O=$[D],G+=D-O&32767}if(H){x[A++]=268435456|ve[I]<<18|Te[H];var ye=ve[I]&31,Se=Te[H]&31;g+=me[ye]+Me[Se],++P[257+ye],++E[Se],W=h+I,++M}else x[A++]=e[h],++P[e[h]]}}for(h=Math.max(h,W);h<i;++h)x[A++]=e[h],++P[e[h]];s=Pe(e,f,u,x,P,E,g,A,k,h-k,s),u||(o.r=s&7|f[s/8|0]<<3,s-=7,o.h=w,o.p=$,o.i=h,o.w=W)}else{for(var h=o.w||0;h<i+u;h+=65535){var le=h+65535;le>=i&&(f[s/8|0]=u,le=i),s=Ie(f,s+1,e.subarray(h,le))}o.i=i}return Oe(l,0,t+De(s)+a)},sr=(function(){for(var e=new Int32Array(256),r=0;r<256;++r){for(var n=r,t=9;--t;)n=(n&1&&-306674912)^n>>>1;e[r]=n}return e})(),lr=function(){var e=-1;return{p:function(r){for(var n=e,t=0;t<r.length;++t)n=sr[n&255^r[t]]^n>>>8;e=n},d:function(){return~e}}},fr=function(e,r,n,t,a){if(!a&&(a={l:1},r.dictionary)){var o=r.dictionary.subarray(-32768),i=new C(o.length+e.length);i.set(o),i.set(e,o.length),e=i,a.w=o.length}return ir(e,r.level==null?6:r.level,r.mem==null?a.l?Math.ceil(Math.max(8,Math.min(13,Math.log(e.length)))*1.5):20:12+r.mem,n,t,a)},ze=function(e,r){var n={};for(var t in e)n[t]=e[t];for(var t in r)n[t]=r[t];return n},S=function(e,r,n){for(;n;++r)e[r]=n,n>>>=8};function ur(e,r){return fr(e,r||{},0,0)}var Ge=function(e,r,n,t){for(var a in e){var o=e[a],i=r+a,l=t;Array.isArray(o)&&(l=ze(t,o[1]),o=o[0]),o instanceof C?n[i]=[o,l]:(n[i+="/"]=[new C(0),l],Ge(o,i,n,t))}},Ue=typeof TextEncoder<"u"&&new TextEncoder,cr=typeof TextDecoder<"u"&&new TextDecoder,vr=0;try{cr.decode(be,{stream:!0}),vr=1}catch{}function ae(e,r){var n;if(Ue)return Ue.encode(e);for(var t=e.length,a=new C(e.length+(e.length>>1)),o=0,i=function(u){a[o++]=u},n=0;n<t;++n){if(o+5>a.length){var l=new C(o+8+(t-n<<1));l.set(a),a=l}var f=e.charCodeAt(n);f<128||r?i(f):f<2048?(i(192|f>>6),i(128|f&63)):f>55295&&f<57344?(f=65536+(f&1047552)|e.charCodeAt(++n)&1023,i(240|f>>18),i(128|f>>12&63),i(128|f>>6&63),i(128|f&63)):(i(224|f>>12),i(128|f>>6&63),i(128|f&63))}return Oe(a,0,o)}var de=function(e){var r=0;if(e)for(var n in e){var t=e[n].length;t>65535&&oe(9),r+=t+4}return r},Ee=function(e,r,n,t,a,o,i,l){var f=t.length,u=n.extra,s=l&&l.length,c=de(u);S(e,r,i!=null?33639248:67324752),r+=4,i!=null&&(e[r++]=20,e[r++]=n.os),e[r]=20,r+=2,e[r++]=n.flag<<1|(o<0&&8),e[r++]=a&&8,e[r++]=n.compression&255,e[r++]=n.compression>>8;var p=new Date(n.mtime==null?Date.now():n.mtime),v=p.getFullYear()-1980;if((v<0||v>119)&&oe(10),S(e,r,v<<25|p.getMonth()+1<<21|p.getDate()<<16|p.getHours()<<11|p.getMinutes()<<5|p.getSeconds()>>1),r+=4,o!=-1&&(S(e,r,n.crc),S(e,r+4,o<0?-o-2:o),S(e,r+8,n.size)),S(e,r+12,f),S(e,r+14,c),r+=16,i!=null&&(S(e,r,s),S(e,r+6,n.attrs),S(e,r+10,i),r+=14),e.set(t,r),r+=f,c)for(var d in u){var $=u[d],w=$.length;S(e,r,+d),S(e,r+2,w),e.set($,r+4),r+=4+w}return s&&(e.set(l,r),r+=s),r},pr=function(e,r,n,t,a){S(e,r,101010256),S(e,r+8,n),S(e,r+10,n),S(e,r+12,t),S(e,r+16,a)};function hr(e,r){r||(r={});var n={},t=[];Ge(e,"",n,r);var a=0,o=0;for(var i in n){var l=n[i],f=l[0],u=l[1],s=u.level==0?0:8,c=ae(i),p=c.length,v=u.comment,d=v&&ae(v),$=d&&d.length,w=de(u.extra);p>65535&&oe(11);var U=s?ur(f,u):f,R=U.length,b=lr();b.p(f),t.push(ze(u,{size:f.length,crc:b.d(),c:U,f:c,m:d,u:p!=i.length||d&&v.length!=$,o:a,compression:s})),a+=30+p+w+R,o+=76+2*(p+w)+($||0)+R}for(var x=new C(o+22),P=a,E=o-a,M=0;M<t.length;++M){var c=t[M];Ee(x,c.o,c,c.f,c.u,c.c.length);var g=30+c.f.length+de(c.extra);x.set(c.c,c.o+g),Ee(x,a,c,c.f,c.u,c.c.length,c.o,c.m),a+=16+g+(c.m?c.m.length:0)}return pr(x,a,t.length,E,P),x}let K,ce,j,re;function dr(e,r=1/0,n=null){ce||(ce=new Ze(2,2,1,1)),j||(j=new Ne({uniforms:{blitTexture:new We(e)},vertexShader:`
			varying vec2 vUv;
			void main(){
				vUv = uv;
				gl_Position = vec4(position.xy * 1.0,0.,.999999);
			}`,fragmentShader:`
			uniform sampler2D blitTexture; 
			varying vec2 vUv;

			void main(){ 
				gl_FragColor = vec4(vUv.xy, 0, 1);
				
				#ifdef IS_SRGB
				gl_FragColor = LinearTosRGB( texture2D( blitTexture, vUv) );
				#else
				gl_FragColor = texture2D( blitTexture, vUv);
				#endif
			}`})),j.uniforms.blitTexture.value=e,j.defines.IS_SRGB=e.colorSpace==Ve,j.needsUpdate=!0,re||(re=new Xe(ce,j),re.frustumCulled=!1);const t=new Ye,a=new je;a.add(re),n===null&&(n=K=new qe({antialias:!1}));const o=Math.min(e.image.width,r),i=Math.min(e.image.height,r);n.setSize(o,i),n.clear(),n.render(a,t);const l=document.createElement("canvas"),f=l.getContext("2d");l.width=o,l.height=i,f.drawImage(n.domElement,0,0,o,i);const u=new Qe(l);return u.minFilter=e.minFilter,u.magFilter=e.magFilter,u.wrapS=e.wrapS,u.wrapT=e.wrapT,u.name=e.name,K&&(K.forceContextLoss(),K.dispose(),K=null),u}class Fr{parse(r,n,t,a){this.parseAsync(r,a).then(n).catch(t)}async parseAsync(r,n={}){n=Object.assign({ar:{anchoring:{type:"plane"},planeAnchoring:{alignment:"horizontal"}},includeAnchoringProperties:!0,quickLookCompatible:!1,maxTextureSize:1024},n);const t={},a="model.usda";t[a]=null;let o=Le();o+=$r(n);const i={},l={};r.traverseVisible(u=>{if(u.isMesh){const s=u.geometry,c=u.material;if(c.isMeshStandardMaterial){const p="geometries/Geometry_"+s.id+".usda";if(!(p in t)){const v=xr(s);t[p]=Mr(v)}c.uuid in i||(i[c.uuid]=c),o+=wr(u,s,c)}else console.warn("THREE.USDZExporter: Unsupported material type (USDZ only supports MeshStandardMaterial)",u)}else u.isCamera&&(o+=Ar(u))}),o+=mr(),o+=Pr(i,l,n.quickLookCompatible),t[a]=ae(o),o=null;for(const u in l){let s=l[u];s.isCompressedTexture===!0&&(s=dr(s));const c=gr(s.image,s.flipY,n.maxTextureSize),p=await new Promise(v=>c.toBlob(v,"image/png",1));t[`textures/Texture_${u}.png`]=new Uint8Array(await p.arrayBuffer())}let f=0;for(const u in t){const s=t[u],c=34+u.length;f+=c;const p=f&63;if(p!==4){const v=64-p,d=new Uint8Array(v);t[u]=[s,{extra:{12345:d}}]}f=s.length}return hr(t,{level:0})}}function gr(e,r,n){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof OffscreenCanvas<"u"&&e instanceof OffscreenCanvas||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=n/Math.max(e.width,e.height),a=document.createElement("canvas");a.width=e.width*Math.min(1,t),a.height=e.height*Math.min(1,t);const o=a.getContext("2d");return r===!0&&(o.translate(0,a.height),o.scale(1,-1)),o.drawImage(e,0,0,a.width,a.height),a}else throw new Error("THREE.USDZExporter: No valid image data found. Unable to process texture.")}const T=7;function Le(){return`#usda 1.0
(
	customLayerData = {
		string creator = "Three.js USDZExporter"
	}
	defaultPrim = "Root"
	metersPerUnit = 1
	upAxis = "Y"
)

`}function $r(e){return`def Xform "Root"
{
	def Scope "Scenes" (
		kind = "sceneLibrary"
	)
	{
		def Xform "Scene" (
			customData = {
				bool preliminary_collidesWithEnvironment = 0
				string sceneName = "Scene"
			}
			sceneName = "Scene"
		)
		{${e.includeAnchoringProperties===!0?`
		token preliminary:anchoring:type = "${e.ar.anchoring.type}"
		token preliminary:planeAnchoring:alignment = "${e.ar.planeAnchoring.alignment}"
	`:""}
`}function mr(){return`
		}
	}
}

`}function Mr(e){let r=Le();return r+=e,ae(r)}function wr(e,r,n){const t="Object_"+e.id,a=Be(e.matrixWorld);return e.matrixWorld.determinant()<0&&console.warn("THREE.USDZExporter: USDZ does not support negative scales",e),`def Xform "${t}" (
	prepend references = @./geometries/Geometry_${r.id}.usda@</Geometry>
	prepend apiSchemas = ["MaterialBindingAPI"]
)
{
	matrix4d xformOp:transform = ${a}
	uniform token[] xformOpOrder = ["xformOp:transform"]

	rel material:binding = </Materials/Material_${n.id}>
}

`}function Be(e){const r=e.elements;return`( ${ne(r,0)}, ${ne(r,4)}, ${ne(r,8)}, ${ne(r,12)} )`}function ne(e,r){return`(${e[r+0]}, ${e[r+1]}, ${e[r+2]}, ${e[r+3]})`}function xr(e){return`
def "Geometry"
{
${yr(e)}
}
`}function yr(e){const r="Geometry",n=e.attributes,t=n.position.count;return`
	def Mesh "${r}"
	{
		int[] faceVertexCounts = [${Sr(e)}]
		int[] faceVertexIndices = [${_r(e)}]
		normal3f[] normals = [${ge(n.normal,t)}] (
			interpolation = "vertex"
		)
		point3f[] points = [${ge(n.position,t)}]
${Cr(n)}
		uniform token subdivisionScheme = "none"
	}
`}function Sr(e){const r=e.index!==null?e.index.count:e.attributes.position.count;return Array(r/3).fill(3).join(", ")}function _r(e){const r=e.index,n=[];if(r!==null)for(let t=0;t<r.count;t++)n.push(r.getX(t));else{const t=e.attributes.position.count;for(let a=0;a<t;a++)n.push(a)}return n.join(", ")}function ge(e,r){if(e===void 0)return console.warn("USDZExporter: Normals missing."),Array(r).fill("(0, 0, 0)").join(", ");const n=[];for(let t=0;t<e.count;t++){const a=e.getX(t),o=e.getY(t),i=e.getZ(t);n.push(`(${a.toPrecision(T)}, ${o.toPrecision(T)}, ${i.toPrecision(T)})`)}return n.join(", ")}function Tr(e){const r=[];for(let n=0;n<e.count;n++){const t=e.getX(n),a=e.getY(n);r.push(`(${t.toPrecision(T)}, ${1-a.toPrecision(T)})`)}return r.join(", ")}function Cr(e){let r="";for(let t=0;t<4;t++){const a=t>0?t:"",o=e["uv"+a];o!==void 0&&(r+=`
		texCoord2f[] primvars:st${a} = [${Tr(o)}] (
			interpolation = "vertex"
		)`)}const n=e.color;if(n!==void 0){const t=n.count;r+=`
	color3f[] primvars:displayColor = [${ge(n,t)}] (
		interpolation = "vertex"
		)`}return r}function Pr(e,r,n=!1){const t=[];for(const a in e){const o=e[a];t.push(Ur(o,r,n))}return`def "Materials"
{
${t.join("")}
}

`}function Ur(e,r,n=!1){const a=[],o=[];function i(l,f,u){const s=l.source.id+"_"+l.flipY;r[s]=l;const c=l.channel>0?"st"+l.channel:"st",p={1e3:"repeat",1001:"clamp",1002:"mirror"},v=l.repeat.clone(),d=l.offset.clone(),$=l.rotation,w=Math.sin($),U=Math.cos($);return d.y=1-d.y-v.y,n?(d.x=d.x/v.x,d.y=d.y/v.y,d.x+=w/v.x,d.y+=U-1):(d.x+=w*v.x,d.y+=(1-U)*v.y),`
		def Shader "PrimvarReader_${f}"
		{
			uniform token info:id = "UsdPrimvarReader_float2"
			float2 inputs:fallback = (0.0, 0.0)
			token inputs:varname = "${c}"
			float2 outputs:result
		}

		def Shader "Transform2d_${f}"
		{
			uniform token info:id = "UsdTransform2d"
			token inputs:in.connect = </Materials/Material_${e.id}/PrimvarReader_${f}.outputs:result>
			float inputs:rotation = ${($*(180/Math.PI)).toFixed(T)}
			float2 inputs:scale = ${ke(v)}
			float2 inputs:translation = ${ke(d)}
			float2 outputs:result
		}

		def Shader "Texture_${l.id}_${f}"
		{
			uniform token info:id = "UsdUVTexture"
			asset inputs:file = @textures/Texture_${s}.png@
			float2 inputs:st.connect = </Materials/Material_${e.id}/Transform2d_${f}.outputs:result>
			${u!==void 0?"float4 inputs:scale = "+Er(u):""}
			token inputs:sourceColorSpace = "${l.colorSpace===Ke?"raw":"sRGB"}"
			token inputs:wrapS = "${p[l.wrapS]}"
			token inputs:wrapT = "${p[l.wrapT]}"
			float outputs:r
			float outputs:g
			float outputs:b
			float3 outputs:rgb
			${e.transparent||e.alphaTest>0?"float outputs:a":""}
		}`}return e.side===Je&&console.warn("THREE.USDZExporter: USDZ does not support double sided materials",e),e.map!==null?(a.push(`			color3f inputs:diffuseColor.connect = </Materials/Material_${e.id}/Texture_${e.map.id}_diffuse.outputs:rgb>`),e.transparent?a.push(`			float inputs:opacity.connect = </Materials/Material_${e.id}/Texture_${e.map.id}_diffuse.outputs:a>`):e.alphaTest>0&&(a.push(`			float inputs:opacity.connect = </Materials/Material_${e.id}/Texture_${e.map.id}_diffuse.outputs:a>`),a.push(`			float inputs:opacityThreshold = ${e.alphaTest}`)),o.push(i(e.map,"diffuse",e.color))):a.push(`			color3f inputs:diffuseColor = ${Ae(e.color)}`),e.emissiveMap!==null?(a.push(`			color3f inputs:emissiveColor.connect = </Materials/Material_${e.id}/Texture_${e.emissiveMap.id}_emissive.outputs:rgb>`),o.push(i(e.emissiveMap,"emissive"))):e.emissive.getHex()>0&&a.push(`			color3f inputs:emissiveColor = ${Ae(e.emissive)}`),e.normalMap!==null&&(a.push(`			normal3f inputs:normal.connect = </Materials/Material_${e.id}/Texture_${e.normalMap.id}_normal.outputs:rgb>`),o.push(i(e.normalMap,"normal"))),e.aoMap!==null&&(a.push(`			float inputs:occlusion.connect = </Materials/Material_${e.id}/Texture_${e.aoMap.id}_occlusion.outputs:r>`),o.push(i(e.aoMap,"occlusion"))),e.roughnessMap!==null&&e.roughness===1?(a.push(`			float inputs:roughness.connect = </Materials/Material_${e.id}/Texture_${e.roughnessMap.id}_roughness.outputs:g>`),o.push(i(e.roughnessMap,"roughness"))):a.push(`			float inputs:roughness = ${e.roughness}`),e.metalnessMap!==null&&e.metalness===1?(a.push(`			float inputs:metallic.connect = </Materials/Material_${e.id}/Texture_${e.metalnessMap.id}_metallic.outputs:b>`),o.push(i(e.metalnessMap,"metallic"))):a.push(`			float inputs:metallic = ${e.metalness}`),e.alphaMap!==null?(a.push(`			float inputs:opacity.connect = </Materials/Material_${e.id}/Texture_${e.alphaMap.id}_opacity.outputs:r>`),a.push("			float inputs:opacityThreshold = 0.0001"),o.push(i(e.alphaMap,"opacity"))):a.push(`			float inputs:opacity = ${e.opacity}`),e.isMeshPhysicalMaterial&&(a.push(`			float inputs:clearcoat = ${e.clearcoat}`),a.push(`			float inputs:clearcoatRoughness = ${e.clearcoatRoughness}`),a.push(`			float inputs:ior = ${e.ior}`)),`
	def Material "Material_${e.id}"
	{
		def Shader "PreviewSurface"
		{
			uniform token info:id = "UsdPreviewSurface"
${a.join(`
`)}
			int inputs:useSpecularWorkflow = 0
			token outputs:surface
		}

		token outputs:surface.connect = </Materials/Material_${e.id}/PreviewSurface.outputs:surface>

${o.join(`
`)}

	}
`}function Ae(e){return`(${e.r}, ${e.g}, ${e.b})`}function Er(e){return`(${e.r}, ${e.g}, ${e.b}, 1.0)`}function ke(e){return`(${e.x}, ${e.y})`}function Ar(e){const r=e.name?e.name:"Camera_"+e.id,n=Be(e.matrixWorld);return e.matrixWorld.determinant()<0&&console.warn("THREE.USDZExporter: USDZ does not support negative scales",e),e.isOrthographicCamera?`def Camera "${r}"
		{
			matrix4d xformOp:transform = ${n}
			uniform token[] xformOpOrder = ["xformOp:transform"]

			float2 clippingRange = (${e.near.toPrecision(T)}, ${e.far.toPrecision(T)})
			float horizontalAperture = ${((Math.abs(e.left)+Math.abs(e.right))*10).toPrecision(T)}
			float verticalAperture = ${((Math.abs(e.top)+Math.abs(e.bottom))*10).toPrecision(T)}
			token projection = "orthographic"
		}
	
	`:`def Camera "${r}"
		{
			matrix4d xformOp:transform = ${n}
			uniform token[] xformOpOrder = ["xformOp:transform"]

			float2 clippingRange = (${e.near.toPrecision(T)}, ${e.far.toPrecision(T)})
			float focalLength = ${e.getFocalLength().toPrecision(T)}
			float focusDistance = ${e.focus.toPrecision(T)}
			float horizontalAperture = ${e.getFilmWidth().toPrecision(T)}
			token projection = "perspective"
			float verticalAperture = ${e.getFilmHeight().toPrecision(T)}
		}
	
	`}export{Fr as USDZExporter};
