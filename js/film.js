// The finish on the picture: soft shade where things meet, glow around light, haze, color and a little grain. Three strengths, so older phones can keep up.
import * as THREE from 'three';

const TRI = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); return g; })();
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 v;' + fs, uniforms: Object.fromEntries(Object.entries(u).map(([k, x]) => [k, { value: x }])), depthTest: false, depthWrite: false, toneMapped: false });
const V2 = () => new THREE.Vector2();
export class Film {
  constructor(R) {
    this.R = R; this.level = 2; this.w = this.h = 0; this.scene = new THREE.Scene(); this.cam = new THREE.Camera(); this.tri = new THREE.Mesh(TRI); this.tri.frustumCulled = false; this.scene.add(this.tri); this.t = 0;
    this.ao = pass(`uniform sampler2D dep;uniform mat4 ip,pr;uniform vec2 px;uniform float seed;
vec3 at(vec2 u){vec4 p=ip*vec4(u*2.-1.,texture2D(dep,u).x*2.-1.,1.);return p.xyz/p.w;}
float hash(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){vec3 p=at(v);if(-p.z>90.){gl_FragColor=vec4(1.);return;}vec3 a=at(v+vec2(px.x,0.))-p,b=p-at(v-vec2(px.x,0.)),c=at(v+vec2(0.,px.y))-p,d=p-at(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
float h=hash(gl_FragCoord.xy)*6.2832,o=0.,R=mix(.55,1.6,smoothstep(4.,40.,-p.z));vec2 s=vec2(pr[0][0],pr[1][1])*.5*R/-p.z;s=min(s,vec2(.12));for(int i=0;i<N;i++){float f=(float(i)+.5)/float(N),r=sqrt(f),t=h+float(i)*2.4;vec3 q=at(v+vec2(cos(t),sin(t))*r*s)-p;float l=length(q);o+=max(0.,dot(n,q)/(l+.001)-.12-.004*-p.z)*smoothstep(R*1.6,R*.2,l);}
gl_FragColor=vec4(clamp(1.-o/float(N)*2.1,0.,1.),-p.z*.01,0.,1.);}`, { dep: null, ip: new THREE.Matrix4(), pr: new THREE.Matrix4(), px: V2(), seed: 0 });
    this.ao.defines = { N: 10 };
    this.blur = pass(`uniform sampler2D a;uniform vec2 d;void main(){vec2 c=texture2D(a,v).xy;float s=c.x,w=1.;for(int i=-3;i<=3;i++){if(i==0)continue;vec2 q=texture2D(a,v+d*float(i)).xy;float k=exp(-float(i*i)*.12)*step(abs(q.y-c.y),.004+c.y*.06);s+=q.x*k;w+=k;}gl_FragColor=vec4(s/w,c.y,0.,1.);}`, { a: null, d: V2() });
    this.pick = pass(`uniform sampler2D a;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec3 q=min(texture2D(a,v+px*(vec2(float(i&1),float(i>>1))*2.-1.)).rgb,vec3(24.));float l=dot(q,vec3(.3,.6,.1)),k=1./(1.+l);c+=q*smoothstep(th*.55,th*1.6,l)*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`, { a: null, px: V2(), th: 1 });
    this.down = pass(`uniform sampler2D a;uniform vec2 px;void main(){vec3 c=texture2D(a,v).rgb*4.;c+=texture2D(a,v+px).rgb+texture2D(a,v-px).rgb+texture2D(a,v+vec2(px.x,-px.y)).rgb+texture2D(a,v+vec2(-px.x,px.y)).rgb;gl_FragColor=vec4(c/8.,1.);}`, { a: null, px: V2() });
    this.up = pass(`uniform sampler2D a,b;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(a,v+px*vec2(0.,2.)).rgb+texture2D(a,v+px*vec2(0.,-2.)).rgb+texture2D(a,v+px*vec2(2.,0.)).rgb+texture2D(a,v+px*vec2(-2.,0.)).rgb+2.*(texture2D(a,v+px).rgb+texture2D(a,v-px).rgb+texture2D(a,v+vec2(px.x,-px.y)).rgb+texture2D(a,v+vec2(-px.x,px.y)).rgb);gl_FragColor=vec4(texture2D(b,v).rgb+c/12.*k,1.);}`, { a: null, b: null, px: V2(), k: .85 });
    this.end = pass(`uniform sampler2D a,g,o,dep;uniform vec2 px,foc;uniform float fine,ex,gk,ok,t,night,sat,vig,soft,nr,fr,warm,rainy;
vec3 aces(vec3 c){c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
float lin(vec2 u){float z=texture2D(dep,u).x*2.-1.;return 2.*nr*fr/(fr+nr-z*(fr-nr));}
void main(){vec3 c=texture2D(a,v).rgb;
if(fine>0.){vec3 n=texture2D(a,v+vec2(0.,px.y)).rgb,s=texture2D(a,v-vec2(0.,px.y)).rgb,e=texture2D(a,v+vec2(px.x,0.)).rgb,w=texture2D(a,v-vec2(px.x,0.)).rgb,m=(n+s+e+w)*.25;vec3 d=(c-m);c+=clamp(d,-.25*m,.25*m)*.35;}
if(soft>0.){float z=lin(v),b=clamp((abs(z-foc.x)-foc.y)/(z*.55+foc.y),0.,1.)*soft;if(b>.02){vec3 q=c;float w=1.;for(int i=0;i<22;i++){float f=sqrt((float(i)+.5)/22.),h=float(i)*2.4;vec2 u=v+vec2(cos(h),sin(h))*f*px*9.*b;float zz=lin(u),k=step(foc.x+foc.y*.5,zz)+.02;q+=min(texture2D(a,u).rgb,vec3(6.))*k;w+=k;}c=q/w;}}
if(ok>0.){float o=texture2D(o,v).x;float l=dot(c,vec3(.3,.6,.1));c*=mix(1.,mix(o,1.,smoothstep(.6,2.4,l)),ok);}
c+=texture2D(g,v).rgb*gk;c*=ex/.6;c=aces(c);
/* color: clean whites, warm light, cool shade */
float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),.22);vec3 cool=vec3(.94,1.,1.07),hot=vec3(1.05,1.005,.93);c*=mix(mix(vec3(1.),cool,.8),mix(vec3(1.),hot,warm),smoothstep(.12,.75,l));c=max(c,vec3(.0022,.003,.0042));
vec2 q=v-.5;c*=1.-vig*smoothstep(.25,.95,length(q*vec2(1.,.85))*1.25);
c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+t*61.,vec2(.06711056,.00583715))));c+=(n-.5)*mix(.018,.03,night)*(1.-l*.6);gl_FragColor=vec4(c,1.);}`, { a: null, g: null, o: null, dep: null, px: V2(), foc: V2(), ex: 1, gk: .1, ok: 1, t: 0, night: 0, sat: 1.06, vig: .3, soft: 0, nr: .3, fr: 1500, warm: 1, rainy: 0, fine: 0 });
  }
  drop() { for (const k of ['rt', 'a1', 'a2']) { this[k]?.depthTexture?.dispose(); this[k]?.dispose(); this[k] = null; } for (const b of this.b || []) for (const q of b) q?.dispose(); this.b = null; }
  size(w, h, level) {
    w = Math.max(2, Math.round(w)); h = Math.max(2, Math.round(h)); if (w === this.w && h === this.h && level === this.level && this.rt) return; this.drop(); this.w = w; this.h = h; this.level = level; const H = THREE.HalfFloatType, mk = (a, b, o = {}) => new THREE.WebGLRenderTarget(Math.max(2, a | 0), Math.max(2, b | 0), { type: H, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });
    this.rt = mk(w, h, { depthBuffer: true, samples: level > 2 ? 4 : level > 1 ? 2 : 0 }); this.rt.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); if (level > 1) { this.a1 = mk(w / 2, h / 2); this.a2 = mk(w / 2, h / 2); } this.b = []; let x = w / 2, y = h / 2; for (let i = 0; i < (level > 1 ? 5 : level ? 4 : 0); i++) { x /= 2; y /= 2; if (Math.min(x, y) < 4) break; this.b.push([mk(x, y), mk(x, y)]); } if (level > 1 && this.ao.defines.N !== (level > 2 ? 14 : 8)) { this.ao.defines.N = level > 2 ? 14 : 8; this.ao.needsUpdate = true; }
  }
  draw(m, to) { this.tri.material = m; this.R.setRenderTarget(to || null); this.R.render(this.scene, this.cam); }
  render(scene, cam, o) {
    const R = this.R; /* even the plainest level ends the same way: a change of level must never make the game rebuild its surfaces */ const sh = R.toneMapping; R.toneMapping = THREE.NoToneMapping; R.setRenderTarget(this.rt); R.render(scene, cam); const auto = R.autoClear, su = R.shadowMap.autoUpdate; R.autoClear = false; R.shadowMap.autoUpdate = false; const { w, h, rt } = this, U = m => m.uniforms; this.t = (this.t + 1) % 64;
    if (this.level > 1) { const u = U(this.ao); u.dep.value = rt.depthTexture; u.ip.value.copy(cam.projectionMatrixInverse); u.pr.value.copy(cam.projectionMatrix); u.px.value.set(2 / w, 2 / h); this.draw(this.ao, this.a1); const b = U(this.blur); b.a.value = this.a1.texture; b.d.value.set(2 / w, 0); this.draw(this.blur, this.a2); b.a.value = this.a2.texture; b.d.value.set(0, 2 / h); this.draw(this.blur, this.a1); }
    if (this.level) { const p = U(this.pick); p.a.value = rt.texture; p.px.value.set(1.5 / w, 1.5 / h); p.th.value = 1.15 / o.ex; this.draw(this.pick, this.b[0][0]); const d = U(this.down), L = this.b; for (let i = 1; i < L.length; i++) { d.a.value = L[i - 1][0].texture; d.px.value.set(1 / L[i - 1][0].width, 1 / L[i - 1][0].height); this.draw(this.down, L[i][0]); } const q = U(this.up); let cur = L[L.length - 1][0]; for (let i = L.length - 2; i >= 0; i--) { q.a.value = cur.texture; q.b.value = L[i][0].texture; q.px.value.set(.7 / cur.width, .7 / cur.height); this.draw(this.up, L[i][1]); cur = L[i][1]; } this.glow = cur; }
    const e = U(this.end); e.a.value = rt.texture; e.g.value = this.level ? this.glow.texture : null; e.fine.value = this.level > 1 ? 1 : 0; e.o.value = this.a1?.texture || null; e.dep.value = rt.depthTexture; e.px.value.set(1 / w, 1 / h); e.ex.value = o.ex; e.gk.value = this.level ? o.glow ?? .1 : 0; e.ok.value = this.level > 1 ? 1 : 0; e.t.value = this.t; e.night.value = o.night || 0; e.sat.value = o.sat ?? 1.04; e.vig.value = o.vig ?? .3; e.soft.value = o.soft || 0; if (o.foc) e.foc.value.set(...o.foc); e.nr.value = cam.near; e.fr.value = cam.far; e.warm.value = o.warm ?? 1; this.draw(this.end, null); R.toneMapping = sh; R.autoClear = auto; R.shadowMap.autoUpdate = su;
  }
}
