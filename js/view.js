import {
  PCFShadowMap, WebGLRenderer, PerspectiveCamera, OrthographicCamera, Scene, Group, Mesh, InstancedMesh, MeshLambertMaterial, MeshBasicMaterial, BufferGeometry, Float32BufferAttribute,
  DataTexture, LinearFilter, DirectionalLight, HemisphereLight, Color, Vector3, DynamicDrawUsage, NoToneMapping,
} from '../vendor/three.min.js';
import { O, workshop, house, BLOCK, DECO, TREES, NATURE, BUILD, DOCK, MISC, FRAMES, make } from './models.js';
import { PROPS, PLACES } from './finds.js';
import { FISH, BUGS, SEA, FOLKS, GUESTS, CRITTERS, MON, TOOLS } from './convat.js';
import { TRANH3, CHAI } from './suutam.js';
import { ITEMS, of } from './data.js';
const GOODS = { ...NATURE }; for (const q of [FISH, BUGS, SEA, FRAMES, TRANH3, MON]) Object.defineProperties(GOODS, Object.getOwnPropertyDescriptors(q));
const LAMP = { dayden: [1.66, 2.2, .1], longden: [1.18, 1.4, .39], dentrang: [.68, 1.5, .36], densao: [.95, 1.4, .39], dentre: [.31, 1.3, .2], denda: [.68, 1.5, .3], denso: [.52, 1.4, .25], chieusao: [.46, 2.2, .1], losuoi: [.36, 1.7, .5], lonung: [.28, 1.1, .45], dendom: [.44, 1.2, .2], dencay: [1.45, 1.6, .3], dendg: [2.2, 2.2, .3], bepcui: [.4, 1.7, .3], denongsao: [1.35, 1.5, .2], bingo: [.3, 1.1, .4], caythong: [1.0, 1.9, .4] }; // món phát sáng: [cao, rộng, nhích ra trước]
import { ICONS } from './icons.js'; // tấm ảnh nhỏ của mọi món nằm sẵn ở icons/do.webp, xếp theo đúng thứ tự này; thêm món thì nướng lại bằng View.bake()
const ROWS = Math.ceil(ICONS.length / 8);
import { N, rng } from './island.js';
import { dress, piece, outfit } from './wear.js';
import { ROOM, size, isTree } from './game.js';
import { STEP, PLOTS } from './yard.js';
import { FEST } from './fest.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
const ease = (dt, tau) => 1 - Math.exp(-dt / tau);
export const turnTo = (a, b, k) => { let d = b - a; d = Math.atan2(Math.sin(d), Math.cos(d)); return a + d * k; };
export const mid = (b) => [b.x + (b.w - 1) / 2, b.y + (b.h - 1) / 2];

// Các biến dùng chung cho mọi chất liệu: uBend = (z đang nhìn, độ cong)
const U = {uWet:{value:0}, uGloom:{value:0}, uLeaf:{value:new Vector3(1,1,1)}, uStar:{value:new Vector3(0,0,0)}, uHorizon:{value:.45}, uRoom:{value:0}, uAspect:{value:2}, uMist:{value:new Color()}, uGold:{value:0}, uBend: { value: new Vector3(0, 0.018, 0) }, uNoise: { value: null }, uTime: { value: 0 }, uFit: { value: 0 }, uNight: { value: 0 } };
const BEND = `vec4 mvPosition = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition; float low = max(0., uBend.x - 14.5 - instanceMatrix[3].z); mvPosition.y -= .09 * low * low * step(.001, uBend.y); // giống hàm sink, tính ở đây để cây cỏ đứng yên khỏi gửi lại mỗi khung
#endif
vec4 wPos = modelMatrix * mvPosition; vW = wPos.xyz;
float bz = wPos.z - uBend.x; wPos.y -= uBend.y * bz * bz;
mvPosition = viewMatrix * wPos; gl_Position = projectionMatrix * mvPosition;`;

const PAINT = `
uniform vec3 uMist,uBend,uLeaf;
uniform float uNight,uGold,uRoom,uFit;
varying vec3 vW;
varying vec4 vLocal;
`;
const GRADE = `
  float haze = smoothstep(5.,16., uBend.x-vW.z) * .48;
  float edge = 1.-max(0.,dot(normal,normalize(vViewPosition))); edge*=edge*edge;
  float sunward = max(0., dot(normal,vec3(-.72,.68,.1)));
  vec3 albedo = diffuseColor.rgb;
  vec3 local=vLocal.xyz;
  float finish=vLocal.w;
  vec2 uv=vec2(local.x+.61*local.z,local.y+.78*local.z);
  float silk=pow(max(0.,dot(normal,normalize(vec3(-.38,.56,.86)))),22.);
  float glaze=0.;
  if(finish<.5||finish>1.5&&finish<2.5); else if(finish<1.5) outgoingLight*=1.+.042*sin(uv.y*97.+2.6*sin(uv.x*5.+.6*sin(uv.y*29.)));
  else if(finish<3.5) glaze=.21;
  else if(finish>7.5) glaze=.36;
  else if(finish>4.5){ // gỗ: vân chạy dọc theo x, y hay z
    vec3 g=finish<5.5?local:finish<6.5?local.yzx:local.zxy; float q=g.y+.73*g.z;
    outgoingLight*=1.+.05*sin(q*74.+2.2*sin(g.x*4.3+.9*sin(q*21.)))+.03*sin(q*23.+1.7*sin(g.x*2.1));
  }
  else {
    // Small paired flecks on the sun-facing side of a leaf.
    vec2 leaf=vec2((local.x+.37*local.z)*3.15,(local.y-.62*local.z)*3.32);
    leaf.x+=floor(leaf.y)*.5;
    vec2 q=fract(leaf)-.5;
    q.y+=.5*q.x*sign(fract(floor(leaf.x)*.618)-.5);
    outgoingLight*=1.+.164*(1.-smoothstep(.145,.225,length(q*vec2(.88,1.7))));
  }
  outgoingLight+=vec3(1.,.953,.88)*(.038+glaze)*silk*(1.-.72*uNight);
  vec3 rim = mix(vec3(1.,.79,.35),vec3(.29,.49,1.),uNight);
  outgoingLight += rim * (albedo+.22) * edge * (.14 + .78*sunward);
  outgoingLight *= mix(vec3(.69,.59,.71),vec3(1.),smoothstep(-.05,.48,vW.y));
  outgoingLight += albedo * vec3(.037,.052,.078);
  outgoingLight += albedo * vec3(.13,.098,.139)*uGold;
  if(uBend.y>0.){
    outgoingLight = outgoingLight*.95 + vec3(.014,.015,.021)+uNight*vec3(.004,.009,.036);
    outgoingLight*=1.-.2*uNight;
    float paper=smoothstep(.95,.98,albedo.r)*(1.-smoothstep(.042,.055,albedo.g));
    outgoingLight+=uNight*paper*vec3(1.,.14,.014);
    outgoingLight = mix(outgoingLight, uMist, haze);
  } else if(uRoom>.5){ float R=floor(uRoom);
    float wall=min(vW.z+.5,R-abs(vW.x-R+.5));
    outgoingLight*=.69+.31*smoothstep(.0,.91,wall+vW.y*.31);
    vec2 q=vec2(abs(vW.x-R+.5)-R+.53,vW.z);
    outgoingLight+=vec3(1.,.42,.09)*(.15+albedo)*exp(-.61*(dot(q,q)+pow(abs(vW.y-2.18),2.)));
    float pane=abs(abs(vW.x-R+.5-vW.z*.32)-2.);
    float bands=smoothstep(.0,.08,pane)*(1.-smoothstep(.66,.94,pane));
    float ray=bands*smoothstep(-.4,.39,vW.z)*(1.-smoothstep(.72,3.95,vW.z+vW.y));
    outgoingLight+=step(fract(uRoom),.1)*ray*mix(vec3(.5,.32,.127),vec3(.053,.089,.17),uNight)*(albedo+.26);
    outgoingLight+=vec3(.08,.045,.018)*albedo;
  }
`;

function skyMaterial(){
  const mat=new MeshBasicMaterial({vertexColors:true,depthWrite:false,depthTest:false});
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,U);
    s.vertexShader='varying vec2 skyUV;\n'+s.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      skyUV=gl_Position.xy/gl_Position.w;
    `);
    s.fragmentShader='varying vec2 skyUV; uniform float uTime,uNight,uGold,uAspect,uHorizon,uGloom;uniform vec3 uMist,uBend,uStar;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 p=vec2(skyUV.x*uAspect,skyUV.y);
      outgoingLight=mix(outgoingLight,uMist,1.-smoothstep(.37,.98,p.y));
      vec2 u=p*18., cell=floor(u);
      float star=fract(sin(dot(cell,vec2(113.52,75.02)))*4325.);
      float d=length(fract(u)-.15-.7*vec2(fract(star*37.),fract(star*23.)));
      outgoingLight+=(1.-uGloom)*smoothstep(.47,1.,uNight)*step(.74,star)*(.78+.22*sin(uTime*1.7+star*47.))*(1.-smoothstep(.015,.113,d));
      float moon=length(p-vec2(.72,.826));
      outgoingLight+=mix(vec3(1.,.57,.18),vec3(.47,.67,1.),uNight)*
          (1.-uGloom)*(uNight+uGold)*(.38*exp(-moon*6.)+1.65*(1.-smoothstep(.073,.079,moon)));

      if(uStar.z>0.){ // sao băng: đầu sáng, đuôi dài mờ dần
        vec2 way=normalize(vec2(-.93,-.36)), q=p-vec2(uStar.x,.97)-way*uStar.y*1.5; float back=-dot(q,way), off=abs(q.x*way.y-q.y*way.x);
        outgoingLight+=uStar.z*vec3(1.,.96,.78)*(exp(-dot(q,q)*3200.)*1.6+step(0.,back)*exp(-back*4.2)*(1.-smoothstep(.0,.011,off)));
      }
      // Distant limestone formations. Track the tangent of the curved sea as zoom changes.
      float x=p.x+.028*uBend.z;
      float silhouette=.016*sin(x*31.)+.007*cos(x*57.);
      float a=sin(x*3.7+1.)*.7+sin(x*8.81+.33)*.25+.08*sin(x*16.);
      float h=p.y-uHorizon;
      float profile=smoothstep(.28,.97,a)*(.228+silhouette)-.01;
      vec3 hill=mix(vec3(.039,.31,.35),uMist,.25);
      hill=mix(hill,vec3(.035,.048,.145),uNight);
      float ridge=smoothstep(.44,.91,cos(x*2.7+1.)*.73+.26*cos(x*13.));
      outgoingLight=mix(outgoingLight,mix(hill,uMist,.59),1.-smoothstep(.12*ridge-.016,.12*ridge+.002,h));
      outgoingLight=mix(outgoingLight,mix(hill,uMist,.24+.15*sin(x*30.)+.12*cos(x*57.)),1.-smoothstep(profile-.009,profile+.009,h));

      float xx=x-uTime*.022;
      vec2 cl=vec2(mod(xx+.71,1.43)-.715,p.y-.758-.075*sin(floor((xx+.71)/1.43)*6.82));
      float base=length(cl*vec2(.197,1.))-.071;
      float c1=length((cl-vec2(-.115,.035))*vec2(.87,1.))-.115;
      float c2=length((cl-vec2(.018,.019))*vec2(.86,1.))-.098;
      float c3=length((cl-vec2(.182,.014))*vec2(.75,1.))-.073;
      float cloud=1.-smoothstep(-.011,.008,min(min(base,c1),min(c2,c3)));
      vec3 cloudColor=mix(uMist,mix(vec3(1.,.99,.94),vec3(1.,.72,.48),uGold),smoothstep(-.08,.056,cl.y))*(1.-.22*uGloom);
      outgoingLight=mix(outgoingLight,cloudColor,cloud*(1.-uNight)*.96);
      #include <opaque_fragment>
    `);
  };
  return mat;
}
const card={p:[-1,-.86,.5,1,-.86,.5,1,.86,-.5,-1,.86,-.5],n:Array(4).fill([0,.5,.86]).flat(),k:Array(12).fill(1),i:[0,1,2,0,2,3]};
function glowMaterial(flat,near='1.1'){ // flat: vũng sáng nằm trên đất
  const mat=new MeshBasicMaterial({color:'#ffad48',transparent:true,depthWrite:false,blending:2});
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,U);
    s.vertexShader='uniform vec3 uBend; varying vec3 vW; varying vec2 spot;\n'+s.vertexShader.replace('#include <project_vertex>',(flat?'spot=position.xz;':'spot=position.xy;')+BEND+'vec4 gan=projectionMatrix*(mvPosition+vec4(0.,0.,'+(flat?'.4':near)+',0.)); gl_Position.z=gan.z/gan.w*gl_Position.w;'); // kéo độ sâu lại gần, kẻo mặt đất cắt ngang quầng sáng
    s.fragmentShader='varying vec2 spot;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      float d=length(spot);
      diffuseColor.a*=.38*pow(max(0.,1.-d),3.)${flat?'':'+.75*(1.-smoothstep(.012,.21,d))'};
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey=()=>'glow'+!!flat+near;
  return mat;
}
const patch={p:[-1,0,-1,-1,0,1,1,0,1,1,0,-1],n:Array(4).fill([0,1,0]).flat(),k:card.k,i:card.i};
function contactMaterial(){
  const mat = new MeshBasicMaterial({transparent:true,depthWrite:false,color:'#241a42'});
  mat.onBeforeCompile = s=>{
    Object.assign(s.uniforms,U);
    s.vertexShader='uniform vec3 uBend; varying vec3 vW; varying vec2 patchUV;\n'+s.vertexShader.replace('#include <project_vertex>','patchUV=position.xz;'+BEND);
    s.fragmentShader='varying vec2 patchUV;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      diffuseColor.a *= .34 * pow(max(0.,1.-dot(patchUV,patchUV)),2.);
      #include <opaque_fragment>`);
  };
  return mat;
}
// Bóng y như của three nhưng chỉ tính sin cos một lần thay vì năm lần mỗi điểm ảnh, và tắt bóng thì khỏi tra
const SHADE = `#include <shadowmap_pars_fragment>
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
float shade(sampler2DShadow m,vec2 size,float k,float bias,float r,vec4 c){
  vec3 q=c.xyz/c.w; q.z+=bias; if(k<=0.||q.z>1.||any(lessThan(q.xy,vec2(0.)))||any(greaterThan(q.xy,vec2(1.))))return 1.;
  float a=interleavedGradientNoise(gl_FragCoord.xy)*PI2; vec2 u=vec2(cos(a),sin(a))*r/size, v=vec2(-u.y,u.x);
  return mix(1.,.2*(${[0, 1, 2, 3, 4].map((i) => { const r = Math.sqrt((i + .5) / 5), t = i * 2.399963229728653; return `texture(m,vec3(q.xy+u*(${(r * Math.cos(t)).toFixed(6)})+v*(${(r * Math.sin(t)).toFixed(6)}),q.z))`; }).join('+')}),k);
}
#define getShadow shade
#endif`;
function soft(m, { sway = false, ground = null, skin=false, fit=skin } = {}) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, ground ?? {}); s.fragmentShader = s.fragmentShader.replace('#include <shadowmap_pars_fragment>', SHADE);
    s.vertexShader = 'uniform vec3 uBend; uniform float uTime; varying vec3 vW;\n' + s.vertexShader.replace('#include <project_vertex>', BEND);
    if (ground) s.vertexShader = 'varying float vUp;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vUp = normal.y;\n#include <begin_vertex>');
    if (sway) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float sw = max(0.0, transformed.y - 0.25); transformed.x += sin(uTime * 1.5 + instanceMatrix[3].x * 1.7 + instanceMatrix[3].z) * 0.028 * sw; transformed.z += cos(uTime * 1.2 + instanceMatrix[3].x) * 0.016 * sw;`);
    if (!ground && m.isMeshLambertMaterial) {
      s.vertexShader='attribute float finishType; varying vec4 vLocal;\n'+s.vertexShader.replace('#include <begin_vertex>', 'vLocal=vec4(position,finishType);\n#include <begin_vertex>');
      s.fragmentShader=PAINT+s.fragmentShader.replace('#include <opaque_fragment>', GRADE + (skin?'outgoingLight+=albedo*vec3(.131,.115,.112)+(.003+.048*edge)*(1.-uNight)+albedo*vec3(.12,.06,.04)*uNight;':'') + (sway ? 'outgoingLight+=vec3(.117,.055,.011)*albedo*(1.-uNight); outgoingLight*=mix(vec3(1.),uLeaf,smoothstep(0.,.09,diffuseColor.g-max(diffuseColor.r,diffuseColor.b)));' : '') + (fit?FIT:'') + '\n#include <opaque_fragment>');
    }
    if (ground) {
      s.fragmentShader = GROUND_HEAD + s.fragmentShader.replace('#include <color_fragment>', GROUND).replace('#include <opaque_fragment>', GROUND_LIGHT);
    }
  };
  m.customProgramCacheKey = () => `soft${+skin}${+sway}${+!!ground}${+fit}`;
  return m;
}
// Soi gương: đêm hay chiều thì người vẫn hiện đúng màu da, mắt, vải đang chọn
const FIT = 'outgoingLight=mix(outgoingLight,albedo*(.80+.30*sunward)+vec3(.012),.88*uFit);';
const GROUND_HEAD = `uniform sampler2D uMap,uNoise,uPave; varying float vUp; uniform float uTime, uNight; varying vec3 vW;
float hsh(vec2 p) { vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float pebble(vec2 p) { vec2 c = floor(p); float r = hsh(c); vec2 o = vec2(hsh(c + 3.1), hsh(c + 7.7)) * 0.5 + 0.25; return step(0.45, r) * (1.-smoothstep(0.12, 0.17, length((fract(p) - o) * vec2(1.0, 1.5)))); }
float cov(float d, float w) { return smoothstep(-w, w, d); }

uniform vec3 uMist,uBend,uLeaf;
uniform float uGold,uWet;
float noise2(vec2 p){
 vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return texture2D(uNoise,(i+f+.5)/128.).r; // nhiễu nướng sẵn: một lần đọc ảnh thay cho bốn lần tính
}
`;
const GROUND = `
  vec2 w=vW.xz;
  vec4 sd=texture2D(uMap,(w+.5)/${N}.); float lamp=sd.a; sd=sd*8.-4.;
  float px=min(.15,max(fwidth(w.x),fwidth(w.y)));
  float grain=noise2(w*24.), brush=noise2(w*5.5),wash=noise2(w*1.25);
  float jitter=(grain-.5)*.012+(brush-.5)*.024+(wash-.5)*.065;
  float land=sd.r, pond=sd.g, path=sd.b;
  float coast=land-2.53+jitter, track=path+jitter+.055;
  float tide=.13*sin(uTime*.82)+.09*sin(w.x*1.8+w.y*1.5+uTime*.8);
  float sea=.36+tide-land+.05*(brush-.5), bank=pond+jitter*.5, water=max(pond,sea), wet=cov(water,px+.02), streak=0.;
  vec3 aqua=vec3(0.), c=vec3(0.);
  if(wet<1.){ // giữa biển giữa hồ thì khỏi tính cỏ, cát, đường
  vec3 grass=vec3(0.),sand=vec3(0.),dirt=vec3(0.); // chỗ nào chỉ tính thứ nhìn thấy ở chỗ đó
  if(coast>-.31){
  vec2 p=w*vec2(3.4,3.7); p.x+=floor(p.y)*.5;
  float id=hsh(floor(p));vec2 f=fract(p)-.5;
  f.y+=f.x*sign(id-.5)*.72;
  float mark=(1.-smoothstep(.32,.39,length(f*vec2(1.16,2.2))))*smoothstep(.21,.4,id);
  grass=mix(hex(0x85C579),hex(0x9BD479),.58*wash+.42*brush);
  grass*=uLeaf;
  grass*=1.+(.28*id-.096)*mark+.045*(grain-.5);
  grass+=vec3(.038,.023,.0)*smoothstep(-.27,.05,track);
  }
  if(coast<.19){
  sand=mix(hex(0xFBCD93),hex(0xFFE9B9),.6*wash+.4*brush);
  sand*=1.+.12*(grain-.5)-(coast<.1?.10*pebble(w*4.):0.);
  sand=mix(sand,hex(0xE6B580),smoothstep(-.58,-.37,sea)*.85);
  }
  vec4 pv=texture2D(uPave,(w+.5)/${N}.);
  if(track>-.2||pv.r>0.){
  dirt=mix(hex(0xEDAF78),hex(0xFFDB9E),.42+.22*wash+.13*brush+.12*grain);
  dirt*=1.-.065*pebble(w*3.2)+.08*pebble(w*5.4);
  }
  c=mix(sand,grass*vec3(.72,.69,.76),cov(coast+.105,px+.04));
  c=mix(c,grass,cov(coast,px+.03));
  c=mix(c,dirt,cov(track,px+.037)*smoothstep(.55,1.9,land));
  float steep=smoothstep(.998,.93,vUp); // sườn đồi: cỏ sẫm dần, chỗ dốc lộ chút đất
  c=mix(c,grass*vec3(.74,.80,.70)+vec3(.045,.02,0.)*brush,steep*.72);
  if(pv.r+pv.g+pv.b+pv.a>.02){ // đường người chơi tự lát
    float s1=smoothstep(.38,.62,pv.r+jitter*3.),s2=cov(pv.g-.5+jitter*.5,.035),s3=cov(pv.b-.5+jitter*.5,.035),s4=cov(pv.a-.5,.03),all=max(max(pv.g,pv.b),pv.a);
    c=mix(c,vec3(.34,.27,.17),.55*smoothstep(.36,.5,all));
    c=mix(c,dirt,s1);
    vec2 bq=w*vec2(2.,4.);bq.x+=.5*mod(floor(bq.y),2.);vec2 bf=abs(fract(bq)-.5);
    vec3 brick=mix(hex(0xC9694B),hex(0xE58F68),hsh(floor(bq)))*(.94+.14*grain);
    brick=mix(hex(0xE7C9A2),brick,(1.-smoothstep(.43,.47,bf.x))*(1.-smoothstep(.38,.45,bf.y)));
    c=mix(c,brick,s2);
    vec2 sq=w*1.55+vec2(.5*mod(floor(w.y*1.55),2.),0.);vec2 sc=floor(sq),sf=fract(sq)-.5;float sr=hsh(sc+4.);
    vec3 slab=mix(hex(0xB4BDBA),hex(0xDDE2D8),sr)*(.93+.15*grain);
    slab=mix(hex(0x86A37B),slab,1.-smoothstep(.36,.44,length(max(abs(sf)-.17,0.))+.17+.03*(sr-.5)));
    c=mix(c,slab,s3);
    float wz=w.y*4.;vec3 wood=mix(hex(0xC58A55),hex(0xDDA56B),hsh(vec2(floor(wz),floor(w.x*.5+.37*floor(wz)))))*(.95+.10*noise2(vec2(w.x*5.,wz*9.)));
    wood*=.62+.38*(1.-smoothstep(.40,.47,abs(fract(wz)-.5)));
    c=mix(c,wood,s4);
  }
  c=mix(c,hex(0x458753),cov(bank+.51,px+.08));
  c=mix(c,hex(0xC68551),cov(bank+.35,px+.02));
  c=mix(c,hex(0xEFC783),cov(bank+.22,px+.04));
  }
  if(wet>0.){ // chỗ khô thì khỏi tính nước
  float t=uTime*.65;
  vec2 r=w*vec2(1.15,4.2);r.y+=.5*sin(w.x*3.+t);
  streak=noise2(r+vec2(t*.4,t))*.58+noise2(r*1.7-vec2(t,t*.5))*.42;
  float depth=water+streak*.26-.13;
  aqua=mix(hex(0x8ADFD7),hex(0x39BDBB),smoothstep(-.12,1.35,depth));
  aqua=mix(aqua,pond>sea?hex(0x268FA7):hex(0x197EBA),smoothstep(.5,3.45,depth));
  aqua*=.91+.16*streak;
  float surf=water+.046*(streak-.5);
  aqua=mix(aqua,vec3(.82,.99,.98),1.-smoothstep(.035,.127,surf));
  float crest=sin(water*8.+t*2.+.68*wash);
  aqua+=vec3(.105,.123,.11)*smoothstep(.65,1.,crest)*(1.-smoothstep(.22,2.25,water))*brush;
  c=mix(c,aqua,wet);
  }
  if(uWet>.01){ // mưa: đất sẫm lại, giọt rơi loang vòng trên mặt nước và vũng trên đường
    c*=1.-.17*uWet*(1.-wet);
    vec2 rp=w*1.9; float rh=hsh(floor(rp)), ph=fract(uTime*1.15+rh*7.);
    float ring=abs(length(fract(rp)-.5-(vec2(fract(rh*31.),fract(rh*57.))-.5)*.45)-ph*.27);
    c+=uWet*(1.-ph)*(1.-smoothstep(.012,.05,ring))*(.30*wet+.09*cov(track,.05)*(1.-wet));
  }
  diffuseColor.rgb=c;
`.replace(/hex\(0x(\w+)\)/g, (_, h) => `vec3(${[0, 2, 4].map((i) => ((parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2).toFixed(5))})`);
const GROUND_LIGHT=`
  outgoingLight*=mix(vec3(1.),vec3(.67,.73,1.1),uNight);
  outgoingLight+=uGold*(1.-wet)*(vec3(.056,.067,.088)+c*vec3(.09,.106,.225));
  outgoingLight+=vec3(.007,.014,.052)*uNight;
  outgoingLight+=(.3+c)*vec3(1.,.46,.085)*uNight*.82*lamp; // ánh đèn trước nhà nướng sẵn trong kênh thứ tư của bản đồ đất
  if(wet>0.){
  float moon=exp(-.085*pow(abs(w.x-uBend.z-2.5),2.));
  vec3 shine=mix(vec3(1.,.93,.62),vec3(.38,.79,1.),uNight);
  outgoingLight+=wet*(aqua*vec3(.02,.09,.20)*(1.-.56*uNight)+shine*(smoothstep(.79,.955,streak)*(.25-.17*uNight)+moon*(.035+.085*smoothstep(.65,.91,streak))));
  outgoingLight+=wet*uGold*vec3(.84,.25,.035)*moon*(.13+.68*smoothstep(.42,.84,streak));
  }
  outgoingLight=mix(outgoingLight,uMist,.55*smoothstep(6.,20.,uBend.x-w.y));
  #include <opaque_fragment>
`;

const LEAF = { xuan: [1.03, 1.06, .90], ha: [1, 1, 1], thu: [1.42, .97, .62], dong: [.97, .94, 1.12] }; // cỏ cây ngả màu theo mùa
function rainMesh(n = 420) { // cả cơn mưa là một lần vẽ: hạt mưa tự rơi và tự quay vòng quanh chỗ máy quay đang nhìn
  const r = rng(9), p = [], s = [], i = [], g = new BufferGeometry(); for (let k = 0; k < n; k++) { const a = [r(), r(), r()]; for (const c of [[-.5, 0, 0], [.5, 0, 0], [.5, 1, 0], [-.5, 1, 0]]) { p.push(...c); s.push(...a); } const b = k * 4; i.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('seed', new Float32BufferAttribute(s, 3)); g.setIndex(i);
  const mat = new MeshBasicMaterial({ transparent: true, depthWrite: false }); mat.customProgramCacheKey = () => 'mua'; mat.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = `attribute vec3 seed; uniform vec3 uBend; uniform float uTime,uWet; varying float vA;
    void main(){ vec3 q; q.x=uBend.z+mod(seed.x*26.-uBend.z,26.)-13.; q.z=uBend.x+mod(seed.z*20.-uBend.x,20.)-12.; q.y=mod(seed.y*9.-uTime*(12.+4.*seed.x),9.);
    q.x+=position.x*.022+position.y*.07; q.y+=position.y*.62; float d=q.z-uBend.x; q.y-=uBend.y*d*d; vA=step(seed.z*.97,uWet)*(.16+.30*position.y); gl_Position=projectionMatrix*viewMatrix*vec4(q,1.); }`;
    s.fragmentShader = 'varying float vA; void main(){ if(vA<.01)discard; gl_FragColor=vec4(.84,.93,1.,vA); }'; };
  const m = new Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 6; return m;
}
const SLACK = 1.2; // đi quá chừng này mới lọc lại xem vật nào lọt khung hình
const FAR = 14.5; let farZ = -99; // quá mốc này đồ vật chìm dần xuống sau đường chân trời, nên đi tới đâu là nhô lên từ từ tới đó
const sink = (z) => { const d = farZ - z; return d > 0 ? -.09 * d * d : 0; };
// Màu trời và nắng theo giờ thật: [giờ, trời trên, chân trời, nắng, sức nắng, nền trên, nền dưới, sức nền, đêm]
const SKY = [
  [0, '#141B45', '#2D3F78', '#8FA8FF', 0.75, '#8C9FE6', '#56649A', 1.7, 1], [4.6, '#1B2350', '#40508A', '#8FA8FF', 0.7, '#8C9FE6', '#56649A', 1.7, 1],
  [5.8, '#7A8FD0', '#FFC5A6', '#FFC59A', 1.5, '#D6CDEB', '#93898F', 1.5, 0.45], [7.5, '#7CCBF2', '#D9F3F2', '#FFEFC9', 2.2, '#FFFBEA', '#A6B59A', 1.75, 0], [12, '#5FBDF2', '#C5EDF7', '#FFF6DC', 2.35, '#FFFFFF', '#A9BAA0', 1.8, 0],
  [16.2, '#74C2EE', '#E3F1E4', '#FFE9B8', 2.3, '#FFF6DF', '#A9B095', 1.75, 0], [17.6, '#7E93D6', '#FFBC9F', '#FFC299', 2.0, '#FFE4E7', '#BDACCE', 1.5, 0.25], [18.6, '#3D4488', '#D98CA0', '#C99BD6', 1.1, '#A79AD8', '#5A5583', 1.35, 0.8], [19.8, '#161E4B', '#33457F', '#8FA8FF', 0.8, '#8C9FE6', '#56649A', 1.7, 1], [24, '#141B45', '#2D3F78', '#8FA8FF', 0.75, '#8C9FE6', '#56649A', 1.7, 1],
];

const V16 = new Float32Array(16); V16[15] = 1; // một ma trận nháp dùng chung
function wide(q) { return q.w / 2 + (q.p === 5 ? .25 : 0); } // phần lẻ báo tầng hầm: không có nắng cửa sổ
export class View {
  constructor(canvas, game) {
    this.g = game;
    this.r = new WebGLRenderer({ canvas, antialias: true, stencil: true, alpha: true, powerPreference: 'high-performance' });
    this.r.toneMapping = NoToneMapping; this.r.autoClear = true;
    this.cam = new PerspectiveCamera(22, 1, 1, 120);
    this.mat = soft(new MeshLambertMaterial({ vertexColors: true })); this.leafy = soft(new MeshLambertMaterial({ vertexColors: true }), { sway: true });
    this.pane = soft(new MeshBasicMaterial({ vertexColors: true })); this.white = soft(new MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.85, depthWrite: false }));
    // Trong nhà: bóng phẳng: ép chính mô hình xuống đất, stencil giữ cho chỗ chồng nhau không đậm gấp đôi
    this.shade = soft(new MeshBasicMaterial({ color: '#1D3A55', transparent: true, opacity: 0.22, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, stencilWrite: true, stencilRef: 1, stencilFunc: 517, stencilZPass: 7681 }));
    this.out = this.stage(); this.in = this.stage(); this.batches = [];
    this.focus = { x: 0, z: 0 }; this.side = 0; this.toSide = 0; this.bits = []; this.t = 0; this.zoom = 1; this.toZoom = 1; this.close = 0; this.toClose = 0; this.lift = 0; this.toLift = 0; this.shaken = new Map();
    this.r.shadowMap.enabled=true; this.r.shadowMap.type=PCFShadowMap;
    const sun=this.out.sun, sh=sun.shadow;
    sun.castShadow=true; this.out.add(sun.target); sh.autoUpdate=false; this.cast0=NaN; // bóng của nhà, cây, đá đứng yên: vẽ một lần cho cả đảo, chỉ vẽ lại khi đảo đổi; người và thú dùng vệt bóng riêng (lean)
    sh.camera.layers.enable(1);sh.mapSize.set(2560,2048); sh.radius=4; sh.normalBias=.025; sh.bias=-.0003;
    this.outdoor(); this.paint(); this.indoor(); this.people();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.resize();
  }
  stage() { const s = new Scene(), hemi = new HemisphereLight('#FFFFFF', '#A9BAA0', 1.8), sun = new DirectionalLight('#FFF6DC', 2.3); sun.position.set(-4, 7.5, 7.5); s.add(hemi, sun); return Object.assign(s, { hemi, sun }); }

  mesh(parts, scene, { shadow = true, mat = this.mat } = {}) {
    const geo = make(parts), m = new Mesh(geo, mat); m.frustumCulled = false; scene.add(m);
    m.castShadow=shadow; m.receiveShadow=true;
    return m;
  }
  cast(m) { m.updateMatrixWorld(true); m.traverse((o) => { const s = o.userData.shadow; if (s) { s.visible = m.visible; flat(s.matrix).multiply(o.matrixWorld); } }); }

  batch(parts, max, { room=false,shadow = true, mat = this.mat, shaded = true, bent = true } = {}) {
    const mesh = new InstancedMesh(make(parts), mat, max), a = mesh.instanceMatrix.array; mesh.instanceMatrix.setUsage(DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; (room?this.in:this.out).add(mesh);
    mesh.castShadow=shadow; mesh.receiveShadow=shaded;
    const b = {
      n: 0, top: 0, dirty: true, mesh,
      put(x, y, z, s = 1, yaw = 0, sy = s, tilt = 0, depth=s) { // tilt: nghiêng quanh trục z khi rung cây
        if (b.n >= max) return; const i = b.n++ * 16, c = Math.cos(yaw), q = Math.sin(yaw);
        V16[0] = s * c; V16[2] = -s * q; V16[4] = sy * tilt; V16[5] = sy; V16[8] = depth * q; V16[10] = depth * c; V16[12] = x; V16[13] = room || bent ? y : y + sink(z); V16[14] = z;
        for (let k = 0; k < 16; k++) if (a[i + k] !== V16[k]) { a[i + k] = V16[k]; b.dirty = true; }
      },
      end() { mesh.count = b.n; mesh.visible = b.n > 0; if (b.n > b.top) b.top = b.n; if (b.dirty) { b.dirty = false; const m = mesh.instanceMatrix; m.clearUpdateRanges(); m.addUpdateRange(0, b.top * 16); m.needsUpdate = true; } b.n = 0; }, // cây cỏ đứng yên thì không gửi lại cho chip hình
    };
    if(!room)this.batches.push(b); return b;
  }

  outdoor() {
    const { land, pond, path, dock } = this.g.isle, R = 4, W = N * R, data = new Uint8Array(W * W * 4), enc = (v) => Math.round(clamp((v + 4) / 8, 0, 1) * 255), lamps = this.g.isle.houses.map((b) => { const [x, y] = mid(b); return [x, y + b.h / 2 + .7]; });
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const x = (i + 0.5) / R - 0.5, z = (j + 0.5) / R - 0.5, k = (j * W + i) * 4; data[k] = enc(land(x, z)); data[k + 1] = enc(pond(x, z)); data[k + 2] = enc(path(x, z)); data[k + 3] = 255 * Math.min(1, lamps.reduce((s, [a, b]) => s + Math.exp(-((x - a) ** 2 + (z - b) ** 2) / 2.4), 0)); }
    this.base = Uint8Array.from(data); this.texels = data; const map = this.map = new DataTexture(data, W, W); map.minFilter = map.magFilter = LinearFilter; map.needsUpdate = true;
    const axis = []; for (let v = -34; v < 0; v += 2) axis.push(v); for (let v = 0; v < N; v += v>=25&&v<35?1/3:1) axis.push(Math.round(v*3)/3); // lưới đi qua đúng tâm ô để đồi núi khớp với chân người
    for (let v = N; v <= N + 34; v += 2) axis.push(v);
    const p = [], idx = [], xs = [-34,...Array.from({length:49},(_,i)=>i),...Array.from({length:22},(_,i)=>14+Math.floor(i/2)+(i%2+1)/3),N+34].sort((a,b)=>a-b), A = xs.length;
    for (const z of axis) for (const x of xs) { const l = land(x, z), q = pond(x, z); p.push(x, q > -.7 ? -.21 * clamp((q + .7) / .84, 0, 1) : -0.20 * clamp((0.9 - l) / 0.9, 0, 1), z); }
    for (let j = 0; j < axis.length - 1; j++) for (let i = 0; i < A - 1; i++) { const a = j * A + i; idx.push(a, a + A, a + 1, a + 1, a + A, a + A + 1); }
    const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(p, 3)); geo.setAttribute('normal', new Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); geo.setIndex(idx);
    this.geo = geo; this.flatY = Float32Array.from(p); this.pave = new DataTexture(new Uint8Array(W * W * 4), W, W); this.pave.minFilter = this.pave.magFilter = LinearFilter; this.pave.needsUpdate = true; this.was = {};
    const seed = rng(5), noise = new DataTexture(Uint8Array.from({ length: 128 * 128 * 4 }, () => seed() * 256), 128, 128); noise.wrapS = noise.wrapT = 1000; noise.minFilter = noise.magFilter = LinearFilter; noise.needsUpdate = true; U.uNoise.value = noise;
    const ground = new Mesh(geo, soft(new MeshLambertMaterial({ color: '#FFFFFF' }), { ground: { uMap: { value: map }, uPave: { value: this.pave } } })); ground.receiveShadow=true; ground.frustumCulled = false; this.out.add(ground);

    this.out.add(this.rain = rainMesh()); this.wet = this.gloom = this.toWet = this.toGloom = 0; this.meteor = null;
    this.sky = new Mesh(quad(), skyMaterial()); this.sky.renderOrder = -10; this.sky.frustumCulled = false; this.cam.add(this.sky); this.out.add(this.cam);
    this.ao=this.batch([patch],900,{mat:contactMaterial(),shadow:false});
    this.glowMaterial=glowMaterial();
    this.glow=this.batch([card],240,{shadow:false,mat:this.glowMaterial});
    this.pool=this.batch([patch],200,{shadow:false,mat:glowMaterial(true)});
    this.smoke=this.batch(MISC.puff,15,{shadow:false,mat:soft(new MeshBasicMaterial({color:'#FFF3D1',transparent:true,opacity:.22,depthWrite:false}))});
    this.deco={};
    for(const [key,parts] of Object.entries(DECO)){
      const cast=['fence','laundry','boat'].includes(key);
      this.deco[key]=this.batch([parts],key==="fern"?500:180,{shadow:cast,mat:['banana','bamboo','fern','bush','reeds'].includes(key)?this.leafy:this.mat});
    }
    this.tree=this.batch(TREES[2],140,{mat:this.leafy,shadow:false,shaded:false});
    this.lee=this.batch([patch],90,{mat:this.ao.mesh.material,shadow:false}); // vệt dưới chân thứ biết đi, để riêng cho phần đứng yên khỏi gửi lại
    this.treeShadow=this.batch(MISC.puff,400);
    this.treeShadow.mesh.layers.set(1);
    this.fruit = Object.fromEntries(Object.keys(ITEMS).filter((id) => ITEMS[id].kind === 'fruit').map((k) => [k, this.batch(GOODS[k], 420, { shadow: false })]));
    this.flower = Object.fromEntries(of('flower').map((k) => [k, this.batch(GOODS[k], 140, { mat: this.leafy,shadow:false })]));
    this.nat = Object.fromEntries(['palm', 'rock', 'tuft', 'oc', 'so', 'sao'].map((k) => [k, this.batch(GOODS[k], k === 'tuft' ? 610 : 150, { mat: k === 'palm' || k === 'tuft' ? this.leafy : this.mat, shadow: k === 'rock', shaded: k !== 'palm' })]));
    this.plank = this.batch(DOCK.plank, 70); this.post = this.batch(DOCK.post, 60); this.yard = {};
    this.puff = this.batch(MISC.puff, 90, { shadow: false }); this.ring = this.batch(MISC.ring, 12, { shadow: false, mat: this.white });
    this.raise = (b, model) => {
      const [x,z]=mid(b);
      const m=this.mesh(model.solid,this.out), w=this.mesh(model.glow,this.out,{shadow:false,mat:this.pane});
      for(const o of [m,w])o.position.set(x,0,z);
      if(b.w>2){
        const proxy=new Mesh(make(BLOCK),this.mat);
        proxy.layers.set(1);proxy.castShadow=true;m.castShadow=false;m.add(proxy);
      }
      return {b,z,x,m,w};
    };
    const houses = this.g.isle.houses;
    this.build = houses.filter((b) => !PLOTS.includes(b.id)).map((b) => this.raise(b, BUILD[b.id])); this.spark = ['#FF6B6B', '#FFD45E', '#7FD8FF', '#C79BFF', '#FFFFFF'].map((c) => this.batch([O(c, 1, 1, 1, 0, 0, 0, null, 1, 6, 4)], 70, { shadow: false, bent: false, mat: new MeshBasicMaterial({ color: c, fog: false }) }));
    this.near=(x,z,r=.8,h=1.2)=>{ // có chạm khung hình không: hình trụ bán kính r, cao h, tính cả độ cong mặt đất
      if(this.baking)return true; if(!this.eye)return false; // chưa vẽ khung nào
      const e=this.eye,dz=z-e.fz,d=Math.max(0,e.fz-FAR-z),y=-.09*d*d-U.uBend.value.y*dz*dz,d1=Math.max(0,d-SLACK); r+=SLACK+.2;
      if(h-.09*d1*d1<-.05)return false;
      const Y=y-e.y,Z=z-e.z,far=-(Y*e.s+Z*e.c)*e.t,q=far*e.a;
      if(far<=0||Math.abs(x-e.fx-e.mx*q)>q+r*1.15)return false;
      return Y*e.c-Z*e.s-r*.6<(1-e.my)*far && (Y+h)*e.c-Z*e.s+r*.6>(-1-e.my)*(far-h*e.s*e.t);
    };
    this.contact=(x,z,w,d=w,y=0)=>this.ao.put(x,.016+y,z,w,0,1,0,d);
    this.lean=(x,z,k=1,y=0)=>{this.lee.put(x,.016+y,z,.46*k,0,1,0,.40*k);this.lee.put(x+.34*k,.018+y,z-.20*k,.74*k,.54,1,0,.37*k);}; // vệt bóng đổ theo hướng nắng
    const r = rng(this.g.d.seed + 5); this.tufts = [];
    for (let i = 0; i < 900 && this.tufts.length < 82; i++) { const x = r() * N, z = r() * N; if (land(x, z) > 2.9 && path(x, z) < -0.25 && pond(x, z) < -0.6 && this.g.isGrass(Math.round(x), Math.round(z))) this.tufts.push([x, z, r() * 6, 0.72 + r() * .38]); }

    // Keep permanent props inside the margins of existing solid footprints.
    if (houses.length) { const [x, z] = houses[0].door, at = [x - .97, .0, z - .44]; this.hom = this.mesh(MISC.hopthu, this.out); this.flag = this.mesh(MISC.cothu, this.out, { shadow: false }); for (const m of [this.hom, this.flag]) m.position.set(...at); }
    this.trim=[];
    const add=(key,x,z,y=0,k=1,yaw=0)=>this.trim.push({key,x,y,z,k,yaw});
    for(const b of houses){
      const [x,z]=mid(b), w=b.w/2;
      for(const s of [-1,1]){
        const X=x+s*(w+.035);
        add(s===1?'banana':'bamboo',X,z-.57,0,1+r()*.37);
        add('bush',X,z+.06,0,.98+r()*.37);
        add('fern',X,z+.52);
        if(b.w>2){
          add('fence',X,z+.84,0,1,-s*1.571);
          add('fern',X-s*.43,z+1.53);
          add('bush',X,z+1.24,0,.83);
        }
      }
      if(b.w>2)add('laundry',x+.34,z-1.46);
      if(b.id==='home')add('fence',x+1.24,z+1.65,0,.79,.05);
      for(let j=0;j<3;j++)add('stone',b.door[0]+.09*Math.sin(j*4),b.door[1]+j*.36,0,.56+r()*.14,r()-.5);
    }
    for(const [x,z] of this.g.isle.rocks){
      add('fern',x+.33,z+.2);
      if(path(x,z)<-.85)add('banana',x-.28,z-.3,0,.84);
    }
    for(const [x,z] of this.g.isle.palms)add('shellbed',x+.15,z+.28);
    for(let j=0;j<26;j++){
      const a=j*2.4;
      let d=1;
      while(d<4.5 && pond(19.6+d*Math.cos(a),30+d*.8*Math.sin(a))>.16)d+=.05;
      const x=19.6+d*Math.cos(a),z=30+d*.8*Math.sin(a);
      if(j%9===1)add('lotus',x-.44*Math.cos(a),z-.4*Math.sin(a),-.171,.71+r()*.57,a);
      if(j%5===0)add('reeds',x,z,-.17,.5+r()*.77,a);
    }
    // Only low, soft groundcover between the paths.
    for(let j=0;j<520;j++){
      const x=r()*33+8,z=r()*33+8;
      if(land(x,z)<2.75||pond(x,z)>-.75||path(x,z)>-.69||!this.g.isGrass(Math.round(x),Math.round(z)))continue;
      if(r()<.095) add('fern',x,z,0,.84+r()*.22,r()*6);
      else if(this.tufts.length<225)this.tufts.push([x,z,r()*6,.66+r()*.45]);
    }

    for (const t of this.trim) t.y0 = t.y; this.tuft0 = this.tufts; this.relief();
    this.pick = this.mesh([{p:[-.5,0,-.5,-.5,0,.5,.5,0,.5,.5,0,-.5],n:card.n,k:card.k,i:card.i}], this.out, { mat: soft(new MeshBasicMaterial({ color: '#FFF091', transparent: true, opacity: .6, depthWrite: false })), shadow: false }); this.pick.visible = false; // ô đang chọn khi trang trí ngoài vườn
    this.mark = this.batch(PLACES.mark, 8, { shadow: false }); this.gold = this.batch(PLACES.gold, 2, { shadow: false }); this.bugMesh = new Map(); this.bugGeo = {};
    this.chai = this.mesh(CHAI, this.out); this.chai.visible = false; this.kite = this.mesh(PLACES.kite, this.out); this.box = this.mesh(PLACES.box, this.out); this.kite.visible = this.box.visible = false;
    this.dock = dock; this.arrow = this.mesh(MISC.arrow, this.out, { shadow: false });
    this.bob = this.mesh(MISC.bob, this.out, { shadow: false }); this.line = this.mesh(MISC.line, this.out, { shadow: false, mat: this.white });
  }


  tenants() { // dựng nhà cho người đang ở: đổi chủ thì đổi kiểu nhà, dời lô thì nhà dời theo
    const H = this.g.homes, gone = (e) => { for (const o of [e.m, e.w]) { o.removeFromParent(); o.geometry.dispose(); } };
    const keep = this.build.filter((e) => e.b.w > 2 || e.b.id === 'tam'), old = this.build.filter((e) => !keep.includes(e));
    this.build = [...keep, ...H.filter((h) => h.id).map((h) => { const i = old.findIndex((e) => e.b.id === h.id), b = { id: h.id, x: h.x, y: h.y, w: 2, h: 2, door: h.door, lot: !!h.f }; if (i < 0) return this.raise(b, BUILD[h.id]); const [e] = old.splice(i, 1); e.b = b; [e.x, e.z] = mid(b); for (const o of [e.m, e.w]) o.position.set(e.x, 0, e.z); return e; })]; old.forEach(gone);
    for (const id in this.folk) this.folk[id].visible = false;
  }
  relief() { // vẽ lại mặt đất ở những ô vừa sửa: ảnh bờ nước, đường lát, độ cao và cỏ cây trang trí
    const g = this.g, { dat, san } = g.d, { pond } = g.isle, R = 4, W = N * R, dirty = new Set(), pv = this.pave.image.data; this.rev = g.rev; this.tenants();
    for (const k of new Set([...Object.keys(dat), ...Object.keys(this.was)])) if (dat[k] !== this.was[k]) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) dirty.add(+k + i + j * N); this.was = { ...dat };
    for (const t of dirty) { const x0 = t % N, y0 = (t / N) | 0; if (y0 < 0 || y0 >= N) continue; for (let b = 0; b < R; b++) for (let a = 0; a < R; a++) {
      const k = ((y0 * R + b) * W + x0 * R + a) * 4, x = x0 + (a + .5) / R - .5, z = y0 + (b + .5) / R - .5; this.texels[k + 1] = Math.max(this.base[k + 1], Math.round(clamp((pond(x, z) + 4) / 8, 0, 1) * 255));
      const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, s = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v); for (let c = 1; c < 5; c++) pv[k + c - 1] = 255 * ((g.code(i, j) === c) * (1 - s) * (1 - q) + (g.code(i + 1, j) === c) * s * (1 - q) + (g.code(i, j + 1) === c) * (1 - s) * q + (g.code(i + 1, j + 1) === c) * s * q); } }
    if (dirty.size) { this.map.needsUpdate = this.pave.needsUpdate = true; const P = this.geo.attributes.position, M = this.geo.attributes.normal, E = .25;
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), q = g.dug(x, z), h = g.high(x, z), nx = h ? (g.high(x - E, z) - g.high(x + E, z)) / E / 2 : 0, nz = h ? (g.high(x, z - E) - g.high(x, z + E)) / E / 2 : 0, l = Math.hypot(nx, 1, nz); P.setY(i, Math.min(this.flatY[i * 3 + 1], q > -.7 ? -.21 * clamp((q + .7) / .84, 0, 1) : 0) + h); M.setXYZ(i, nx / l, 1 / l, nz / l); } P.needsUpdate = M.needsUpdate = true; }
    const gone = (x, z) => { const a = Math.round(x), b = Math.round(z), c = g.code(a, b); return (c > 0 && c < 7) || san.some((f) => !ITEMS[f.id].pass && g.covers(f, a, b)); };
    for (const t of this.trim) { t.off = !['lotus', 'reeds'].includes(t.key) && gone(t.x, t.z); t.y = t.y0 + g.high(t.x, t.z); } this.tufts = this.tuft0.filter(([x, z]) => !gone(x, z)); for (const t of this.tufts) t[4] = g.high(t[0], t[1]);
    this.bridges = Object.keys(dat).filter((k) => dat[k] === 6).map((k) => { const x = k % N, y = (k / N) | 0, on = (a, b) => g.isle.tile[b * N + a] > 0, turn = on(x - 1, y) && on(x + 1, y) && !(on(x, y - 1) && on(x, y + 1)); return [x, y, turn ? Math.PI / 2 : 0, [-1, 1].filter((s) => (turn ? g.code(x, y + s) : g.code(x + s, y)) !== 6)]; });
  }
  drawYard(night, t) { // đồ người chơi bày ngoài vườn: mỗi loại một khối dùng chung cho mọi bản
    for (const f of this.g.d.san) { const [w, d] = size(f), x = f.x + (w - 1) / 2, z = f.y + (d - 1) / 2, far = Math.max(w, d) * .6; if (f.v || !this.near(x, z, far + .9, 3)) continue; const it = ITEMS[f.id], h = this.g.level(f.x, f.y) * STEP + (f === this.holding ? .12 : it.flat ? .012 : 0);
      (this.yard[f.id] ??= this.batch([GOODS[f.id]], 200)).put(x, h, z, 1, -f.r * Math.PI / 2); if (!it.flat && !it.pass) this.ao.put(x, .016 + h, z, w * .86, 0, 1, 0, d * .8);
      const l = LAMP[f.id]; if (l && (night > .01 || f.id === 'bepcui')) { const k = f.id === 'bepcui' ? 1 + .09 * Math.sin(t * 9 + x) : 1; this.glow.put(x, h + l[0], z + l[2], l[1] * .8 * k); if (night > .01) this.pool.put(x, h + .03, z + .1, l[1] * 1.2 * k); }
      if (f.id === 'daiphun') for (let i = 0; i < 6; i++) { const q = (t * .9 + i / 6) % 1, a = i * 1.047 + .5; this.puff.put(x + Math.cos(a) * q * .5, h + 1.25 + .5 * q - 1.35 * q * q, z + Math.sin(a) * q * .5, .05); } }
    const F = FEST[this.fest]; if (F?.deco) for (const b of this.g.isle.houses.slice(0, 2)) for (const s of [-1.45, 1.45]) { const x = b.door[0] + .5 + s * 1.2, z = b.door[1] + .15, l = LAMP[F.deco]; if (!this.near(x, z, 1, 2)) continue; (this.yard[F.deco] ??= this.batch([GOODS[F.deco]], 200)).put(x, 0, z, 1); this.ao.put(x, .016, z, .7, 0, 1, 0, .6); if (l && night > .01) this.glow.put(x, l[0], z + l[2], l[1] * .8); }
    if (this.g.tiem) { const b = this.g.isle.houses.find((h) => h.id === 'shop'), x = b.door[0] + .5; for (const [id, dx, dz] of [['chaumai', -2.35, .35], ['chaumai', 2.35, .35], ...(this.g.tiem > 1 ? [['congvom', 0, 1.6], ['bongbay', -2.5, -.5], ['bongbay', 2.5, -.5]] : [])]) { const q = x + dx, z = b.door[1] + dz; if (!this.near(q, z, 1, 2) || (id === 'congvom' && !this.g.open(b.door[0], b.door[1] + 1))) continue; (this.yard[id] ??= this.batch([GOODS[id]], 200)).put(q, 0, z, 1); this.ao.put(q, .016, z, .6, 0, 1, 0, .5); } } // tiệm lên bậc thì trước cửa xôm hơn
    for (const h of this.party ?? []) for (const s of [-1, 1.9]) if (this.near(h[0] + s, h[1], 1, 2)) (this.yard.bongbay ??= this.batch([GOODS.bongbay], 200)).put(h[0] + s, this.g.high(h[0] + s, h[1]), h[1], 1);
    for (const e of this.build) if (e.b.lot && night > .01 && this.near(e.x, e.z, 2, 2)) this.glow.put(e.b.door[0] + .04, .72, e.b.door[1] - .4, 1.1);
    if (F?.fire && night > .5 && !this.still && t > (this.nextFire ?? 0)) { this.nextFire = t + .9 + Math.random() * 1.6; const o = V3.set(Math.random() * 1.6 - .8, .5 + Math.random() * .3, .5).unproject(this.cam).sub(this.cam.position).normalize().multiplyScalar(9).add(this.cam.position), { x, y, z } = o, c = Math.floor(Math.random() * 5); for (let i = 0; i < 34; i++) { const a = i * 2.4, k = 1 - 2 * (i + .5) / 34, q = Math.sqrt(1 - k * k), v = (i % 3 ? 1.05 : .6) + Math.random() * .12; this.bits.push({ x, y, z, vx: Math.cos(a) * q * v, vy: k * v + .25, vz: Math.sin(a) * q * v, life: 1.3, max: 1.3, size: .075, c: i % 3 ? c : 1, g: .7 }); } this.onFire?.(); }
    for (const [x, y, yaw, rails] of this.bridges) if (this.near(x, y, 1, 1)) { this.plank.put(x, .02, y, 1, yaw); for (const s of rails) for (const e of [-.4, .4]) yaw ? this.post.put(x + e, 0, y + s * .6, .8) : this.post.put(x + s * .6, 0, y + e, .8); }
  }
  aim(x, y, w = 1, d = 1) { this.pick.visible = x !== undefined; if (this.pick.visible) { this.pick.scale.set(w, 1, d); this.pick.position.set(x + (w - 1) / 2, this.g.level(x, y) * STEP + .05, y + (d - 1) / 2); } }

  indoor() {
    this.window=[new MeshBasicMaterial()]; this.shells={}; this.shell(ROOM);
    this.roomGlow=this.batch([card],48,{mat:glowMaterial(false,'.3'),shadow:false,room:true}); this.roomPool=this.batch([patch],48,{mat:glowMaterial(true),shadow:false,room:true});
    this.roomAO=this.batch([patch],48,{mat:contactMaterial(),shadow:false,room:true});
    this.cursor=this.mesh([{p:[-.5,0,-.5,-.5,0,.5,.5,0,.5,.5,0,-.5],n:card.n,k:card.k,i:card.i}],this.in,
      {mat:new MeshBasicMaterial({color:'#FFF091',transparent:true,opacity:.6}),shadow:false});
    this.cursor.visible=false;
    this.furn=new Map();this.furnGeo={}; this.hall = new Group(); this.hall.visible = false; this.in.add(this.hall); this.stand = make(PLACES.stand); this.dark = new MeshBasicMaterial({ color: '#4B4358' });
  }
  shell(q){ // vỏ căn phòng, mỗi cỡ dựng một lần rồi giữ lại
    const k=[q.w,q.d,...(q.gates??[]).map(e=>e.k)].join(); if(!this.shells[k]){const {pieces,panes}=workshop(q.w,q.d,q.gates,q.p===5),g=this.shells[k]=new Group();this.in.add(g);g.add(this.mesh(pieces,this.in,{shadow:false}),this.mesh(panes,this.in,{shadow:false,mat:this.window[0]}));}
    for(const i in this.shells)this.shells[i].visible=i===k; this.size=q; if(this.place==='in')U.uRoom.value=wide(q);
  }
  roomLight(pl){
    const ao=this.roomAO,light=this.roomGlow;
    light.put(.02,2.18,.31,1.1);light.put(this.size.w-1.02,2.18,.31,1.1);
    ao.put(pl.x,.013,pl.z,.61);
    if (this.hall.visible) { for (const [x, z] of HALL.slice(0, this.shown)) ao.put(x, .013, z, .62); ao.put(...GUIDE.slice(0, 1), .013, GUIDE[1], .5); } else for(const [f,m] of this.furn){
      if(!m.visible)continue; const {x,z}=m.position;
      if(!ITEMS[f.id].flat)ao.put(x,.013,z,m.userData.w*.89,0,1,0,m.userData.d*.86);
      const l=LAMP[f.id]; if(l){
        light.put(x,l[0],z+l[2],l[1]*.8);
        this.roomPool.put(x,.04,z+.1,l[1]);
      }
    }
    light.end();this.roomPool.end();ao.end();
  }

  showHall(list) { // phòng trưng bày: list là [mã món, đã có chưa]; null là về lại căn nhà của mình
    this.hall.clear(); this.hall.visible = !!list; for (const m of this.furn.values()) m.visible = m.userData.shadow.visible = !list; if (!list) return; this.shown = list.length; this.shell(ROOM); this.cursor.visible = false;
    const put = (geo, mat, x, y, z, k = 1, yaw = 0) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.scale.setScalar(k); m.rotation.y = yaw; this.hall.add(m); return m; };
    list.forEach(([id, has], i) => { const [x, z] = HALL[i], geo = this.furnGeo[id] ??= make([GOODS[id]]); if (!geo.boundingSphere) geo.computeBoundingSphere(); const { center: c, radius: r } = geo.boundingSphere, art = ITEMS[id].kind === 'tranh', k = art ? .84 : .36 / r, q = put(geo, has ? this.mat : this.dark, x, art ? 0 : .76, z, k); q.geometry = geo; if (art) return; q.position.y -= c.y * k; if (ITEMS[id].kind === 'bug') q.rotation.y = .6; put(this.stand, this.mat, x, 0, z); });
    const t = this.pet('rua'); t.position.set(GUIDE[0], 0, GUIDE[1]); t.scale.setScalar(1.75); this.hall.add(t); const a = put(this.arrow.geometry, this.mat, NEXT[0], .55, NEXT[1], 1); a.rotation.set(0, 0, Math.PI / 2);
  }
  drawBugs(list, calm) {
    for (const [b, m] of this.bugMesh) if (!list.includes(b)) { this.out.remove(m); this.bugMesh.delete(b); }
    const t = U.uTime.value; for (const b of list) {
      let m = this.bugMesh.get(b); if (!m) { m = new Mesh(this.bugGeo[b.id] ??= make([BUGS[b.id]]), this.mat); m.frustumCulled = false; this.out.add(m); this.bugMesh.set(b, m); }
      if (!(m.visible = this.near(b.x, b.z, .5, b.y + .8))) continue; const f = ITEMS[b.id].fly && !calm ? Math.sin(t * (b.id === 'chuonot' ? 60 : 17) + b.x) : 0; const up = this.g.high(b.x, b.z); m.position.set(b.x, b.y + up + sink(b.z) + f * .02, b.z); m.rotation.set(b.tilt ?? 0, b.yaw, 0); const k = 1.25 * (b.size ?? 1); m.scale.set(k * (.8 + .2 * f), k, k);
      if (b.y < 1.5) this.ao.put(b.x, .016 + up, b.z, .2 * k); if (b.id === 'domdom') this.glow.put(b.x, b.y + .08, b.z, .30 + .12 * Math.sin(t * 3 + b.x * 5));
    }
  }

  paint() { const e = this.build.find((e) => e.b.id === 'home'), k = this.g.d.mau.join(); if (!e || (this.coat ?? '0,0,0') === k) return; this.coat = k; e.m.geometry.dispose(); e.m.geometry = make(house(this.g.d.mau)); } // sơn lại nhà mình
  refreshRoom(held = null) {
    this.shell(this.g.rm());
    for (const [f, m] of this.furn) if (!this.g.d.room.includes(f)) { this.in.remove(m, m.userData.shadow); this.furn.delete(f); }
    for (const f of this.g.d.room) {
      let m = this.furn.get(f);
      if (!m) { const geo = this.furnGeo[f.id] ??= make([GOODS[f.id]]); m = new Mesh(geo, this.mat); const s = new Mesh(geo, this.shade); s.matrixAutoUpdate = false; s.renderOrder = 2; m.userData.shadow = s; s.frustumCulled = m.frustumCulled = false; this.in.add(m, s); this.furn.set(f, m); }
      const [w, d] = size(f); m.userData.w=w;m.userData.d=d; m.visible = (f.p ?? 0) === this.g.at; m.position.set(f.x + (w - 1) / 2, ITEMS[f.id].flat ? 0.012 : f === held ? 0.12 : 0.03, f.y + (d - 1) / 2); m.rotation.y = -f.r * Math.PI / 2; this.cast(m);
    }
    this.cursor.visible = !!held; if (held) { const [w, d] = size(held); this.cursor.scale.set(w, 1, d); this.cursor.position.set(held.x + (w - 1) / 2, 0.05, held.y + (d - 1) / 2); }
  }

  people() {
    const mark={stencilWrite:true,stencilRef:2,stencilFunc:519,stencilZPass:7681}; // đánh dấu chỗ thấy được người
    this.skin=soft(new MeshLambertMaterial({vertexColors:true,...mark}),{skin:true}); this.iris=soft(new MeshLambertMaterial({vertexColors:true,...mark}),{fit:true});
    this.ghost=soft(new MeshBasicMaterial({color:'#FFF6D8',transparent:true,opacity:.5,depthWrite:false,depthFunc:6,stencilWrite:true,stencilRef:2,stencilFunc:517,stencilZPass:7681})); // khuất sau cây, sau nhà thì hiện bóng mờ
    this.pl = new Group(); this.dress(this.g.d.look); const pl = this.pl; this.crew = new Map();
    this.out.add(pl); this.folk={};
    this.hire = (id) => { const { body, feet } = FOLKS[id] ?? GUESTS[id], pivot=id==='co'?.255:.138;
      const actor=this.folk[id]=this.face(body); actor.raw=body.filter(p=>!p.eye); this.suit(id);
      actor.feet=feet.map(parts=>{
        const foot=this.mesh(parts,actor,{mat:this.skin,shadow:false});
        foot.geometry.translate(0,-pivot,0);foot.position.y=pivot;
        return foot;
      }); return actor;
    };
    for (const v of this.g.folks) this.hire(v.id);
    this.tools = Object.fromEntries(Object.entries(TOOLS).map(([k, p]) => { const m = this.mesh(p, this.pl, { mat: this.skin, shadow: false }); m.visible = false; m.userData.keep = true; m.renderOrder = 1; return [k, m]; })); this.held = {}; this.pop = 0; this.pets = new Map(); this.petGeo = {};
  }
  setPlace(place) { this.place = place; U.uRoom.value=place==="in"?wide(this.size):0; const s = place === 'in' ? this.in : this.out; s.add(this.pl, this.cam); this.sky.visible = place !== 'in';  this.jump = true; }
  hold(id) { // giơ con cá hay món đồ vừa kiếm được lên đầu
    if (this.heldMesh) { this.heldMesh.visible = false; this.heldMesh = null; } if (!id) return;
    const m = this.held[id] ??= this.mesh([this.model(id)], this.out, { shadow: false }); (this.place === 'in' ? this.in : this.out).add(m); m.visible = true; this.heldMesh = m; this.pop = 0;
  }
  face(parts) { // thân liền, mắt tách riêng để chớp
    const all=parts.flat(Infinity), m=this.mesh(all.filter(p=>!p.eye),this.out,{mat:this.skin,shadow:false});
    const eyes=new Mesh(make(all.filter(p=>p.eye)),this.iris); eyes.renderOrder=m.renderOrder=1;
    eyes.geometry.computeBoundingSphere(); const y=eyes.geometry.boundingSphere.center.y;
    eyes.geometry.translate(0,-y,0); eyes.position.y=y;
    m.add(eyes);m.eyes=eyes; return m;
  }
  suit(id) { // dân đảo mặc đồ được tặng
    const a = this.folk[id]; if (!a) return; const mac = this.g.mac(id), key = JSON.stringify(mac); if (key === (a.worn ?? '{}')) return; a.worn = key;
    a.geometry.dispose(); a.geometry = make([a.raw.filter((p) => !(mac.ao && p.vest || mac.mu && p.mu)), outfit(id, mac)]);
  }
  leave(id) { const m = this.crew.get(id); if (!m) return; m.removeFromParent(); m.traverse((o) => o.geometry?.dispose()); this.crew.delete(id); }
  dress(look, pl = this.pl) { // thay đồ cho một người
    const key = JSON.stringify(look); if (key === pl.worn) return; pl.worn = key;
    for (const o of [...pl.children]) { if (o.userData.keep) continue; pl.remove(o); o.traverse((m) => m.geometry?.dispose()); }
    const p = dress(look), limb = (parts, s) => Object.assign(this.mesh(parts.flat(Infinity), pl, { mat: this.skin, shadow: false }), { s });
    pl.body = this.face(p.body); pl.add(pl.body); pl.legs = [1, -1].map((s) => limb(p.leg, s)); pl.arms = [1, -1].map((s) => limb(p.arm, s)); pl.rod = limb(p.rod, 1); pl.rod.visible = false;
    for (const m of [pl.body, ...pl.legs, ...pl.arms]) { m.renderOrder = 1; const o = new Mesh(m.geometry, this.ghost); o.renderOrder = 5; o.frustumCulled = false; m.add(o); }
  }
  pet(id) { // các con cùng loài dùng chung khối hình
    const c = CRITTERS[id], q = this.petGeo[id] ??= (() => { const all = c.body, e = make(all.filter((p) => p.eye)); e.translate(0, -c.y, 0); const leg = make(c.leg), mirror = leg.clone(), a = mirror.attributes, i = mirror.index.array; for (const k of ['position', 'normal']) for (let j = 0; j < a[k].array.length; j += 3) a[k].array[j] *= -1; for (let j = 0; j < i.length; j += 3) [i[j], i[j + 1]] = [i[j + 1], i[j]]; return { body: make(all.filter((p) => !p.eye)), eyes: e, legs: [leg, mirror], tail: c.duoi && make(c.tail) }; })();
    const m = new Group(), put = (geo, mat, to) => { const o = new Mesh(geo, mat); o.frustumCulled = false; o.receiveShadow = true; to.add(o); return o; };
    m.pet = id; m.body = put(q.body, this.skin, m); m.eyes = put(q.eyes, this.iris, m.body); m.eyes.position.y = c.y; m.body.renderOrder = m.eyes.renderOrder = 1;
    m.legs = c.legs.map(([x, y, z]) => { const o = put(q.legs[+(x < 0)], this.skin, m); o.position.set(x, y, z); return Object.assign(o, { y, back: z < -.1 }); }); if (q.tail) { m.tail = put(q.tail, this.skin, m.body); m.tail.position.set(...c.duoi); } return m;
  }
  drawPets(list, inside, calm) {
    for (const [k, m] of this.pets) if (!list.some((p) => p.key === k && p.id === m.pet)) { m.removeFromParent(); this.pets.delete(k); }
    const sc = inside ? this.in : this.out, t = U.uTime.value;
    for (const p of list) {
      let m = this.pets.get(p.key); if (!m) this.pets.set(p.key, m = this.pet(p.id)); if (m.parent !== sc) sc.add(m);
      if (!(m.visible = inside || this.near(p.x, p.z, .4, .7))) continue; if (inside) this.roomAO.put(p.x, .013, p.z, .34, p.yaw, 1, 0, .40); else this.lean(p.x, p.z, .55, p.y);
      const two = m.legs.length === 2, slow = p.id === 'rua', amp = p.sleep ? 0 : clamp(p.speed / 2, 0, 1), sw = Math.sin((p.step ?? 0) * (slow ? 5 : two ? 13 : 11)) * amp, bob = calm ? 0 : slow ? 0 : Math.abs(sw), low = p.sleep ? m.legs[0].y - .035 : 0, breath = calm ? 0 : Math.sin(t * (p.sleep ? 1.5 : 2.4) + p.x) * (p.sleep ? .022 : .010), jump = p.hop > 0 && !calm ? Math.sin((1 - p.hop) * Math.PI) * .24 : 0;
      m.position.set(p.x, (inside ? 0 : sink(p.z)) + (p.y ?? 0) + jump, p.z); m.rotation.y = p.yaw; m.body.position.y = bob * (two ? .018 : .045) - low;
      m.body.rotation.set(two || slow || calm ? 0 : sw * .07, slow ? sw * .10 : 0, two && !calm ? sw * .16 : 0); m.body.scale.set(1 - breath * .5, 1 + breath, 1 - breath * .5);
      m.legs.forEach((l, i) => { const side = i % 2 ? -1 : 1; l.position.y = l.y - (p.sleep && !slow ? l.y * .45 : 0); l.scale.y = p.sleep && !slow ? .55 : 1; slow ? l.rotation.set(0, sw * .5 * (l.back ? -1 : 1), 0) : l.rotation.set(jump ? .5 : two ? -side * sw * .7 : (l.back ? -1 : 1) * sw * .75, 0, 0); });
      if (m.tail) m.tail.rotation.set(0, 0, calm || p.sleep ? 0 : p.id === 'cho' ? Math.sin(t * (p.hop > 0 ? 24 : 11)) * .45 : Math.sin(t * 2.2 + p.z) * .22);
      const e = p.sleep ? .078 : blink(t + p.key.length * .7 + CRITTERS[p.id].y * 9); m.eyes.scale.y = e; m.eyes.position.z = (1 - e) * .011;
    }
  }
  drawFolk(s) { // dân đảo và khách, ngoài trời lẫn trong nhà
    const g = this.g; for (const id in this.folk) this.folk[id].visible = false;
    for (const v of s.folk) { const m = this.folk[v.id] ?? this.hire(v.id), home = this.place === 'in', on = !v.home && (home || this.near(v.x, v.z, .8, 2)) && !(this.close > .4 && Math.hypot(v.x - s.pl.x, v.z - s.pl.z) < 2.4); m.visible = on;  if (!on) continue; const sc = home ? this.in : this.out; if (m.parent !== sc) sc.add(m); const up = home ? 0 : g.high(v.x, v.z); if (home) this.roomAO.put(v.x, .013, v.z, .5, v.yaw, 1, 0, .40); else this.lean(v.x, v.z, .95, up); const b = !s.calm && v.speed > 0.05 ? Math.sin(v.step * 9) : 0; m.position.set(v.x, up + (home ? 0 : sink(v.z)) + Math.abs(b) * 0.06 + (v.hop > 0 && !s.calm ? Math.sin((1 - v.hop) * Math.PI) * 0.28 : 0), v.z); m.rotation.set(0, v.yaw, b * 0.07); const phase=U.uTime.value, squash=s.calm?0:Math.sin(phase*2+v.x)*.016+(v.talk?Math.sin(phase*17)*.031:0)+Math.abs(b)*.037;
      const k = v.speed > .05 ? '' : v.act ?? '', sit = k && 'dna'.includes(k), w = s.calm || v.talk ? 0 : 1, prop = PROPS[k] ? k : k === 'a' ? g.isle.native : s.wet && !home && v.id !== 'ech' ? 'la' : ''; m.rotation.order = 'YXZ'; // đang làm gì thì ra dáng đó
      if (sit) { m.position.y -= .10; m.rotation.x = k === 'n' ? -.16 : 0; } else if (k === 't') { m.position.y += Math.abs(Math.sin(phase * 4)) * .15 * w; m.rotation.z = Math.sin(phase * 4) * .17 * w; } else if (k === 'h') m.rotation.z = Math.sin(phase * 3) * .11 * w; else if (k === 's' || k === 'v') m.rotation.x = (k === 'v' ? .12 : .30 * Math.max(0, Math.sin(phase * 1.4 + v.x))) * w;
      if (m.prop !== prop) { if (m.prop) m.props[m.prop].visible = false; if (prop) { const q = (m.props ??= {})[prop] ??= this.mesh([PROPS[prop] ?? this.model(prop)], m, { mat: this.skin, shadow: false }); q.visible = true; if (!PROPS[prop]) { q.scale.setScalar(.55); q.position.set(0, .33, .24); } } m.prop = prop; }
      m.feet[0].rotation.x=sit?-1.35:b*.66;m.feet[1].rotation.x=sit?-1.35:-b*.66;
      shut(m.eyes,k==='n'&&!v.talk?.08:blink(phase+(v.id==='meo'?1.6:v.id==='co'?2.2:.9)));
      m.scale.set(1.22-squash*.5,1.22+squash,1.22-squash*.5); }
  }
  model(id) { if (id.startsWith('pet:')) { const c = CRITTERS[id.slice(4)]; const leg = c.leg, at = (d) => (p) => ({ ...p, p: p.p.map((v, i) => v + d[i % 3]) }); return [c.body, c.duoi ? c.tail.map(at(c.duoi)) : [], c.legs.map(([x, y, z]) => leg.map((p) => ({ ...p, p: p.p.map((v, i) => (i % 3 ? v : v * Math.sign(x)) + [x, y, z][i % 3]), n: p.n.map((v, i) => (i % 3 ? v : v * Math.sign(x))), i: x < 0 ? p.i.map((_, j) => p.i[j - j % 3 + [1, 0, 2][j % 3]]) : p.i })))]; } if (ITEMS[id].kind === 'wear') return piece(id); return GOODS[id]; }

  warm() { // còn ở màn tên game: cho card đồ hoạ nhận sẵn mọi khối và mọi kiểu tô, để vào chơi không phải dừng lại nạp
    const L = this.todo ??= [...Object.keys(BUGS), ...new Set(this.g.d.san.filter((f) => !f.v).map((f) => f.id))], k = L.pop(); if (k) { if (BUGS[k]) this.bugGeo[k] ??= make([BUGS[k]]); else this.yard[k] ??= this.batch([GOODS[k]], 200); return; } if (this.ready) return; this.ready = true; const back = [], room = U.uRoom.value;
    for (const s of [this.in, this.out]) { s.add(this.pl); s.traverse((o) => { back.push([o, o.visible, o.count]); o.visible = true; if (o.isInstancedMesh && !o.count) o.count = 1; }); this.r.render(s, this.cam); }
    for (const [o, v, n] of back) { o.visible = v; if (n !== undefined) o.count = n; } U.uRoom.value = room; this.setPlace(this.place);
  }
  ease(level) { const sh = this.out.sun.shadow; this.dpr = Math.min(window.devicePixelRatio || 1, [2, 1.6, 1.25, 1.3][level]); this.noShade = level === 2; sh.intensity = (this.noShade ? 0 : 1) * (1 - .72 * this.gloom); this.resize(); } // máy đuối thì nhẹ đi; tắt bóng bằng intensity vì bỏ castShadow là phải dịch lại mọi shader, khựng cả giây
  resize() {
    const c = this.r.domElement, w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight; this.w = w; // đo khung thật: lúc xoay máy, iPhone báo innerHeight cũ làm hình bị kéo bè
    this.h = h; this.cam.aspect = U.uAspect.value = w / h;
    const p = Math.min(this.dpr, Math.sqrt(2.6e6 / (w * h))), key = [w, h, p].join(); if (this.sized === key) return; this.sized = key; // cỡ y như cũ thì thôi, cấp lại khung là khựng một cái
    this.r.setPixelRatio(p); this.r.setSize(w, h, false);
  }
  fall() { this.meteor = { t: 0, x: -.2 + Math.random() * 1.5 }; }
  season(k) { U.uLeaf.value.set(...LEAF[k]); }
  burst(x, y, z, n, { up = 2, size = 0.10, life = 0.5, spread = 1 } = {}) { if (this.place === 'out') y += this.g.high(x, z); for (let i = 0; i < n; i++) { const a = Math.PI * 2 * (i + Math.random()) / n, s = (0.5 + Math.random()) * spread; this.bits.push({ x, y, z, vx: Math.cos(a) * s, vz: Math.sin(a) * s, vy: up * (0.6 + Math.random() * 0.6), life, max: life, size: size * (0.7 + Math.random() * 0.7) }); } }
  shake(p) { this.shaken.set(p, 0.7); }

  // Chiếu điểm trong cảnh ra toạ độ màn hình (px), có tính độ cong mặt đất
  screen(x, y, z) { if (this.place === 'out' && this.g.hills) y += this.g.high(x, z); const b = this.place === 'in' ? 0 : U.uBend.value.y, q = z - U.uBend.value.x, v = V3.set(x, y - b * q * q, z).project(this.cam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }
  topOf(id) { const geo = this.furnGeo[id] ??= make([GOODS[id]]); if (!geo.boundingBox) geo.computeBoundingBox(); return geo.boundingBox.max.y; } // món đồ cao tới đâu
  ground(sx, sy) { // ngược lại: điểm chạm trên màn rơi vào đâu trên mặt đất, có đồi thì dò dần tới đúng độ cao
    let p = this.hit(sx, sy, 0); if (this.place === 'out' && this.g.hills) for (let i = 0; i < 5 && p; i++) p = this.hit(sx, sy, this.g.high(p[0], p[1])); return p;
  }
  hit(sx, sy, lift) {
    const o = V4.copy(this.cam.position); o.y -= lift; const d = V3.set(sx / this.w * 2 - 1, 1 - sy / this.h * 2, 0.5).unproject(this.cam).sub(this.cam.position).normalize(), k = this.place === 'in' ? 0 : U.uBend.value.y; if (d.y > -0.02 && !k) return null;
    // Intersect the camera ray with y = -k (z - focusZ)^2, taking the near root.
    const dz=o.z-U.uBend.value.x, a=k*d.z*d.z, b=d.y+2*k*dz*d.z, c=o.y+k*dz*dz;
    const disc=b*b-4*a*c;
    if(disc<0||b>=0)return null;
    const t=2*c/(Math.sqrt(disc)-b);
    return t<=80?[o.x+d.x*t,o.z+d.z*t]:null;
  }

  sunlight() { // ngắm đèn nắng cho vừa khít cả đảo
    const sun=this.out.sun, sh=sun.shadow, S=V5.set(-10,14-8*U.uGold.value,6).normalize(), q=Math.hypot(S.x,S.z), R=[S.z/q,0,-S.x/q], T=[-S.x*S.y/q,q,-S.z*S.y/q], A=[S.x,S.y,S.z], lo=[1e9,1e9,1e9], hi=[-1e9,-1e9,-1e9], {tile}=this.g.isle;
    for(let i=0;i<tile.length;i++)if(tile[i]>0)for(const y of [0,4])[R,T,A].forEach((w,k)=>{const v=(i%N)*w[0]+y*w[1]+((i/N)|0)*w[2];lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v);});
    const m=[0,1].map((k)=>(lo[k]+hi[k])/2), w=(hi[0]-lo[0])/2+2.5, h=(hi[1]-lo[1])/2+2.5;
    sun.target.position.set(m[0]*R[0]+m[1]*T[0],m[1]*T[1],m[0]*R[2]+m[1]*T[2]);sun.position.copy(sun.target.position).addScaledVector(S,hi[2]+4);
    Object.assign(sh.camera,{left:-w,right:w,top:h,bottom:-h,near:.5,far:hi[2]-lo[2]+8});sh.camera.updateProjectionMatrix();sh.needsUpdate=true;
  }
  light(hour) {
    let i = 0; while (SKY[i + 1][0] < hour) i++; const a = SKY[i], b = SKY[i + 1], k = (hour - a[0]) / (b[0] - a[0]), c = (n) => CA.set(a[n]).lerp(CB.set(b[n]), k), night = lerp(a[8], b[8], k);
    const gray = this.gloom; U.uGloom.value = gray; const top = c(1).clone().lerp(CB.set('#8299AB').lerp(CD.set('#141A33'), night), gray * .85), low = c(2).clone().lerp(CB.set('#B9C8CF').lerp(CD.set('#262F52'), night), gray * .85), s = this.sky.geometry.attributes.color; for (let j = 0; j < 4; j++) (j < 2 ? top : low).toArray(s.array, j * 3); s.needsUpdate = true; this.r.setClearColor(this.place === 'in' ? '#2A2233' : low, 1);
    for (const st of [this.out, this.in]) { const q = st === this.in ? 0.45 : 1; st.sun.color.copy(c(3)).lerp(CB.set('#FFE2B0'), 1 - q); st.sun.intensity = lerp(1.9, lerp(a[4], b[4], k), q); st.hemi.color.copy(c(5)).lerp(CB.set('#FFF1DA'), 1 - q); st.hemi.groundColor.copy(c(6)).lerp(CB.set('#B79C80'), 1 - q); st.hemi.intensity = lerp(1.8, lerp(a[7], b[7], k), q); }
    U.uNight.value = night; U.uGold.value=Math.max(0,1-Math.abs(hour-17.6)/1.45)*(1-.8*gray); U.uMist.value.copy(low).lerp(CB.set('#FFBF99'),U.uGold.value*.74);
    this.out.sun.color.lerp(CB.set('#FFCB97'),U.uGold.value*.76);
    this.out.hemi.color.lerp(CB.set('#FFD6EC'),U.uGold.value*.48);
    this.out.hemi.color.lerp(CB.set('#bcd7ff'),.32*(1-night)); this.out.hemi.groundColor.lerp(CB.set('#efaca0'),.36*(1-night));
    this.out.sun.intensity*=.75*(1-.62*gray); this.out.hemi.intensity*=(1.32+night*.14)*(1-.10*gray); this.out.sun.shadow.intensity=(this.noShade?0:1)*(1-.72*gray);
    this.out.hemi.groundColor.lerp(CB.set('#ffe6dc'),.46*(1-night)); this.shade.opacity = lerp(0.21, 0.28, night); this.ghost.opacity = lerp(.5, .3, night); this.pane.color.set('#7FC4D8').lerp(CB.set('#FFD98A'), clamp(night * 1.6, 0, 1)); for (const m of this.window) m.color.copy(top).lerp(low, 0.7).lerp(CB.set('#FFFBDB'),(1-night)*.69);
  }

  draw(dt, s) { // s: { pl, folk, fish, mark, hour, calm, held }
    const { pl } = s, inside = this.place === 'in', cam = this.cam; this.t += dt; U.uTime.value = s.calm ? 0 : this.t % 2000;
    const k0 = this.jump ? 1 : ease(dt, 2.5), g0 = this.gloom; this.wet = lerp(this.wet, this.toWet, k0); this.gloom = lerp(this.gloom, this.toGloom, k0); if (Math.abs(this.gloom - this.toGloom) < .01) this.gloom = this.toGloom; if (this.wet < .01 && !this.toWet) this.wet = 0;
    U.uWet.value = this.wet; this.rain.visible = !inside && !s.calm && this.wet > .01; if (this.meteor) { const q = this.meteor; q.t += dt; U.uStar.value.set(q.x, q.t, Math.max(0, 1 - q.t / 1.1)); if (q.t > 1.1) this.meteor = null; }
    if (this.hour !== (this.hour = Math.round(s.hour * 60) / 60) || this.jump || g0 !== this.gloom) this.light(this.hour);
    // máy quay
    const k = this.jump ? 1 : ease(dt, 0.16); this.side = this.jump && !this.toSide ? 0 : lerp(this.side, this.toSide, ease(dt, 0.12)); this.zoom = lerp(this.zoom, this.toZoom, ease(dt, 0.2)); const n = this.close = this.jump ? this.toClose : lerp(this.close, this.toClose, ease(dt, 0.14));
    const aspect = this.w / this.h, free = aspect * (1 - this.side), tan = Math.tan(11 * Math.PI / 180);
    let tall, tx, ty, tz, pitch;
    if (inside) { const q = this.size; tall = Math.max(7.64 + (q.d - 5) * .78, (q.w + 2.3) / free); tx = (q.w - 1) / 2; ty = .49; tz = (q.d - 1) / 2 + 0.1; pitch = 40; } else { tall = Math.max(6.65, 8.5 / free) * this.zoom; tx = pl.x; ty = 1.10 + (this.rise = this.jump ? pl.y ?? 0 : lerp(this.rise ?? 0, pl.y ?? 0, ease(dt, .25))); tz = pl.z - .45; pitch = 34; }
    if (n > .001) { tall = lerp(tall, 2.75, n); tx = lerp(tx, pl.x, n); ty = lerp(ty, .84, n); tz = lerp(tz, pl.z, n); pitch = lerp(pitch, 20, n); } // soi đồ mặc: lại gần, thấp xuống
    // đúng công thức bám theo, nên lỡ một khung hay đổi từ 120Hz xuống 60Hz người cũng không giật lùi
    for (const [a, to] of [['x', tx], ['z', tz]]) { const q = 'to' + a, v = this.jump || !dt ? 0 : (to - (this.focus[q] ?? to)) / dt * .16; this.focus[a] = this.jump ? to : to - v + (this.focus[a] - (this.focus[q] ?? to) + v) * (1 - k); this.focus[q] = to; } this.tall = this.jump ? tall : lerp(this.tall, tall, ease(dt, 0.2)); const dist = this.tall / 2 / tan, a = pitch * Math.PI / 180; this.jump = false;
    cam.position.set(this.focus.x, ty + Math.sin(a) * dist, this.focus.z + Math.cos(a) * dist); cam.lookAt(this.focus.x, ty, this.focus.z);
    cam.setViewOffset(this.w, this.h, this.side * this.w / 2, (this.lift = this.jump ? this.toLift : lerp(this.lift, this.toLift, ease(dt, 0.12))) * this.h, this.w, this.h); cam.updateMatrixWorld(); U.uFit.value = n; U.uBend.value.z=this.focus.x; U.uBend.value.x = this.focus.z; U.uBend.value.y = inside ? 0 : 0.0148;
    farZ=this.focus.z-FAR; const e0=this.eye,e1={fx:this.focus.x,fz:this.focus.z,y:cam.position.y,z:cam.position.z,s:Math.sin(a),c:Math.cos(a),t:tan,a:aspect,mx:this.side,my:this.lift*2};
    if(!e0||Math.abs(e0.fx-e1.fx)>SLACK||Math.abs(e0.fz-e1.fz)>SLACK||Math.abs(e0.y-e1.y)>.3||Math.abs(e0.z-e0.fz-e1.z+e1.fz)>.3||Math.abs(e0.mx-e1.mx)>.02||Math.abs(e0.my-e1.my)>.02||e0.a!==aspect)this.eye=e1;

    if(!inside){
      const z=cam.position.z-this.focus.z;
      const tangent=z-Math.sqrt(z*z+(cam.position.y+.2)/U.uBend.value.y);
      U.uHorizon.value=V3.set(this.focus.x,-.2-U.uBend.value.y*tangent*tangent,this.focus.z+tangent).project(cam).y;
    }
    const hold=this.holding, sig=this.g.d.plants.length*7+U.uGold.value+(this.g.rev??0)*99+(this.trees??0)*1e4+(hold?hold.x+hold.y*50+hold.r*.1:0)*1e7;
    this.baking=!inside&&this.out.sun.shadow.intensity>0&&this.cast0!==sig; if(this.baking){this.cast0=sig;this.sunlight();}
    if (this.flag) this.flag.visible = !!s.mail; this.ghost.visible = !pl.swim; this.drawPerson(this.pl, pl, dt, s.fish, !!this.heldMesh, s.calm);
    for (const p of s.crew ?? []) { // bạn cùng chơi
      let m = this.crew.get(p.id); if (!m) this.crew.set(p.id, m = new Group()); this.dress(p.look, m); const sc = inside ? this.in : this.out; if (m.parent !== sc) sc.add(m);
      m.visible = p.in === (inside ? 1 + this.g.at : 0) && (inside || this.near(p.x, p.z, .8, 2)); if (m.visible) this.drawPerson(m, p, dt, p.fishing ? STILL : null, false, s.calm);
    }
    if (this.heldMesh) { this.pop = s.calm?1:Math.min(1, this.pop + dt * 4); const e = 1 + 0.35 * Math.sin(this.pop * Math.PI), id = ITEMS[s.held], live = ['fish', 'bug', 'lan'].includes(id?.kind), geo = this.heldMesh.geometry; if (live && !geo.boundingBox) geo.computeBoundingBox(); const bb = geo.boundingBox, q = live ? clamp(1.05 / Math.max(bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z), 1, 2.4) : id?.kind === 'furn' ? 0.55 : 1.3; this.heldMesh.position.set(pl.x, (live ? (id.kind === 'fish' ? 2.0 : 2.12) - bb.min.y * q : 2.07) + (pl.y ?? 0), pl.z + 0.06); this.heldMesh.scale.setScalar(this.pop * e * q); this.heldMesh.rotation.set(live && id.kind !== 'fish' ? .3 : 0, Math.sin(U.uTime.value * 1.6) * 0.35 - (id?.kind === 'fish' ? .25 : 0), 0); }
    this.drawPets(s.pets ?? [], inside, s.calm); this.drawFolk(s);
    if (!inside) this.drawIsland(dt, s, aspect); else this.roomLight(pl);
    this.r.render(inside ? this.in : this.out, cam);
  }

  drawPerson(g, p, dt, f, up, calm) {
    const w = p.speed; p.step = (p.step ?? 0) + dt * (2.5 + w * 1.04) * (w > 0.1 ? 1 : 0); const sw = w > 0.1 ? Math.sin(p.step * 2) : 0, amp = clamp(w / 3.4, 0, 1), hop = calm?0:sw*sw*.044*amp;
    const phase=U.uTime.value;
    shut(g.body.eyes,blink(phase));
    g.scale.setScalar(1.22);
    g.position.set(p.x, p.y ?? 0, p.z); g.rotation.y = p.yaw;
    g.body.position.x=sw*.028*amp*(calm?0:1); g.body.position.y = hop + (w < 0.1 ? Math.sin(phase * 2.2) * 0.006 : 0); g.body.rotation.set(0.10 * amp, 0, sw * .069 * amp * (calm?0:1)); g.body.scale.y = 1 + hop*.52 + (w < 0.1 ? Math.sin(phase * 2.2) * 0.008 : 0);
    for (const l of g.legs) { l.position.set(l.s * 0.10, 0.26 + hop, 0); l.rotation.x = -l.s * sw * 0.85 * amp; }
    const cast = f && !up;
    for (const l of g.arms) { l.position.set(l.s * 0.185, 0.52 + hop, 0.01); l.rotation.set(up ? -2.75 : cast ? -1.15 + (f.pull ?? 0) * -0.7 : p.reach > 0 ? -1.5 + Math.sin(phase * 38) * 0.18 : l.s * sw * 0.75 * amp, 0, up ? l.s * -0.12 : cast ? -l.s * 0.35 : l.s * 0.34); }
    p.reach = Math.max(0, (p.reach ?? 0) - dt);
    g.rod.visible = !!cast; if (cast) { g.rod.position.set(0.02, 0.52, 0.26); g.rod.rotation.x = f.state === 'cast' ? lerp(-0.5, 0.95, clamp(f.t / 0.28, 0, 1)) : 0.95 - (f.pull ?? 0) * 0.55 - (f.dip > 0.5 ? -0.12 : 0); }
    if (p.emote && !up && !cast) act(g, p, dt, calm);
    if (g === this.pl) this.useTool(g, p, dt);
  }

  useTool(g, p, dt) { // vung vợt, cuốc đất, gõ đá: đưa lên rồi bổ xuống
    const q = p.tool; for (const k in this.tools) this.tools[k].visible = q?.id === k; if (!q) return; q.t += dt; const m = this.tools[q.id], k = clamp(q.t / .34, 0, 1), e = k < .35 ? -.55 * (k / .35) : lerp(-.55, 1, ((k - .35) / .65) ** 2), a = lerp(-2.0, -.75, (e + .55) / 1.55);
    for (const l of g.arms) l.rotation.set(a, 0, -l.s * .32); m.position.set(.2, .50 + .26 * Math.cos(a + Math.PI), .10 + .26 * Math.sin(-a)); m.rotation.set(lerp(-.5, q.id === 'vot' ? 1.55 : 2.15, (e + .55) / 1.55), 0, 0); g.body.rotation.x += .16 * Math.max(0, e); if (q.t > .52) p.tool = null;
  }
  drawIsland(dt, s, aspect) {

    const {x:fx,z:fz}=this.focus, g=this.g, px=s.pl.x,pz=s.pl.z;
    const near=this.near, ao=this.contact;
    this.lean(px,pz,1,s.pl.y??0);

    const D=this.deco,t=U.uTime.value,night=U.uNight.value;

    this.glowMaterial.opacity=this.pool.mesh.material.opacity=Math.min(1,night*1.9);
    for(const b of this.build){
      if(!near(b.x,b.z,3,4.5))continue;
      if(b.b.w===4){
        for(let j=0;j<4;j++){
          const f=(t*.43+j*.25)%1;
          this.smoke.put(b.x-1.33+f*.48,3.43+f*1.25,b.z-.52,.35*Math.sin(f*Math.PI)+.02);
        }
        if(night>.01) for(let j=-1;j<=1;j+=2){
          this.glow.put(b.x+j*.54,1.24,b.z+1.88,.81);
          this.glow.put(b.x+j*1.11,.89,b.z+1.48,.74);
        }
      }else if(night>.01)this.glow.put(b.x-.46,.72,b.z+1.23,.85);
    }
    if(night>.1){
      for(let j=0;j<69;j++){
        const a=j*3+t;
        const x=25+Math.sin(j*8.82)*13+.53*Math.sin(a),z=25+Math.sin(j*4.87)*13+.46*Math.cos(a);
        if(near(x,z))this.glow.put(x,.58+.41*Math.sin(a*.75),z,.14+.116*Math.sin(a*2.45));
      }
    }
    if (this.rev !== g.rev) this.relief(); this.drawYard(night, t);
    for(let i=0;i<this.trim.length;i++){ // vòng chạy mỗi khung: đọc thẳng theo số, vì bóc mảng [a, b] đẻ ra rác, máy dọn rác là khựng
      const item=this.trim[i],{key,x,y,z,k,yaw}=item,r=SIZE[key][0],h=SIZE[key][1];
      if(!item.off&&near(x,z,r*k,h*k))D[key].put(x,y,z,k,yaw);
    }
    const pier=this.dock;
    if(!g.broken&&near(pier.x+2,pier.y1-1,2.5,1.6)){
      this.ao.put(pier.x+2.19,-.174,pier.y1-1,2.04,-.35,1,0,.78);
      D.boat.put(pier.x+2.19,-.143+Math.sin(t*1.67)*.035,pier.y1-1,1.45,-.35,1.45,Math.sin(t*1.27)*.045);
      if(night>.01)this.glow.put(pier.x+3.18,.79,pier.y1-.77,.98);
    }
    for(let j=0;j<19;j++){
      const a=t*.49+j*8.36, x=25+Math.sin(a*.31+j)*14,z=25+Math.cos(a*.49+j)*14;
      if(night<.5&&near(x,z))D.petal.put(x,1.33+Math.sin(a)*1.29,z,.86,a);
      if(j<2 && !s.fish){
        const q=a*.6,r=1+j*.23;
        if(near(20,30,4))D.fish.put(19.6+r*Math.sin(q),-.182,30+.73*r*Math.cos(q),.9,q);
        if(near(pier.x,pier.y1,5))D.fish.put(pier.x-1+3*Math.sin(q),-.162,pier.y1-1.3+j*.57,1.16,.2*Math.sin(a));
      }
      if(night<.65&&j<3)D.gull.put(fx+((t*1.15+j*14)%32)-16,2.55+Math.sin(a)*.36,fz-9-j,.78,.26,1.4+.65*Math.sin(6*a));
    }
    for(let j=0;j<this.trim.length;j+=9){
      const {x,z,key}=this.trim[j], a=t+j;
      if(night<.6&&key==='fern'&&near(x,z))D.moth.put(x+.53*Math.sin(a),.51+.23*Math.cos(a*2),z+.5*Math.cos(a),1,a,1.2+.85*Math.sin(17*a));
    }


    let markerHeight=0, trees=0;
    for(let i=0,L=g.d.plants;i<L.length;i++){ const p=L[i]; // mỗi loại chỉ một mẫu, xa gần như nhau, nên không bao giờ thấy cây đổi hình
      const st=g.stage(p), tree=isTree(p), up=g.hills?g.high(p.x,p.y):0;
      if(!tree||st<2){
        if(!near(p.x,p.y,.8,1))continue;
        ao(p.x,p.y,.36,.36,up);
        if(!st)D.shoot.put(p.x,up,p.y,tree?1.7:1); else if(tree)D.grove.put(p.x,up,p.y,.36); else this.flower[p.id].put(p.x,up,p.y,1.16,(p.x*7+p.y)%6);
        continue;
      }
      const grow=.99+((p.x*13+p.y*7)%7)*.042;
      trees++; if(this.baking)this.treeShadow.put(p.x,1.59*grow+up,p.y,2.1*grow,0,1.65*grow); 
      if(!near(p.x,p.y,1.6,3.4))continue;
      ao(p.x,p.y,.77,.77,up);
      const q=this.shaken.get(p)??0, tilt=q&&!s.calm?Math.sin(q*34)*.10*q:0;
      if(s.mark && p.x===s.mark[0] && p.y===s.mark[1])markerHeight=2.72*grow+up;
      this.tree.put(p.x,up,p.y,grow,Math.sin(p.x*3+p.y*5)*.43,grow,tilt);
      if(st===3)for(let j=0;j<FRUIT.length;j++){const f=FRUIT[j],h=f[1];this.fruit[p.id].put(p.x+(f[0]+tilt*h)*grow,h*grow+up,p.y+f[2]*grow,1.52*grow);}
    }
    this.trees=trees;
    for (const [p, q] of this.shaken) q - dt > 0 ? this.shaken.set(p, q - dt) : this.shaken.delete(p);
    for(let i=0,L=g.isle.palms;i<L.length;i++){ const x=L[i][0],z=L[i][1];
      if(this.baking)this.treeShadow.put(x+.16,2.25,z,2.35,0,1.13);
      if(!near(x,z,2.6,3))continue;
      ao(x,z,.55);
      this.nat.palm.put(x,0,z,1.15,(x*5+z)%6);
    }
    for(let i=0,L=g.isle.rocks;i<L.length;i++){ const x=L[i][0],z=L[i][1]; if(!near(x,z,1.1,1))continue;
      ao(x,z,.88);
      this.nat.rock.put(x,0,z,1,(x+z*3)%6);
    }
    for (let i = 0, L = this.tufts; i < L.length; i++) { const q = L[i]; if (near(q[0], q[1], .2, .25)) this.nat.tuft.put(q[0], q[4], q[1], q[3], q[2]); }
    for (const h of g.marks) if (near(h.x, h.y)) { (h.gold ? this.gold : this.mark).put(h.x, g.high(h.x, h.y), h.y, 1); if (h.gold && night > .01) this.glow.put(h.x, .2, h.y, .7); }
    this.drawBugs(s.bugs, s.calm); for (const [m, q] of [[this.kite, s.kite], [this.box, s.box]]) if (m.visible = !!q && near(q.x, q.z, 1, 4)) { m.position.set(q.x, q.y + sink(q.z), q.z); m.rotation.set(0, 0, m === this.kite ? Math.sin(t * 1.3) * .12 : 0); ao(q.x, q.z, m === this.box ? .5 : .3); } if (s.kite) { this.box.visible = this.box.visible || near(s.kite.x, s.kite.z, 1, 4); if (!s.box) this.box.position.set(s.kite.x, s.kite.y - .42 + sink(s.kite.z), s.kite.z); }
    { const c = g.bottle; if (this.chai.visible = !!c && near(c.x, c.y)) { this.chai.position.set(c.x, .03 * Math.sin(t * 1.6) + sink(c.y), c.y); this.chai.rotation.y = .12 * Math.sin(t * .9); this.chai.scale.setScalar(1.5); ao(c.x, c.y, .4); } }
    for (const h of g.shells) if (near(h.x, h.y)) this.nat[h.id].put(h.x, 0, h.y, 1.25, h.n);
    const cut = g.broken ? this.dock.y0 + 1 : 99; for (let y = this.dock.y0 - 1; y <= this.dock.y1; y++) if (near(this.dock.x, y)) { if (y > cut + 1) { if (y % 2) this.post.put(this.dock.x + .66, -.12, y, .8 + y % 3 * .1); continue; } this.plank.put(this.dock.x + (y > cut ? .16 : 0), y > cut ? -.05 : 0.02, y, 1, y > cut ? .3 : 0); if ((y - this.dock.y1) % 3 === 0) for (const q of [-0.66, 0.66]) this.post.put(this.dock.x + q, 0, y + 0.3); }
    for(const {b,m,w,x,z} of this.build){
      m.visible=w.visible=near(x,z,b.w/2+1.4,3.7);
      if(!m.visible)continue;
      m.position.y=w.position.y=sink(z); if(b.id==='home')m.scale.y=w.scale.y=1+.045*Math.min(g.d.nha,4)+.03*Math.max(0,g.d.nha-4); else if(b.id==='shop')m.scale.y=w.scale.y=1+.06*g.tiem; // nhà, tiệm lên bậc thì cao thêm
      ao(x,z,b.w*.81,b.h*.85);
    }
    for (const p of s.crew ?? []) if (!p.in && near(p.x, p.z)) this.lean(p.x, p.z, 1, p.y);

    const f = s.fish; this.bob.visible = this.line.visible = !!f && f.state !== 'show';
    if (this.bob.visible) {
      this.pl.rod.updateWorldMatrix(true, false); const tip = V4.set(0, 1.45, 0).applyMatrix4(this.pl.rod.matrixWorld), u = f.state === 'cast' ? clamp((f.t - 0.12) / 0.45, 0, 1) : 1, b = V5.set(lerp(tip.x, f.x, u), lerp(tip.y, -0.10, u) + Math.sin(u * Math.PI) * 0.9 * (f.state === 'cast' ? 1 : 0) + (u === 1 ? Math.sin(t * 2.6) * 0.025 - (f.dip ?? 0) * 0.17 : 0), lerp(tip.z, f.z, u));
      this.bob.position.copy(b); b.y += 0.10; const dir = V3.copy(b).sub(tip), L = dir.length(); this.line.position.copy(tip); this.line.scale.set(1, L, 1); this.line.quaternion.setFromUnitVectors(UP, dir.normalize());
      if (u === 1) { const w = (t * 0.8) % 1; this.ring.put(f.x, -0.10, f.z, 0.7 + w * 1.5 + (f.dip ?? 0) * 1.4); }
    }
    for (const b of s.subs ?? []) { const w = (t * .7 + b.x) % 1; this.ring.put(b.x, -.10, b.z, .6 + w * 1.3); for (let i = 0; i < 5; i++) { const q = (t * 1.1 + i / 5 + b.z) % 1, a = i * 2.4; this.puff.put(b.x + .16 * Math.cos(a), -.14 + q * .34, b.z + .16 * Math.sin(a), .035 + .025 * (1 - q)); } } // bọt nước: dưới đó có con gì
    if (s.pl.swim) { const w = (t * .8) % 1; this.ring.put(s.pl.x, -.10, s.pl.z, 1.2 + w * 1.2); }
    const m = s.mark; this.arrow.visible = !!m; if (m) this.arrow.position.set(m[0], (markerHeight||m[2]) + Math.abs(Math.sin(t * 3.4)) * 0.16, m[1]);
    if(this.still=s.calm)this.bits.length=0;
    for (const b of this.bits) { b.life -= dt; b.vy -= (b.g ?? 7) * dt; b.x += b.vx * dt; b.y = Math.max(0.02, b.y + b.vy * dt); b.z += b.vz * dt; if (b.life > 0) (b.c === undefined ? this.puff : this.spark[b.c]).put(b.x, b.y, b.z, b.size * Math.min(1, b.life / b.max * 2)); }
    let alive=0;for(const b of this.bits)if(b.life>0)this.bits[alive++]=b;this.bits.length=alive;
    const h = Math.tan(11 * Math.PI / 180) * 100 * 1.05; this.sky.scale.set(h * aspect * 2.2, h, 1); this.sky.position.set(0, -this.lift * 2 * h / 1.05, -100);
    for (const b of this.batches) b.end();
  }

  bake(shot = {}) { // shot: ảnh Blender chụp sẵn của con vật, có thì dùng thay; chỉ dùng lúc làm game: dựng ảnh nhỏ của từng món vào một tấm
    const n = 128, cols = 8, ids = [...Object.keys(ITEMS), ...Object.keys(CRITTERS).map((id) => 'pet:' + id)], rows = Math.ceil(ids.length / cols), q = { i: 0 };
    { q.cv = Object.assign(document.createElement('canvas'), { width: cols * n, height: rows * n }); q.sc = new Scene(); q.cam = new OrthographicCamera(-1, 1, 1, -1, 0.1, 40); const sun = new DirectionalLight('#FFF3D6', 2.2); sun.position.set(-3, 6, 5); q.sc.add(new HemisphereLight('#FFFFFF', '#C9BFA9', 2.0), sun); }
    const r = this.r, px = n / r.getPixelRatio(), old = [U.uRoom, U.uNight, U.uGold].map((u) => u.value), bend = U.uBend.value.y; U.uRoom.value = U.uGold.value = U.uNight.value = U.uBend.value.y = 0; r.setClearColor('#FFFFFF', 0); r.setViewport(0, 0, px, px); r.setScissor(0, 0, px, px); r.setScissorTest(true);
    for (const id of ids) {
      if (shot[id]) { q.cv.getContext('2d').drawImage(shot[id], q.i % cols * n, (q.i / cols | 0) * n, n, n); q.i++; continue; }
      const geo = make([this.model(id)]), m = new Mesh(geo, this.mat); geo.computeBoundingSphere(); const { center: c, radius: R } = geo.boundingSphere, fish = !!FISH[id]; const pet = id.startsWith('pet:'); q.sc.add(m); if (!fish) m.rotation.y = pet ? .3 : 0.45;
      const k = R * (fish ? 0.98 : 1.04), o = c.clone().applyAxisAngle(UP, m.rotation.y); Object.assign(q.cam, { left: -k, right: k, top: k, bottom: -k }); q.cam.updateProjectionMatrix(); q.cam.position.set(o.x, o.y + (fish ? 2 : pet ? 4 : 7), o.z + 10); q.cam.lookAt(o);
      r.render(q.sc, q.cam); q.sc.remove(m); geo.dispose(); q.cv.getContext('2d').drawImage(r.domElement, 0, r.domElement.height - n, n, n, q.i % cols * n, (q.i / cols | 0) * n, n, n); q.i++;
    }
    r.setScissorTest(false); r.setViewport(0, 0, this.w, this.h); [U.uRoom, U.uNight, U.uGold].forEach((u, i) => { u.value = old[i]; }); U.uBend.value.y = bend; this.hour = -1;
    return { ids, url: q.cv.toDataURL('image/webp', .9) };
  }
  iconAt(id) { const i = ICONS.indexOf(id); return `background-size:800% ${ROWS * 100}%;background-position:${i % 8 / 7 * 100}% ${(i / 8 | 0) / Math.max(1, ROWS - 1) * 100}%`; }
}
export const HALL = [0, 1, 2, 3, 4, 5, 6, 7].map((x) => [x, 0]).concat([[0, 2], [1, 2], [6, 2], [7, 2]]), GUIDE = [1, 4], NEXT = [7, 4]; // chỗ đặt hiện vật, chỗ Professor Moss đứng, lối sang phòng kế
const STILL = { state: 'wait', t: 9, pull: 0, dip: 0 };
function act(g, p, dt, calm) { // tư thế biểu cảm, chồng lên dáng đứng
  const e = p.emote; e.q = (e.q ?? 0) + dt; const q = calm ? 1.57 / 7 : e.q, k = Math.min(1, e.q / .18), [r, l] = g.arms, arm = (a, x, z) => { a.rotation.x = lerp(a.rotation.x, x, k); a.rotation.z = lerp(a.rotation.z, a.s * z, k); }, both = (x, z) => { arm(r, x, z); arm(l, x, z); }, b = g.body;
  switch (e.id) {
    case 'vay': arm(l, -.75, 1.55 + .38 * Math.sin(q * 10)); b.rotation.z = .07 * Math.sin(q * 5); break;
    case 'cuoi': both(-.95, -.35); b.rotation.x = -.10 + .05 * Math.sin(q * 18); b.position.y += .02 * Math.abs(Math.sin(q * 9)); shut(b.eyes, .16); break;
    case 'votay': both(-1.35, -.12 - .26 * Math.abs(Math.sin(q * 9))); b.position.y += .025 * Math.abs(Math.sin(q * 9)); break;
    case 'nhay': { const s = Math.sin(q * 7), j = Math.abs(s) * .09; arm(r, -.6, 1.35 + s * .85); arm(l, -.6, 1.35 - s * .85); b.rotation.z = s * .13; b.position.x = s * .05; g.position.y += j; g.rotation.y += Math.sin(q * 3.5) * .55; for (const o of g.legs) o.rotation.x = -.55 * Math.max(0, s * o.s); break; }
    case 'yeu': both(-.75, 1.6 + .14 * Math.sin(q * 8)); b.rotation.z = .10 * Math.sin(q * 4); shut(b.eyes, .16); break;
    case 'giatminh': both(-.6, 1.5); g.position.y += calm ? 0 : .3 * Math.max(0, Math.sin(Math.min(q * 8, Math.PI))); b.rotation.x = -.10; break;
    case 'ngoi': case 'ngu': g.position.y -= .20 * k; for (const o of g.legs) { o.rotation.x = -1.42 * k; o.position.y += .02; } both(-.45, .16); if (e.id === 'ngu') { b.rotation.x = .16 + .07 * Math.sin(q * 1.6); shut(b.eyes, .078); } break;
    case 'buon': both(.12, .10); b.rotation.x = .24; b.rotation.z = .03 * Math.sin(q * 2); shut(b.eyes, .5); break;
    case 'gian': { const s = Math.sin(q * 13); both(-.25, 1.0); b.rotation.z = .045 * s; for (const o of g.legs) o.rotation.x = -.5 * Math.max(0, s * o.s); break; }
  }
}
const shut=(eyes,k)=>{eyes.scale.y=k;eyes.position.z=(1-k)*.022}; // nhích ra để mí nhắm không lún vào mặt cong
const blink=t=>clamp(Math.abs((t%3.9)-3.58)*10,.078,1);
const SIZE={banana:[1.3,2.2],bamboo:[.8,2.8],bush:[1,1],fern:[.6,.6],laundry:[1,1.5],fence:[.9,.8],stone:[.6,.2],shellbed:[.7,.2],lotus:[.6,.4],reeds:[.7,1.2]}; // [bán kính, cao] để biết khi nào ra khỏi khung hình
const FRUIT=[[-.715,1.226,.851],[.755,1.18,.812],[.02,1.416,1.112]];
const V3 = new Vector3(), V4 = new Vector3(), V5 = new Vector3(), UP = new Vector3(0, 1, 0), CA = new Color(), CB = new Color(), CD = new Color();
function quad() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute([-1, 1, 0, 1, 1, 0, -1, -1, 0, 1, -1, 0], 3)); g.setAttribute('color', new Float32BufferAttribute(new Float32Array(12), 3)); g.setIndex([0, 2, 1, 1, 2, 3]); return g; }
function flat(m) { return m.set(1, 0.46, 0, 0, 0, 0.0004, 0, 0.022, 0, -0.34, 1, 0, 0, 0, 0, 1); } // ép bóng theo hướng nắng xuống sát đất
