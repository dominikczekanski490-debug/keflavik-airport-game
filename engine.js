// ENGINE START
                                   
                        
function m4()      { const m = new Float32Array(16); m[0] = 1; m[5] = 1; m[10] = 1; m[15] = 1; return m; }
function mMul(a     , b     )      { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
function mPersp(fovy        , asp        , n        , f        )      { const t = 1 / Math.tan(fovy / 2); const m = new Float32Array(16); m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = 2 * f * n / (n - f); return m; }
function mT(x        , y        , z        )      { const m = m4(); m[12] = x; m[13] = y; m[14] = z; return m; }
function mRY(a        )      { const m = m4(); const c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; }
function mRX(a        )      { const m = m4(); const c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; }
function mRZ(a        )      { const m = m4(); const c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; }
function mS(x        , y        , z        )      { const m = m4(); m[0] = x; m[5] = y; m[10] = z; return m; }
function mC(...ms       )      { let r = ms[0]; for (let i = 1; i < ms.length; i++) r = mMul(r, ms[i]); return r; }
function hex(h        )     { const v = parseInt(h.replace("#", ""), 16); return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255]; }
function mix3(a    , b    , t        )     { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function rnd(seed        )               { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function hash2(x        , y        )         { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x        , y        )         { const ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
function fbm2(x        , y        )         { let s = 0, a = 0.5; for (let i = 0; i < 5; i++) { s += a * vnoise(x, y); x *= 2.03; y *= 2.03; a *= 0.5; } return s; }

// Materials: 0 matte,1 gloss,2 terrazzo,3 wood floor,4 asphalt,5 lava,6 water,7 glass,8 emissive,9 screen tex,10 v-slats,11 runway,12 stone,13 moss/grass,14 alpha tex,15 aurora,16 snowy,17 sky,18 h-slats/shutter,19 metal. +20 = indoor lighting
const IN = 20;
class MB {
  d           = [];
  t             = null;
  v(x        , y        , z        , nx        , ny        , nz        , c    , u        , w        , mat        ) {
    const m = this.t;
    if (m) {
      const X = m[0] * x + m[4] * y + m[8] * z + m[12], Y = m[1] * x + m[5] * y + m[9] * z + m[13], Z = m[2] * x + m[6] * y + m[10] * z + m[14];
      let NX = m[0] * nx + m[4] * ny + m[8] * nz, NY = m[1] * nx + m[5] * ny + m[9] * nz, NZ = m[2] * nx + m[6] * ny + m[10] * nz;
      const l = Math.hypot(NX, NY, NZ) || 1; NX /= l; NY /= l; NZ /= l;
      this.d.push(X, Y, Z, NX, NY, NZ, c[0], c[1], c[2], u, w, mat);
    } else this.d.push(x, y, z, nx, ny, nz, c[0], c[1], c[2], u, w, mat);
  }
  tri(a    , b    , c    , col    , mat        , ua           = [0, 0], ub           = [0, 0], uc           = [0, 0]) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    this.v(a[0], a[1], a[2], nx, ny, nz, col, ua[0], ua[1], mat); this.v(b[0], b[1], b[2], nx, ny, nz, col, ub[0], ub[1], mat); this.v(c[0], c[1], c[2], nx, ny, nz, col, uc[0], uc[1], mat);
  }
  quad(a    , b    , c    , d    , col    , mat        , uv           = [0, 0, 1, 1]) {
    this.tri(a, b, c, col, mat, [uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]]);
    this.tri(a, c, d, col, mat, [uv[0], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]);
  }
  box(x0        , y0        , z0        , x1        , y1        , z1        , col    , mat        , skip = "") {
    if (skip.indexOf("t") < 0) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], col, mat);
    if (skip.indexOf("b") < 0) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col, mat);
    if (skip.indexOf("s") < 0) this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col, mat);
    if (skip.indexOf("n") < 0) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col, mat);
    if (skip.indexOf("e") < 0) this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col, mat);
    if (skip.indexOf("w") < 0) this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col, mat);
  }
  // centered box
  cb(cx        , cy        , cz        , sx        , sy        , sz        , col    , mat        , skip = "") { this.box(cx - sx / 2, cy - sy / 2, cz - sz / 2, cx + sx / 2, cy + sy / 2, cz + sz / 2, col, mat, skip); }
  // lathe along z: profile [z, r] pairs, center (0,cy,0), optional y-scale
  lathe(prof            , seg        , colf                                , mat        , cy = 0, ys = 1, a0 = 0, a1 = Math.PI * 2) {
    for (let i = 0; i < prof.length - 1; i++) {
      const [z0, r0] = prof[i], [z1, r1] = prof[i + 1];
      for (let j = 0; j < seg; j++) {
        const t0 = a0 + (a1 - a0) * j / seg, t1 = a0 + (a1 - a0) * (j + 1) / seg;
        const p = (z        , r        , t        )     => [Math.cos(t) * r, cy + Math.sin(t) * r * ys, z];
        const tm = (t0 + t1) / 2, zm = (z0 + z1) / 2;
        if (r0 < 1e-4 && r1 < 1e-4) continue;
        this.quad(p(z0, r0, t0), p(z0, r0, t1), p(z1, r1, t1), p(z1, r1, t0), colf(tm, zm), mat);
      }
    }
  }
  tube(a    , b    , r        , seg        , col    , mat        ) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; const L = Math.hypot(dx, dy, dz) || 1;
    const ax     = [dx / L, dy / L, dz / L]; let up     = Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    let u     = [ax[1] * up[2] - ax[2] * up[1], ax[2] * up[0] - ax[0] * up[2], ax[0] * up[1] - ax[1] * up[0]]; const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const w     = [ax[1] * u[2] - ax[2] * u[1], ax[2] * u[0] - ax[0] * u[2], ax[0] * u[1] - ax[1] * u[0]];
    for (let j = 0; j < seg; j++) {
      const t0 = j / seg * Math.PI * 2, t1 = (j + 1) / seg * Math.PI * 2;
      const o = (t        , p    )     => [p[0] + (u[0] * Math.cos(t) + w[0] * Math.sin(t)) * r, p[1] + (u[1] * Math.cos(t) + w[1] * Math.sin(t)) * r, p[2] + (u[2] * Math.cos(t) + w[2] * Math.sin(t)) * r];
      this.quad(o(t0, a), o(t1, a), o(t1, b), o(t0, b), col, mat);
    }
  }
  disc(cx        , cy        , cz        , r        , seg        , col    , mat        ) {
    for (let j = 0; j < seg; j++) { const t0 = j / seg * Math.PI * 2, t1 = (j + 1) / seg * Math.PI * 2; this.tri([cx, cy, cz], [cx + Math.cos(t1) * r, cy, cz + Math.sin(t1) * r], [cx + Math.cos(t0) * r, cy, cz + Math.sin(t0) * r], col, mat); }
  }
  cylY(cx        , cz        , y0        , y1        , r        , seg        , col    , mat        ) { this.tube([cx, y0, cz], [cx, y1, cz], r, seg, col, mat); this.disc(cx, y1, cz, r, seg, col, mat); }
  withT(m     , f            ) { const old = this.t; this.t = old ? mMul(old, m) : m; f(); this.t = old; }
}

const VS = [
  "attribute vec3 aP; attribute vec3 aN; attribute vec3 aC; attribute vec2 aU; attribute float aM;",
  "uniform mat4 uVP; uniform mat4 uModel;",
  "varying vec3 vP; varying vec3 vN; varying vec3 vC; varying vec2 vU; varying float vM;",
  "void main(){ vec4 w = uModel*vec4(aP,1.0); vP=w.xyz; vN=(uModel*vec4(aN,0.0)).xyz; vC=aC; vU=aU; vM=aM; gl_Position=uVP*w; }"
].join("\n");
const FS = [
  "precision highp float;",
  "varying vec3 vP; varying vec3 vN; varying vec3 vC; varying vec2 vU; varying float vM;",
  "uniform sampler2D uTex; uniform vec3 uSun; uniform vec3 uSunCol; uniform vec3 uSky; uniform vec3 uSkyTop; uniform vec3 uGround; uniform vec3 uFog; uniform vec3 uCam;",
  "uniform float uFogD; uniform float uTime; uniform float uNight; uniform float uSnow; uniform float uAlarm; uniform float uWet; uniform vec4 uTint; uniform float uAlpha; uniform float uAur; uniform float uVolc;",
  "uniform mat4 uLVP; uniform sampler2D uShTex; uniform float uShOn;",
  "float unpackD(vec4 c){ return dot(c, vec4(1.0, 1.0/255.0, 1.0/65025.0, 1.0/16581375.0)); }",
  "float shadowAt(vec3 p, vec3 N, vec3 L){ if(uShOn<0.5) return 1.0; float nl=max(dot(N,L),0.0); vec4 q=uLVP*vec4(p+N*(0.12+0.25*(1.0-nl)),1.0); vec3 c=q.xyz*0.5+0.5; if(c.x<0.0||c.x>1.0||c.y<0.0||c.y>1.0||c.z>1.0) return 1.0; float b=0.00012+0.0004*(1.0-nl); float s=0.0; for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){ s+=(c.z-b>unpackD(texture2D(uShTex,c.xy+vec2(float(i),float(j))*0.7/1024.0)))?0.0:1.0; } s/=9.0; vec2 e=smoothstep(0.0,0.06,c.xy)*smoothstep(1.0,0.94,c.xy); return mix(1.0,s,e.x*e.y); }",
  "float h(vec2 p){ p=mod(p,512.0); return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }",
  "float n(vec2 p){ vec2 i=floor(p); vec2 f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1.0,0.0)),f.x),mix(h(i+vec2(0.0,1.0)),h(i+vec2(1.0,1.0)),f.x),f.y); }",
  "float fbm(vec2 p){ float s=0.0; float a=0.5; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+vec2(1.7,9.2); a*=0.5; } return s; }",
  "vec3 skyCol(vec3 d){",
  "  float y=max(d.y,0.0); vec3 c=mix(uSky,uSkyTop,pow(y,0.55));",
  "  vec3 L=normalize(uSun); float sd=max(dot(d,L),0.0); c+=uSunCol*(pow(sd,8.0)*0.25+pow(sd,300.0)*1.5)*(1.0-uSnow*0.8);",
  "  vec2 cp=d.xz/(d.y+0.12)*1.6; float cl=fbm(cp+vec2(uTime*0.01,0.0)); cl=smoothstep(0.35,0.85,cl)*smoothstep(0.0,0.15,d.y);",
  "  cl*=1.0-uAur*0.8-uVolc*0.3; c=mix(c,mix(uSky*1.08+0.04,uSkyTop*0.7,0.3)*(1.0-uNight*0.75),cl*0.75);",
  "  if(uNight>0.01){ float st=step(0.997,h(floor(d.xz/(d.y+0.3)*300.0))); c+=vec3(st)*uNight*(1.0-cl)*smoothstep(0.05,0.3,d.y);",
  "    float ax=d.x/(d.y+0.25); float az=d.z/(d.y+0.25); float band=sin(ax*2.0+fbm(vec2(az*1.5,uTime*0.05))*4.0+uTime*0.1);",
  "    float cur=exp(-pow((az+1.2+sin(ax*1.3+uTime*0.07)*0.5)*2.2,2.0))*(0.6+0.4*band)*smoothstep(0.05,0.35,d.y);",
  "    float rays=0.6+0.4*sin(ax*40.0+fbm(vec2(ax*6.0,uTime*0.2))*6.0);",
  "    c+=(vec3(0.15,1.0,0.45)*cur*rays*uNight*0.7*(1.0-cl*0.8)+vec3(0.5,0.1,0.6)*cur*cur*0.15*uNight)*(1.0-uVolc)*(1.0-uAur*0.6); }",
  "  if(uAur>0.01){ float bx=d.x/(d.y+0.2); float bz=d.z/(d.y+0.2); vec3 ac=vec3(0.0); float vt=smoothstep(0.02,0.22,d.y)*(1.0-smoothstep(0.85,1.0,d.y));",
  "    for(int i=0;i<3;i++){ float fi=float(i); float cz=-0.35-fi*0.85+sin(bx*0.8+uTime*0.11+fi*2.1)*0.45+(fbm(vec2(bx*0.6+fi*3.0,uTime*0.05))-0.5)*0.9; float dz=bz-cz;",
  "      float cu=exp(-dz*dz*6.0); float ry=0.5+0.5*sin(bx*26.0+fbm(vec2(bx*4.0+fi,uTime*0.3))*7.0+uTime*0.5);",
  "      ac+=mix(vec3(0.1,1.0,0.45),vec3(0.1,0.9,0.85),fi*0.5)*cu*(0.45+0.55*ry)*(1.0-fi*0.18); ac+=vec3(0.7,0.15,0.9)*exp(-(dz+0.32)*(dz+0.32)*5.0)*ry*0.35; }",
  "    c+=ac*vt*uAur*(1.0-cl*0.85)*1.1; }",
  "  if(uVolc>0.01){ vec3 vd=normalize(vec3(0.38,0.0,0.92)); vec3 dh=normalize(vec3(d.x,0.0,d.z)+vec3(0.0001)); float hd=max(dot(dh,vd),0.0); float py=max(d.y,0.0);",
  "    c=mix(c,vec3(0.95,0.3,0.06),uVolc*pow(hd,3.0)*exp(-py*8.0)*0.8); c+=vec3(1.0,0.5,0.12)*uVolc*pow(hd,60.0)*exp(-py*40.0)*1.3;",
  "    float an=atan(dh.x,dh.z)-atan(vd.x,vd.z); float wd=0.05+py*0.6; float qa=(an-py*0.3-sin(py*7.0+uTime*0.12)*0.03*py)/wd; float pl=exp(-qa*qa)*smoothstep(0.0,0.02,py)*(1.0-smoothstep(0.3,0.65,py));",
  "    float pn=fbm(vec2(an*9.0,py*12.0-uTime*0.07)); vec3 ash=mix(vec3(0.13,0.1,0.1),vec3(1.0,0.38,0.08),exp(-py*9.0)); c=mix(c,ash*(0.6+0.7*pn),clamp(pl*uVolc*(0.55+0.5*pn),0.0,1.0)); }",
  "  c=mix(c,c*0.88+vec3(0.06,0.07,0.08),exp(-abs(d.y)*12.0)*0.45*(1.0-uNight));",
  "  return c; }",
  "void main(){",
  "  float m=vM; float ind=0.0; if(m>19.5){ ind=1.0; m-=20.0; }",
  "  vec3 base=vC*uTint.rgb; float gloss=0.0; float alpha=uAlpha; bool unlit=false;",
  "  vec3 N=normalize(vN); vec3 V=normalize(uCam-vP); float dist=length(uCam-vP); if(dot(N,V)<0.0) N=-N;",
  "  if(m<0.5){ }",
  "  else if(m<1.5){ gloss=0.55; }",
  "  else if(m<2.5){ float s=h(floor(vP.xz*38.0)); float fd=(1.0-smoothstep(0.01,0.03,dist*0.0013/max(abs(dot(N,V)),0.02))); float fg2=(1.0-smoothstep(0.04,0.12,dist*0.0013/max(abs(dot(N,V)),0.02))); base*=0.9+0.16*n(vP.xz*2.5)+0.06*n(vP.xz*0.4); if(s>0.97) base+=vec3(0.08)*fd; else if(s>0.9) base+=vec3(0.03,0.027,0.02)*fd; base+=vec3(0.03)*(1.0-fd)*0.0; vec2 g=abs(fract(vP.xz/1.2)-0.5); if(max(g.x,g.y)>0.492) base*=mix(0.93,0.72,fg2); gloss=0.75; }",
  "  else if(m<3.5){ float row=floor(vP.z/0.22); float off=h(vec2(row,3.0))*1.8; float col=floor((vP.x+off)/1.8); float r=h(vec2(row,col)); float fd=(1.0-smoothstep(0.025,0.07,dist*0.0013/max(abs(dot(N,V)),0.02))); base*=0.92+0.16*n(vP.xz*vec2(0.35,1.2)); base*=0.8+0.3*mix(0.5,r,fd*fd); base*=1.0-0.05*fd+0.05*fd*sin(vP.z*95.0+r*20.0+n(vP.xz*vec2(0.9,5.0))*3.0); float e=fract(vP.z/0.22); if(e<0.05) base*=mix(0.9,0.62,fd); gloss=0.4; }",
  "  else if(m<4.5){ float k=fbm(vP.xz*0.35); base*=0.72+0.5*k+0.18*(h(floor(vP.xz*25.0))-0.5); float wp=smoothstep(0.45,0.7,n(vP.xz*0.06)); base*=1.0-wp*uWet*0.35; gloss=uWet*(0.25+0.75*wp); }",
  "  else if(m<5.5){ float k=fbm(vP.xz*0.03); float mo=smoothstep(0.42,0.68,fbm(vP.xz*0.006+3.0)); base=mix(vec3(0.2,0.19,0.18),vec3(0.42,0.46,0.27),mo)*(0.6+0.8*k); base=mix(base,vec3(0.92,0.94,0.97),uSnow*smoothstep(0.3,0.9,N.y)*(0.6+0.4*k)); }",
  "  else if(m<6.5){ vec2 w=vP.xz*0.04; float a1=n(w+vec2(uTime*0.08,0.0)); float a2=n(w*2.7-vec2(0.0,uTime*0.11)); N=normalize(vec3((a1-0.5)*0.25,1.0,(a2-0.5)*0.25)); base=vec3(0.03,0.09,0.13); gloss=1.0; }",
  "  else if(m<7.5){ gloss=1.0; }",
  "  else if(m<8.5){ unlit=true; }",
  "  else if(m<9.5){ vec2 uu=vU; if(!gl_FrontFacing) uu.x=1.0-uu.x; base=texture2D(uTex,uu).rgb; unlit=true; }",
  "  else if(m<10.5){ float s=fract((vP.x+vP.z)*7.0); base*=s<0.55?1.0:0.5; }",
  "  else if(m<11.5){ float u=vU.x; float v=vU.y; float av=abs(v); float L=3060.0; float mk=0.0;",
  "    float k=fbm(vP.xz*0.3); base=vec3(0.2,0.2,0.21)*(0.75+0.5*k);",
  "    float tire=(1.0-smoothstep(2.0,14.0,av))*(smoothstep(250.0,450.0,u)*(1.0-smoothstep(800.0,1100.0,u))+smoothstep(L-250.0,L-450.0,u)*smoothstep(L-1100.0,L-800.0,u)); base*=1.0-tire*0.55*n(vP.xz*vec2(0.05,0.8));",
  "    if(av<0.5 && fract(u/50.0)<0.6 && u>70.0 && u<L-70.0) mk=1.0;",
  "    if(av>28.0 && av<29.0) mk=1.0;",
  "    float uu=min(u,L-u); if(uu>6.0 && uu<36.0 && av>3.0 && av<27.5 && fract((av-3.0)/3.6)<0.5) mk=1.0;",
  "    if(uu>400.0 && uu<460.0 && av>6.0 && av<16.0) mk=1.0;",
  "    for(int i=1;i<6;i++){ float c=150.0*float(i); if(i==2) continue; if(uu>c && uu<c+22.5 && av>6.0 && av<7.8+float(6-i)*0.6) mk=1.0; if(uu>c && uu<c+22.5 && av>9.0 && av<10.8 && i<4) mk=1.0; }",
  "    if(uu<1.0) mk=1.0;",
  "    base=mix(base,vec3(0.9),mk*(0.85+0.15*k)); base=mix(base,vec3(0.93,0.95,0.98),uSnow*0.3*(1.0-mk)); gloss=uWet*0.6; }",
  "  else if(m<12.5){ base*=0.62+0.6*fbm(vec2(vP.x+vP.z,vP.y)*2.5); }",
  "  else if(m<13.5){ float k=fbm(vP.xz*0.4); base*=0.65+0.6*k; base=mix(base,vec3(0.93,0.95,0.98),uSnow*0.8); }",
  "  else if(m<14.5){ vec2 uu=vU; if(!gl_FrontFacing) uu.x=1.0-uu.x; vec4 t=texture2D(uTex,uu); base=t.rgb*vC; alpha=t.a*uAlpha; unlit=true; }",
  "  else if(m<15.5){ vec2 q=vU; float t=uTime*0.25; vec3 c=mix(vec3(0.01,0.04,0.07),vec3(0.02,0.12,0.16),q.y);",
  "    float st=step(0.996,h(floor(q*vec2(600.0,200.0)))); c+=st*0.8*q.y;",
  "    for(int i=0;i<3;i++){ float fi=float(i); float x=q.x*3.0+fi*1.7; float cy=0.55+0.12*sin(x*1.4+t+fi)+0.08*fbm(vec2(x*2.0,t+fi)); float d=q.y-cy; float cur=exp(-d*d*60.0)+smoothstep(0.0,0.35,d)*exp(-d*5.0)*0.9; float r=0.55+0.45*sin(q.x*90.0+fbm(vec2(q.x*12.0,t*2.0))*8.0+fi); c+=vec3(0.1,0.95,0.45)*cur*r*(0.55-fi*0.12)+vec3(0.3,0.9,0.8)*cur*0.1; }",
  "    float hill=0.22+0.05*sin(q.x*9.0)+0.03*sin(q.x*23.0+1.0); if(q.y<hill){ c=vec3(0.01,0.02,0.03); if(q.y<0.12){ float rf=0.12-q.y; c+=vec3(0.06,0.5,0.25)*exp(-rf*18.0)*(0.5+0.5*sin(q.x*200.0+t*3.0))*0.4; } }",
  "    base=c*1.25; unlit=true; }",
  "  else if(m<16.5){ base=mix(vC,vec3(0.94,0.96,1.0),uSnow*smoothstep(0.2,0.8,N.y)); }",
  "  else if(m<17.5){ vec3 d=normalize(vP-uCam); gl_FragColor=vec4(skyCol(d),1.0); return; }",
  "  else if(m<18.5){ float s=fract(vP.y*7.0); base*=s<0.75?1.0:0.55; gloss=0.4; }",
  "  else if(m<19.5){ gloss=0.8; base*=0.9+0.2*n(vP.xy*4.0+vP.zy*4.0); }",
  "  if(m>1.5&&m<2.5) gloss=max(gloss,0.32);",
  "  if(m>0.5&&m<1.5) gloss=0.7;",
  "  if((m>1.5&&m<4.5)||(m>11.5&&m<13.5)){ float fz=1.0-smoothstep(4.0,22.0,dist); vec2 g2=vP.xz*(m<2.5?36.0:m<3.5?18.0:9.0); N=normalize(N+vec3(n(g2)-0.5,0.0,n(g2.yx+5.3)-0.5)*0.09*fz*step(0.5,abs(N.y))); }",
  "  if(m>3.5&&m<4.5){ float sk=smoothstep(0.6,0.95,n(vec2(vP.x*0.06,vP.z*1.4)))*smoothstep(0.45,0.7,n(vP.xz*0.013+7.0)); base*=1.0-sk*0.3; float cr=1.0-smoothstep(0.0,0.018,abs(n(vP.xz*0.45+3.0)-0.5)); base*=1.0-cr*0.2; }",
  "  if(m>4.5&&m<5.5){ float mo2=fbm(vP.xz*0.012+11.0); base=mix(base,base*vec3(0.82,1.15,0.78),0.4*mo2*(1.0-uSnow)); }",
  "  vec3 col;",
  "  if(unlit){ col=base*(1.0+uTint.a); }",
  "  else {",
  "    vec3 L=normalize(uSun); vec3 R=reflect(-V,N); float fr=pow(1.0-max(dot(N,V),0.0),4.0);",
  "    if(ind>0.5){",
  "      vec3 Li=normalize(vec3(0.25,1.0,0.35)); float d=max(dot(N,Li),0.0);",
  "      float pool=pow(max(0.0,sin(vP.x*0.52)*sin(vP.z*0.52)),2.0); float up=smoothstep(0.5,1.0,N.y); float wallG=(1.0-abs(N.y))*clamp(0.75+fract(vP.y/6.0)*0.4,0.0,1.2); col=base*(vec3(1.0,0.95,0.86)*(0.74+0.46*d)+vec3(1.0,0.8,0.55)*pool*up*0.35+vec3(1.0,0.86,0.68)*wallG*0.12+mix(vec3(0.3,0.27,0.24),vec3(0.55,0.58,0.62),N.y*0.5+0.5)*0.3);",
  "      float strip=smoothstep(0.82,1.0,sin(vP.x*0.9)*0.5+0.5)*smoothstep(0.7,1.0,R.y);",
  "      col+=gloss*(vec3(1.0,0.97,0.9)*strip*0.35+pow(max(dot(R,Li),0.0),40.0)*0.4+fr*0.15);",
  "    } else {",
  "      float sh=shadowAt(vP,N,L); float d=max(dot(N,L),0.0)*sh; vec3 amb=mix(uGround,uSky,N.y*0.5+0.5)*(0.86+0.14*sh);",
  "      col=base*(amb*1.12+uSunCol*d*1.06+vec3(0.025,0.03,0.04));",
  "      float sp=pow(max(dot(R,L),0.0),60.0);",
  "      vec3 env=skyCol(normalize(vec3(R.x,abs(R.y),R.z)));",
  "      col=mix(col,env*0.9,gloss*(0.08+fr*0.6))+uSunCol*sp*gloss*1.2*sh; { vec3 Hh=normalize(L+V); float nh=max(dot(N,Hh),0.0); float rg=mix(0.7,0.14,gloss); float a2=rg*rg*rg*rg; float dd=nh*nh*(a2-1.0)+1.0; float Dg=min(a2/(3.1416*dd*dd),60.0); col+=uSunCol*Dg*(0.04+0.96*fr)*gloss*0.05*sh*max(dot(N,L),0.0); }",
  "      float tb=length(max(abs(vP.xz-vec2(10.0,-80.0))-vec2(230.0,140.0),0.0)); col+=vec3(1.0,0.75,0.45)*uNight*exp(-tb/45.0)*0.35*(m>3.5&&m<4.5?1.0:0.4); float fz=length(max(abs(vP.xz-vec2(25.0,105.0))-vec2(175.0,100.0),0.0)); col+=base*vec3(1.0,0.86,0.68)*uNight*exp(-fz/30.0)*(1.0-smoothstep(0.0,45.0,vP.y))*(m>15.5&&m<16.5?1.3:0.85);",
  "    }",
  "    if(m>6.5&&m<7.5){ col=mix(base*0.35,col,0.6)+vec3(1.0,0.82,0.55)*uNight*0.6*ind; alpha=uAlpha*(0.25+fr*0.5+uNight*0.25*ind); }",
  "  }",
  "  if(!unlit){ col*=1.0-(1.0-abs(N.y))*0.32*(1.0-smoothstep(0.0,1.2,mod(vP.y+0.02,6.0))); float lu=dot(col,vec3(0.299,0.587,0.114)); col=max(mix(vec3(lu),col,1.08),0.0); vec3 x=pow(col,vec3(2.2))*1.08; x=clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0); col=pow(x,vec3(1.0/2.2)); }",
  "  if(ind>0.5) col+=vec3(1.0,0.05,0.02)*uAlarm*0.35;",
  "  float fg=1.0-exp(-uFogD*dist); vec3 fc=uFog+uSunCol*pow(max(dot(-V,normalize(uSun)),0.0),6.0)*0.22*(1.0-uNight)*(1.0-uSnow*0.5); col=mix(col,fc,clamp(fg,0.0,1.0));",
  "  gl_FragColor=vec4(col,alpha);",
  "}"
].join("\n");
const SVS = "attribute vec3 aP; attribute float aM; uniform mat4 uLVP; uniform mat4 uModel; varying float vM; varying float vZ; void main(){ vM=aM; vec4 p=uLVP*(uModel*vec4(aP,1.0)); vZ=p.z*0.5+0.5; gl_Position=p; }";
const SFS = "precision highp float; varying float vM; varying float vZ; void main(){ float m=mod(vM,20.0); if(m>6.5&&m<7.5) discard; if(m>16.5&&m<17.5) discard; vec4 e=fract(vec4(1.0,255.0,65025.0,16581375.0)*clamp(vZ,0.0,0.9999)); e-=e.yzww*vec4(1.0/255.0,1.0/255.0,1.0/255.0,0.0); gl_FragColor=e; }";
const PVS = [
  "attribute vec3 aP; attribute vec4 aC; attribute float aS; uniform mat4 uVP; uniform vec3 uCam; uniform float uScale; varying vec4 vC;",
  "void main(){ vC=aC; gl_Position=uVP*vec4(aP,1.0); float d=length(uCam-aP); gl_PointSize=clamp(aS*uScale/max(d,0.5),1.5,64.0); }"
].join("\n");
const PFS = [
  "precision highp float; varying vec4 vC;",
  "void main(){ vec2 q=gl_PointCoord-0.5; float r=length(q)*2.0; float a=exp(-r*r*4.0)+0.6*(1.0-smoothstep(0.0,0.35,r)); gl_FragColor=vec4(vC.rgb*a*vC.a,1.0); }"
].join("\n");

                                                                             
                                                                                                              
function mkProg(gl                       , vs        , fs        , unis          , atts          )       {
  const sh = (t        , s        ) => { const o = gl.createShader(t)               ; gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error("shader: " + gl.getShaderInfoLog(o)); return o; };
  const p = gl.createProgram()                ; gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link: " + gl.getProgramInfoLog(p));
  const u                                              = {}; for (const n of unis) u[n] = gl.getUniformLocation(p, n);
  const a                         = {}; for (const n of atts) a[n] = gl.getAttribLocation(p, n);
  return { p, u, a };
}
function mkMesh(gl                       , mb    , tex                      = null)       {
  const buf = gl.createBuffer()               ; gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mb.d), gl.STATIC_DRAW);
  return { buf, count: mb.d.length / 12, tex };
}
function mkTex(gl                       , cv                   )               {
  const t = gl.createTexture()                ; gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, r9Pot(cv));
  const pot = true; gl.generateMipmap(gl.TEXTURE_2D); { const an = gl.getExtension("EXT_texture_filter_anisotropic") || gl.getExtension("WEBKIT_EXT_texture_filter_anisotropic"); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, pot ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function updTex(gl                       , t              , cv                   ) {
  gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, r9Pot(cv)); gl.generateMipmap(gl.TEXTURE_2D);
}
function cnv(w        , h        )                                                { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")                            ]; }


// ---------- Flights ----------
                                                                                                                                                
const AIRLINES                                                                 = {
  Icelandair: { tail: "#10306e", stripe: "#f2b705", name: "Icelandair" },
  PLAY: { tail: "#f0145a", stripe: "#ffffff", name: "Play" },
  easyJet: { tail: "#ff6a00", stripe: "#ffffff", name: "easyJet" },
  Finnair: { tail: "#ffffff", stripe: "#0b1560", name: "Finnair" },
  "Wizz Air": { tail: "#c6007e", stripe: "#252161", name: "Wizz Air" },
  Neos: { tail: "#00a7a0", stripe: "#ffffff", name: "Neos" },
  SAS: { tail: "#0b1c5c", stripe: "#ffffff", name: "SAS" },
  Delta: { tail: "#0a2b5c", stripe: "#c01933", name: "Delta" },
  "British Airways": { tail: "#eef1f6", stripe: "#c8102e", name: "British Airways" },
  Lufthansa: { tail: "#0a1d3d", stripe: "#f9b000", name: "Lufthansa" },
};
function hm(m        )         { m = ((Math.round(m) % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mi = m % 60; return (h < 10 ? "0" : "") + h + ":" + (mi < 10 ? "0" : "") + mi; }
function parseHM(s        )                { const r = /^(\d{1,2}):(\d{2})$/.exec(s.trim()); if (!r) return null; return parseInt(r[1], 10) * 60 + parseInt(r[2], 10); }
function mkFlights()           {
  const L                                                     = [
    ["Icelandair", "FI204", "Copenhagen", "05:55", "C22", "SK6163"], ["PLAY", "OG400", "Paris CDG", "06:00", "C24", ""],
    ["PLAY", "OG700", "Berlin Brandenburg", "06:00", "A13", ""], ["Icelandair", "FI306", "Stockholm Arlanda", "06:10", "A11", "SK6156"],
    ["PLAY", "OG900", "Copenhagen", "06:25", "C28", ""], ["Icelandair", "FI450", "London Heathrow", "06:35", "D22", "B65672"],
    ["Icelandair", "FI532", "Munich", "06:40", "A15", "B65632"], ["PLAY", "OG460", "Amsterdam", "06:40", "A12", ""],
    ["Icelandair", "FI416", "Dublin", "06:45", "D15", "B65676"], ["easyJet", "EZY3316", "Edinburgh", "06:50", "D24", ""],
    ["Icelandair", "FI520", "Frankfurt", "06:55", "A14", "B65620"], ["Icelandair", "FI318", "Oslo", "07:00", "C26", "AY6818"],
    ["Icelandair", "FI614", "New York JFK", "07:05", "D28", "B65614"], ["Finnair", "AY996", "Helsinki", "07:10", "A16", ""],
    ["Icelandair", "FI544", "Paris CDG", "07:15", "A1", "B65644"], ["Icelandair", "FI470", "London Gatwick", "07:20", "D16", "B65670"],
    ["Neos", "NO4924", "Tenerife South", "07:25", "C31", ""], ["Icelandair", "FI500", "Amsterdam", "07:30", "A2", "B65660"],
    ["Icelandair", "FI853", "Chicago", "07:35", "D26", "B65853"], ["Wizz Air", "W68090", "Vilnius", "07:45", "A3", ""],
    ["Icelandair", "FI596", "Barcelona", "07:50", "A4", ""], ["British Airways", "BA801", "London Heathrow", "07:40", "A3", ""], ["Lufthansa", "LH859", "Frankfurt", "08:05", "A5", ""], ["SAS", "SK596", "Oslo", "08:15", "C22", ""], ["Delta", "DL239", "New York JFK", "08:20", "D24", ""], ["Icelandair", "FI681", "Seattle", "07:55", "D31", "AS6681"],
    ["Icelandair", "FI342", "Helsinki", "08:00", "A6", "B65650"], ["Icelandair", "FI440", "Manchester", "08:10", "D33", "B65656"],
  ];
  return L.map(r => ({ airline: r[0], code: r[1], dest: r[2], time: parseHM(r[3])          , gate: r[4], est: null, status: "Auto", share: r[5] }));
}
const STATUSES = ["Auto", "On time", "Go to Gate", "Boarding", "Closing", "Gate Closed", "Delayed", "Cancelled", "Departed", "Final call"];
function fTime(f        )         { return f.est !== null ? f.est : f.time; }
function fStatus(f        , now        )                                                    {
  const t = fTime(f); const d = t - now;
  if (f.status !== "Auto") return { text: f.status, gateShown: f.status !== "Cancelled", key: f.status };
  if (d > 50) return { text: "Gate shown at " + hm(t - 50), gateShown: false, key: "wait" };
  if (d > 30) return { text: "Go to Gate", gateShown: true, key: "Go to Gate" };
  if (d > 20) return { text: "Boarding", gateShown: true, key: "Boarding" };
  if (d > 15) return { text: "Closing", gateShown: true, key: "Closing" };
  if (d > 0) return { text: "Gate Closed", gateShown: true, key: "Gate Closed" };
  return { text: "Departed", gateShown: true, key: "Departed" };
}
function gateColor(g        )         { const c = g.charAt(0); return c === "A" ? "#e4235a" : c === "C" ? "#95cf1f" : c === "D" ? "#1f7fe8" : "#1f3fb0"; }
function walkMin(g        )         { const c = g.charAt(0); const n = parseInt(g.slice(1), 10) || 0; return c === "A" ? (n >= 11 ? 5 : 3) : c === "C" ? 10 : 15; }

// ---------- 2D drawing helpers ----------
const FONT = "Helvetica Neue, Helvetica, Arial, sans-serif";
function font(c                          , px        , w = 700) { c.font = w + " " + px + "px " + FONT; }
function fitText(c                          , s        , x        , y        , maxW        ) { const w = c.measureText(s).width; if (w > maxW) { c.save(); c.translate(x, y); c.scale(maxW / w, 1); c.fillText(s, 0, 0); c.restore(); } else c.fillText(s, x, y); }
function rr(c                          , x        , y        , w        , h        , r        ) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function tailMark(c                          , airline        , x        , y        , s        ) {
  const a = AIRLINES[airline] || AIRLINES.Icelandair;
  c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, s); c.lineTo(s * 0.55, 0); c.lineTo(s * 1.05, 0); c.lineTo(s * 0.8, s); c.closePath();
  c.fillStyle = a.tail === "#ffffff" ? "#e8eefc" : a.tail; c.fill();
  c.beginPath(); c.moveTo(s * 0.05, s); c.lineTo(s * 0.6, 0); c.lineTo(s * 0.68, 0); c.lineTo(s * 0.13, s); c.closePath(); c.fillStyle = a.stripe; c.fill();
  if (airline === "Icelandair") { c.fillStyle = "#fff"; c.beginPath(); c.moveTo(s * 0.45, s * 0.75); c.lineTo(s * 0.78, s * 0.25); c.lineTo(s * 0.86, s * 0.25); c.lineTo(s * 0.55, s * 0.75); c.fill(); c.fillRect(s * 0.52, s * 0.42, s * 0.28, s * 0.07); }
  c.restore();
}
function walkIcon(c                          , x        , y        , s        ) { c.save(); c.strokeStyle = "#fff"; c.lineWidth = 2; c.strokeRect(x, y, s, s); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + s * 0.55, y + s * 0.22, s * 0.1, 0, 7); c.fill(); c.lineWidth = s * 0.1; c.beginPath(); c.moveTo(x + s * 0.5, y + s * 0.35); c.lineTo(x + s * 0.45, y + s * 0.62); c.lineTo(x + s * 0.3, y + s * 0.85); c.moveTo(x + s * 0.45, y + s * 0.62); c.lineTo(x + s * 0.62, y + s * 0.85); c.moveTo(x + s * 0.3, y + s * 0.5); c.lineTo(x + s * 0.5, y + s * 0.38); c.lineTo(x + s * 0.68, y + s * 0.52); c.stroke(); c.restore(); }
function boardBg(c                          , w        , h        ) { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#1a3fe0"); g.addColorStop(1, "#2a5cf2"); c.fillStyle = g; c.fillRect(0, 0, w, h); }

                                                                             
function drawBoardWide(c                          , fl          , o           )         {
  const W = 1024, H = 640; boardBg(c, W, H);
  const rows = 8; const pages = Math.max(1, Math.ceil(fl.length / rows)); const pg = o.page % pages; const list = fl.slice(pg * rows, pg * rows + rows);
  const M = 34; const cols = [M + 50, 250, 560, 680, 790];
  font(c, 24, 700); c.fillStyle = "#dfe8ff"; const hy = 34;
  ["Flight", "Destination", "Time", "Gate", "Status"].forEach((t, i) => c.fillText(t, cols[i], hy));
  for (let i = 0; i < list.length; i++) {
    const f = list[i]; const y = 46 + i * 64; const st = fStatus(f, o.now);
    c.fillStyle = i % 2 ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.13)"; c.fillRect(M - 10, y, W - 2 * M + 20, 60);
    if (f.code === o.mine) { c.strokeStyle = "#ffd84a"; c.lineWidth = 4; c.strokeRect(M - 9, y + 1, W - 2 * M + 18, 58); }
    tailMark(c, f.airline, M, y + 12, 36);
    c.fillStyle = "#fff"; font(c, 32, 800); fitText(c, f.code, cols[0], y + 36, 150); c.fillStyle = "#eef3ff"; font(c, 24, 700); fitText(c, f.airline, cols[0], y + 58, 158); c.fillStyle = "#fff"; fitText(c, f.dest, cols[1], y + 42, 295);
    if (f.est !== null) { c.fillStyle = "#ffd84a"; c.fillText(hm(f.est), cols[2], y + 42); } else c.fillText(hm(f.time), cols[2], y + 42);
    if (st.gateShown || f.status !== "Auto") { const g = st.gateShown ? f.gate : f.gate.charAt(0); c.fillStyle = gateColor(f.gate); rr(c, cols[3] - 4, y + 9, 84, 44, 20); c.fill(); c.fillStyle = f.gate.charAt(0) === "C" ? "#173300" : "#fff"; font(c, 28, 800); c.textAlign = "center"; c.fillText(g, cols[3] + 38, y + 41); c.textAlign = "left"; }
    font(c, 28, 800); const sk = st.key;
    c.fillStyle = sk === "Gate Closed" || sk === "Cancelled" ? "#ff9db4" : sk === "Boarding" || sk === "Final call" ? "#9dffb0" : "#ffffff";
    if (sk !== "wait") { c.beginPath(); c.arc(cols[4] + 7, y + 31, 7, 0, 7); c.fill(); fitText(c, st.text, cols[4] + 22, y + 42, W - M - cols[4] - 26); }
    else fitText(c, st.text, cols[4], y + 42, W - M - cols[4] - 4);
  }
  c.fillStyle = "rgba(5,20,110,0.55)"; c.fillRect(0, H - 76, W, 76);
  c.fillStyle = "#cfe0ff"; font(c, 22, 600); c.fillText("Page " + (pg + 1) + "/" + pages, M, H - 30);
  c.fillStyle = "#fff"; font(c, 24, 700); c.textAlign = "center"; fitText(c, o.msg || "Enjoy our free Wifi", W / 2, H - 42, 560);
  font(c, 16, 500); c.fillText("Select Keflavik Airport Wifi as your network", W / 2, H - 16); c.textAlign = "left";
  font(c, 26, 700); c.fillText(hm(o.now), W - M - 74, H - 30);
  return pages;
}
function drawBoardTall(c                          , fl          , o           ) {
  const W = 512, H = 1024; boardBg(c, W, H);
  const rows = 8; const pages = Math.max(1, Math.ceil(fl.length / rows)); const pg = o.page % pages; const list = fl.slice(pg * rows, pg * rows + rows);
  c.fillStyle = "#dfe8ff"; font(c, 22, 700); c.fillText("Flight", 36, 32); c.fillText("Destination", 160, 32); c.fillText("Time", 372, 32); c.fillText("Gate", 446, 32);
  c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(14, 42, W - 28, 2);
  for (let i = 0; i < list.length; i++) {
    const f = list[i]; const y = 52 + i * 112; const st = fStatus(f, o.now);
    if (f.code === o.mine) { c.fillStyle = "rgba(255,216,74,0.25)"; c.fillRect(10, y, W - 20, 108); }
    tailMark(c, f.airline, 14, y + 14, 30);
    c.fillStyle = "#fff"; font(c, 32, 800); fitText(c, f.code, 50, y + 42, 104);
    if (f.share) { font(c, 19, 600); c.fillStyle = "#d6e2ff"; c.fillText(f.share, 52, y + 72); }
    c.fillStyle = "#fff"; font(c, 32, 800); fitText(c, f.dest, 160, y + 42, 200); font(c, 28, 700); fitText(c, st.text, 160, y + 86, 270);
    font(c, 32, 800); c.fillText(hm(fTime(f)), 368, y + 42);
    if (st.gateShown) { c.fillStyle = gateColor(f.gate); rr(c, 432, y + 58, 70, 40, 18); c.fill(); c.fillStyle = f.gate.charAt(0) === "C" ? "#173300" : "#fff"; font(c, 26, 800); c.textAlign = "center"; c.fillText(f.gate, 467, y + 87); c.textAlign = "left"; }
  }
  c.fillStyle = "rgba(5,20,110,0.55)"; c.fillRect(0, H - 56, W, 56);
  c.fillStyle = "#fff"; font(c, 22, 600); c.fillText("Page " + (pg + 1) + " / " + pages, 20, H - 20); c.fillText(hm(o.now), W - 86, H - 20);
  c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.arc(W - 106, H - 28, 9, 0, 7); c.stroke(); c.beginPath(); c.moveTo(W - 106, H - 28); c.lineTo(W - 106, H - 34); c.moveTo(W - 106, H - 28); c.lineTo(W - 101, H - 26); c.stroke();
}
function drawCheckin(c                          , desk        , airline        , line2        , open         ) {
  const W = 512, H = 256; const a = AIRLINES[airline] || AIRLINES.Icelandair;
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, open ? "#1b3fd8" : "#1a2340"); g.addColorStop(1, open ? "#0d2797" : "#0d1222"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = "#fff"; c.beginPath(); c.arc(70, 78, 52, 0, 7); c.fill(); c.fillStyle = "#0d2797"; font(c, 52, 800); c.textAlign = "center"; c.fillText(String(desk), 70, 96); c.textAlign = "left";
  tailMark(c, airline, 140, 38, 40); c.fillStyle = "#fff"; font(c, 38, 700); fitText(c, open ? a.name : "Closed", 196, 72, 300);
  font(c, 24, 500); c.fillStyle = "#dce6ff"; fitText(c, open ? line2 : "Lokað / Closed", 140, 120, 360);
  c.fillStyle = open ? "#ffffff" : "#33405e"; c.fillRect(0, 160, W, 4);
  font(c, 26, 700); c.fillStyle = "#fff"; c.fillText(open ? "Bag drop  ·  Economy" : "Please use another desk", 24, 206);
  font(c, 16, 600); c.fillStyle = "#9fb3ff"; c.fillText("KEFLAVIK AIRPORT", 24, 240); c.textAlign = "right"; c.fillText("Innritun / Check-in", W - 20, 240); c.textAlign = "left";
}
function drawGate(c                          , gate        , f               , now        ) {
  const W = 512, H = 288; const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#14309e"); g.addColorStop(1, "#1d48d8"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = gateColor(gate); rr(c, 18, 16, 140, 70, 35); c.fill(); c.fillStyle = gate.charAt(0) === "C" ? "#173300" : "#fff"; font(c, 46, 800); c.textAlign = "center"; c.fillText(gate, 88, 67); c.textAlign = "left";
  c.fillStyle = "#cfe0ff"; font(c, 18, 600); c.fillText("Hlið / Gate", 176, 40); font(c, 24, 700); c.fillStyle = "#fff"; c.fillText(hm(now), W - 84, 40);
  if (!f) { font(c, 30, 700); c.fillStyle = "#fff"; c.fillText("Velkomin til Íslands", 24, 150); font(c, 22, 500); c.fillText("Welcome to Keflavík Airport", 24, 186); return; }
  const st = fStatus(f, now);
  tailMark(c, f.airline, 176, 52, 30); font(c, 26, 700); c.fillStyle = "#fff"; c.fillText(f.code, 216, 76);
  font(c, 42, 800); fitText(c, f.dest, 24, 140, 464);
  font(c, 24, 600); c.fillStyle = "#dce6ff"; c.fillText("Departure " + hm(f.time) + (f.est !== null ? "  →  " + hm(f.est) : ""), 24, 178);
  const col = st.key === "Boarding" || st.key === "Final call" ? "#29d17a" : st.key === "Gate Closed" || st.key === "Cancelled" || st.key === "Departed" ? "#e8384f" : st.key === "Closing" ? "#ffb02e" : "#3a62ff";
  c.fillStyle = col; c.fillRect(0, 204, W, 58); c.fillStyle = "#fff"; font(c, 32, 800); fitText(c, st.key === "wait" ? "On time" : st.text, 24, 245, 460);
  font(c, 14, 600); c.fillStyle = "#cfe0ff"; c.fillText("KEFLAVIK AIRPORT  ·  Please have your boarding pass ready", 24, 280);
}
function drawShopSign(txt        , aspect        )                    {
  const asp = Math.max(1, aspect); const H = asp > 5.5 ? 128 : asp > 2.8 ? 256 : 512; const [cv, c] = cnv(1024, H); const W = H * asp; c.scale(1024 / W, 1); const p = txt.split("|"); const bg = p[1] || "#1b1b1b", fg = p[2] || "#ffffff", sty = p[3] || "";
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(255,255,255,0.07)"); g.addColorStop(1, "rgba(0,0,0,0.2)"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  let fs = Math.round(H * 0.56); const fam = sty === "elda" || sty === "trattoria" || sty === "jomf" || sty === "rammo" ? "Georgia, 'Times New Roman', serif" : "'Helvetica Neue', Helvetica, Arial, sans-serif";
  const wt = sty === "eyes" || sty === "lagoon" ? "300" : sty === "elda" || sty === "trattoria" ? "600" : "800";
  let label = p[0]; if (sty === "lagoon") label = label.split("").join(" ");
  const setF = () => { c.font = wt + " " + fs + "px " + fam; };
  setF(); const maxW = W * (sty === "elko" || sty === "point" ? 0.62 : sty === "lagoon" ? 0.5 : 0.86); while (c.measureText(label).width > maxW && fs > 10) { fs -= 2; setF(); }
  c.textAlign = "center"; c.textBaseline = "middle"; c.shadowColor = fg; c.shadowBlur = Math.round(fs * 0.22); c.fillStyle = fg;
  const tw = c.measureText(label).width; let cx = W / 2; if (sty === "elko" || sty === "point") cx = W / 2 - fs * 0.45;
  c.fillText(label, cx, H * 0.53);
  if (sty === "elko") { const x = cx + tw / 2 + fs * 0.25, y = H * 0.5, s = fs * 0.5; c.fillStyle = "#6fd12a"; c.shadowColor = "#6fd12a"; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.55, y - s); c.lineTo(x + s * 1.25, y); c.lineTo(x + s * 0.55, y + s); c.lineTo(x, y + s); c.lineTo(x + s * 0.7, y); c.closePath(); c.fill(); }
  if (sty === "point") { const x = cx + tw / 2 + fs * 0.25, y = H * 0.5, s = fs * 0.42; c.fillStyle = "#ff7a1a"; c.shadowColor = "#ff7a1a"; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 1.3, y); c.lineTo(x, y + s); c.closePath(); c.fill(); }
  if (sty === "bakad") { c.strokeStyle = "rgba(255,120,60,0.9)"; c.lineWidth = 4; c.strokeRect(10, 10, W - 20, H - 20); }
  c.textAlign = "left"; c.textBaseline = "alphabetic"; c.shadowBlur = 0;
  return cv;
}
function drawFoodBox()                    {
  const [cv, c] = cnv(256, 512); const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#1a1410"); g.addColorStop(1, "#3a2416"); c.fillStyle = g; c.fillRect(0, 0, 256, 512);
  const plate = (x        , y        , r        ) => { c.fillStyle = "#e9e4dc"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = "#c9c2b6"; c.beginPath(); c.arc(x, y, r * 0.78, 0, 7); c.fill();
    const cols = ["#e8502a", "#6aa83a", "#f2c14e", "#b5332a", "#f4ead2", "#3f7d2e"]; for (let i = 0; i < 14; i++) { const a = i * 2.4, rr = r * 0.5 * ((i * 37) % 10) / 10; c.fillStyle = cols[i % cols.length]; c.beginPath(); c.ellipse(x + Math.cos(a) * rr, y + Math.sin(a) * rr, r * 0.18, r * 0.11, a, 0, 7); c.fill(); } };
  plate(128, 150, 92); plate(92, 360, 70); plate(190, 400, 52);
  c.fillStyle = "#ffffff"; c.font = "600 34px Georgia, serif"; c.textAlign = "center"; c.fillText("ELDA", 128, 480); c.textAlign = "left"; return cv;
}
function drawMenuBright(name        )                    {
  const [cv, c] = cnv(512, 256); c.fillStyle = "#f6f1e7"; c.fillRect(0, 0, 512, 256); c.fillStyle = name.indexOf("Tratt") >= 0 ? "#9b2a22" : "#1d2a3a"; c.fillRect(0, 0, 512, 52);
  c.fillStyle = "#fff"; c.font = "600 30px Georgia, serif"; c.fillText(name, 16, 36);
  const cols = ["#e8502a", "#6aa83a", "#f2c14e", "#b5332a", "#f4ead2", "#3f7d2e"];
  for (let k = 0; k < 3; k++) { const x = 90 + k * 165, y = 150; c.fillStyle = "#ffffff"; c.beginPath(); c.arc(x, y, 62, 0, 7); c.fill(); c.strokeStyle = "#ddd"; c.lineWidth = 3; c.stroke(); for (let i = 0; i < 12; i++) { const a = i * 2.4 + k, rr = 40 * ((i * 37 + k * 11) % 10) / 10; c.fillStyle = cols[(i + k) % cols.length]; c.beginPath(); c.ellipse(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 13, 8, a, 0, 7); c.fill(); }
    c.fillStyle = "#222"; c.font = "700 20px Helvetica, Arial, sans-serif"; c.textAlign = "center"; c.fillText((1990 + k * 400) + " kr", x, 240); c.textAlign = "left"; }
  return cv;
}
function drawSign(kind        , txt = "")                    {
  if (kind === "gates") {
    const [cv, c] = cnv(1024, 256); c.fillStyle = "#141619"; c.fillRect(0, 0, 1024, 256);
    c.fillStyle = "#fff"; c.strokeStyle = "#fff"; c.lineWidth = 8;
    const arrow = (x        ) => { c.beginPath(); c.moveTo(x, 170); c.lineTo(x, 80); c.moveTo(x - 26, 106); c.lineTo(x, 80); c.lineTo(x + 26, 106); c.stroke(); };
    arrow(70); arrow(960);
    c.lineWidth = 5; c.beginPath(); c.arc(170, 128, 46, 0, 7); c.stroke(); font(c, 54, 700); c.fillText("✈", 145, 146);
    font(c, 46, 700); c.fillText("Gates", 240, 118); c.fillText("Hlið", 240, 170);
    c.fillStyle = "#ee2b54"; rr(c, 420, 70, 230, 100, 50); c.fill(); c.fillStyle = "#fff"; font(c, 72, 800); c.fillText("A", 450, 148); font(c, 54, 700); c.fillText("11-16", 505, 142);
    c.fillStyle = "#9ad21d"; c.beginPath(); c.arc(730, 120, 52, 0, 7); c.fill(); c.fillStyle = "#14300a"; font(c, 66, 800); c.fillText("C", 707, 143);
    c.fillStyle = "#1f80ea"; c.beginPath(); c.arc(860, 120, 52, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillText("D", 836, 143);
    font(c, 24, 600); c.fillStyle = "#fff"; c.fillText("🚶 5 min", 495, 212); c.fillText("🚶 10 min", 680, 212); c.fillText("🚶 20 min", 810, 212);
    return cv;
  }
  if (kind === "exit") {
    const [cv, c] = cnv(1024, 160); c.fillStyle = "#141619"; c.fillRect(0, 0, 1024, 160); c.fillStyle = "#fff"; font(c, 38, 700);
    c.fillText("Exit to Iceland", 40, 62); c.fillText("Baggage reclaim", 40, 118); font(c, 38, 400); c.fillText("Útgangur", 420, 62); c.fillText("Töskuafhending", 420, 118);
    c.fillStyle = "#f05a22"; c.beginPath(); c.arc(820, 90, 34, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillRect(805, 80, 30, 24); c.fillRect(813, 72, 14, 8);
    c.strokeStyle = "#fff"; c.lineWidth = 8; c.beginPath(); c.moveTo(890, 90); c.lineTo(980, 90); c.moveTo(950, 60); c.lineTo(980, 90); c.lineTo(950, 120); c.stroke(); return cv;
  }
  if (kind === "dgates") {
    const [cv, c] = cnv(1024, 320); c.fillStyle = "#13204a"; c.fillRect(0, 0, 1024, 320);
    c.fillStyle = "#1f80ea"; c.beginPath(); c.arc(150, 130, 100, 0, 7); c.fill(); c.fillStyle = "#fff"; font(c, 120, 800); c.textAlign = "center"; c.fillText("D", 150, 165); font(c, 30, 600); c.fillText("Gates", 150, 206); c.textAlign = "left";
    font(c, 64, 700); c.fillText("Departures only", 300, 110); font(c, 60, 500); c.fillText("Aðeins brottfarir", 300, 190);
    c.fillStyle = "rgba(255,255,255,0.2)"; c.fillRect(0, 250, 1024, 3); c.fillStyle = "#fff"; font(c, 36, 600); c.fillText("Toilets  Snyrtingar  →", 300, 300); return cv;
  }
  if (kind === "banner") {
    const [cv, c] = cnv(1024, 128); c.fillStyle = "#13204a"; c.fillRect(0, 0, 1024, 128); c.fillStyle = "#1f80ea"; c.beginPath(); c.arc(64, 64, 40, 0, 7); c.fill(); c.fillStyle = "#fff"; font(c, 54, 800); c.textAlign = "center"; c.fillText(txt.charAt(0), 64, 84); c.textAlign = "left"; font(c, 46, 600); fitText(c, txt.slice(1), 130, 80, 860); return cv;
  }
  if (kind === "shop") {
    const [cv, c] = cnv(512, 128); const parts = txt.split("|"); c.fillStyle = parts[1] || "#1b1b1b"; c.fillRect(0, 0, 512, 128); c.fillStyle = parts[2] || "#fff"; font(c, 54, 700); c.textAlign = "center"; fitText(c, parts[0], 256 - Math.min(480, c.measureText(parts[0]).width) / 2 * 0, 84, 480); c.textAlign = "left"; return cv;
  }
  if (kind === "mural") {
    const [cv, c] = cnv(1024, 384); const g = c.createLinearGradient(0, 0, 1024, 0); g.addColorStop(0, "#1e8fe0"); g.addColorStop(1, "#45b6f5"); c.fillStyle = g; c.fillRect(0, 0, 1024, 384);
    const rg = c.createRadialGradient(560, 210, 40, 560, 210, 230); rg.addColorStop(0, "#1a6fc0"); rg.addColorStop(1, "#0a3d80"); c.fillStyle = rg; c.beginPath(); c.arc(560, 210, 220, 0, 7); c.fill();
    c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 6; c.beginPath(); c.arc(560, 210, 226, 0, 7); c.stroke();
    c.fillStyle = "#e9f2f7"; const blob = (pts            ) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); };
    blob([[380, 90], [470, 70], [500, 120], [470, 190], [440, 260], [400, 300], [380, 230], [350, 170]]); blob([[540, 40], [620, 30], [600, 90], [560, 100]]); blob([[640, 120], [720, 100], [760, 150], [740, 230], [690, 300], [660, 220], [630, 170]]);
    c.strokeStyle = "rgba(255,255,255,0.75)"; c.lineWidth = 1.5; const ic = [565, 105]; const dests = [[380, 160], [400, 220], [420, 270], [450, 180], [470, 230], [390, 120], [660, 150], [700, 170], [690, 200], [720, 140], [670, 230], [740, 200], [710, 250], [430, 140]];
    for (const d of dests) { c.beginPath(); c.moveTo(ic[0], ic[1]); c.quadraticCurveTo((ic[0] + d[0]) / 2, Math.min(ic[1], d[1]) - 40, d[0], d[1]); c.stroke(); c.fillStyle = "#fff"; c.fillRect(d[0] - 2, d[1] - 2, 4, 4); }
    c.fillStyle = "#fff"; font(c, 36, 800); c.fillText("OVER 50 DESTINATIONS", 40, 120); c.fillText("IN EUROPE AND", 40, 165); c.fillText("NORTH AMERICA", 40, 210);
    c.fillStyle = "#fff"; c.fillRect(780, 30, 220, 70); c.fillStyle = "#1b3f94"; font(c, 30, 800); c.fillText("ICELANDAIR", 792, 76); return cv;
  }
  if (kind === "aurora") { const [cv, c] = cnv(1024, 256); c.clearRect(0, 0, 1024, 256); c.fillStyle = "#fff"; c.shadowColor = "rgba(0,0,0,0.5)"; c.shadowBlur = 12; font(c, 84, 800); c.textAlign = "center"; c.fillText("Chase the", 512, 112); c.fillText("Northern Lights", 512, 206); return cv; }
  if (kind === "lagoon") {
    const [cv, c] = cnv(1024, 256); const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, "#bfe6f2"); g.addColorStop(1, "#5fb6d4"); c.fillStyle = g; c.fillRect(0, 0, 1024, 256);
    for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(255,255,255," + (0.15 + (i % 5) * 0.05) + ")"; c.beginPath(); c.ellipse((i * 97) % 1024, 160 + (i * 37) % 90, 90, 14, 0, 0, 7); c.fill(); }
    c.fillStyle = "#30495a"; c.beginPath(); c.moveTo(0, 150); for (let x = 0; x <= 1024; x += 32) c.lineTo(x, 130 - 25 * Math.sin(x / 90) - 12 * Math.sin(x / 31)); c.lineTo(1024, 160); c.lineTo(0, 160); c.fill();
    c.fillStyle = "#0e4f73"; font(c, 54, 300); c.fillText("BLUE LAGOON", 640, 80); font(c, 22, 500); c.fillText("ICELAND", 790, 112); return cv;
  }
  if (kind === "kef") { const [cv, c] = cnv(1024, 128); c.clearRect(0, 0, 1024, 128); c.fillStyle = "#fff"; font(c, 58, 700); c.fillText("Keflavík Airport", 20, 70); font(c, 30, 500); c.fillText("Keflavíkurflugvöllur  ·  KEF / BIKF", 24, 112); return cv; }
  if (kind === "stained") {
    const [cv, c] = cnv(512, 512); const g = c.createLinearGradient(0, 0, 512, 512); g.addColorStop(0, "#f6d36b"); g.addColorStop(0.5, "#f3e2a6"); g.addColorStop(1, "#d9b85a"); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    c.fillStyle = "#f3a41f"; c.beginPath(); c.arc(256, 70, 60, 0, 7); c.fill(); c.strokeStyle = "#7d5a1a"; c.lineWidth = 3;
    const r = rnd(7); for (let i = 0; i < 40; i++) { c.fillStyle = ["#c9d8e6", "#e8c36a", "#a9c7d9", "#efe0b0", "#d98c3a", "#7fa6c4"][i % 6]; c.globalAlpha = 0.55; c.beginPath(); c.moveTo(r() * 512, r() * 512); c.lineTo(r() * 512, r() * 512); c.lineTo(r() * 512, r() * 512); c.fill(); c.globalAlpha = 1; c.stroke(); }
    c.strokeStyle = "#2a3e66"; c.lineWidth = 6; c.beginPath(); c.arc(150, 300, 90, 3.6, 6.0); c.stroke(); c.beginPath(); c.arc(360, 300, 90, 3.4, 5.9); c.stroke();
    c.strokeStyle = "#3a2a10"; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 0); c.lineTo(512, 512); c.moveTo(512, 0); c.lineTo(0, 512); c.moveTo(256, 0); c.lineTo(256, 512); c.stroke(); return cv;
  }
  if (kind === "vdgs") {
    const [cv, c] = cnv(256, 256); c.fillStyle = "#050505"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#ffb020"; c.shadowColor = "#ffb020"; c.shadowBlur = 10; font(c, 34, 700); c.textAlign = "center"; c.fillText(txt || "A21N", 128, 46);
    c.beginPath(); c.moveTo(128, 200); c.lineTo(100, 150); c.lineTo(156, 150); c.fill(); for (let i = 0; i < 4; i++) c.fillRect(110, 70 + i * 18, 36, 8); font(c, 30, 700); c.fillText("12m", 128, 240); return cv;
  }
  if (kind === "num") { const [cv, c] = cnv(256, 256); c.clearRect(0, 0, 256, 256); c.fillStyle = "#fff"; font(c, 200, 700); c.textAlign = "center"; c.fillText(txt, 128, 200); return cv; }
  if (kind === "ynum") { const [cv, c] = cnv(256, 128); c.clearRect(0, 0, 256, 128); c.fillStyle = "#f5c518"; font(c, 100, 700); c.textAlign = "center"; c.fillText(txt, 128, 100); return cv; }
  if (kind === "blob") { const [cv, c] = cnv(64, 64); const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, "rgba(0,0,0,0.55)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return cv; }
  if (kind === "menu") {
    const [cv, c] = cnv(512, 256); c.fillStyle = "#1c1a17"; c.fillRect(0, 0, 512, 256); c.fillStyle = "#f2e6cf"; font(c, 34, 700); c.fillText(txt, 20, 46);
    font(c, 20, 500); const items = ["Smørrebrød · Rækjur  2.890", "Kaffi / Coffee  690", "Kanilsnúður  790", "Plokkfiskur  2.490", "Kleina  450", "Skyr  990"]; items.forEach((s, i) => c.fillText(s, 24, 90 + i * 28)); return cv;
  }
  if (kind === "belt") {
    const [cv, c] = cnv(512, 256); c.fillStyle = "#0e1530"; c.fillRect(0, 0, 512, 256); c.fillStyle = "#f5c518"; c.fillRect(0, 0, 120, 256); c.fillStyle = "#111"; font(c, 110, 800); c.textAlign = "center"; c.fillText(txt, 60, 170); c.textAlign = "left";
    c.fillStyle = "#fff"; font(c, 28, 700); c.fillText("KEF  Baggage", 140, 46); font(c, 22, 600); const L = txt === "3" ? ["FI631 Boston", "FI603 Toronto", "Bags arriving"] : ["FI613 New York JFK", "Bags arriving", ""]; L.forEach((s, i) => c.fillText(s, 140, 100 + i * 46)); return cv;
  }
  if (kind === "text") { const p = txt.split("|"); const [cv, c] = cnv(1024, 160); c.fillStyle = p[1] || "#141619"; c.fillRect(0, 0, 1024, 160); c.fillStyle = p[2] || "#fff"; font(c, 50, 700); fitText(c, p[0], 40, 76, 944); if (p[3]) { font(c, 40, 400); fitText(c, p[3], 40, 132, 944); } return cv; }
  if (kind === "tailI") { const [cv, c] = cnv(256, 256); c.clearRect(0, 0, 256, 256); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(70, 200); c.lineTo(170, 60); c.lineTo(200, 60); c.lineTo(110, 200); c.fill(); c.fillRect(115, 120, 80, 18); c.fillRect(100, 150, 70, 14); return cv; }
  const [cv] = cnv(4, 4); return cv;
}
function drawLivery(airline        , starboard         )                    {
  // u: 0 = nose ... 1 = tail on port side; on starboard image is mirrored in u by geometry, so we pre-flip text
  const W = 2048, H = 128; const [cv, c] = cnv(W, H); c.clearRect(0, 0, W, H);
  const a = AIRLINES[airline] || AIRLINES.Icelandair; const X = (u        ) => starboard ? W - u * W : u * W;
  c.fillStyle = "#1a2230"; for (let i = 0; i < 46; i++) { const u = 0.17 + i * 0.0145; if (Math.abs(u - 0.42) < 0.012 || Math.abs(u - 0.47) < 0.012) continue; c.beginPath(); c.ellipse(X(u), 40, 6, 9, 0, 0, 7); c.fill(); }
  c.strokeStyle = "rgba(60,70,90,0.6)"; c.lineWidth = 2; for (const u of [0.115, 0.445, 0.88]) { c.strokeRect(X(u) - 14, 22, 28, 70); }
  c.fillStyle = "#24304a"; c.fillRect(X(0.045) - (starboard ? 50 : 0), 20, 50, 16);
  const t = airline === "Icelandair" ? "ICELANDAIR" : airline === "easyJet" ? "easyJet" : airline === "Wizz Air" ? "WIZZ" : airline === "PLAY" ? "PLAY" : airline === "Lufthansa" ? "Lufthansa" : airline.toUpperCase();
  c.fillStyle = airline === "Icelandair" ? "#1b3f94" : airline === "Finnair" ? "#0b1560" : ({ "British Airways": "#1a2a5e", Lufthansa: "#0a1d3d", Delta: "#0a2b5c", SAS: "#0b1c5c" })[airline] || a.tail; font(c, 66, 800); c.textAlign = "center"; c.save(); c.translate(X(0.36), 104); if (starboard) c.scale(-1, 1); c.fillText(t, 0, 0); c.restore(); if (airline === "Icelandair") { c.fillStyle = "#f2b705"; c.fillRect(0, 2, W, 7); c.fillStyle = "#1b3f94"; c.fillRect(0, 11, W, 5); }
  const reg                         = { Icelandair: "TF-ICE", PLAY: "TF-PLY", easyJet: "G-UZHA", "Wizz Air": "HA-LZA", Finnair: "OH-LZE", SAS: "SE-ROA", "British Airways": "G-EUYB", Lufthansa: "D-AINA", Delta: "N301DN" }; c.fillStyle = "#2a3550"; font(c, 24, 700); c.save(); c.translate(X(0.93), 72); if (starboard) c.scale(-1, 1); c.fillText(reg[airline] || "TF-KEF", 0, 0); c.restore();
  c.strokeStyle = "rgba(40,50,70,0.8)"; c.lineWidth = 2.5; for (const u of [0.115, 0.88]) c.strokeRect(X(u) - 15, 20, 30, 74); c.fillStyle = "rgba(40,50,70,0.8)"; for (const u of [0.115, 0.88]) c.fillRect(X(u) + 6, 56, 6, 3); lv17(c, airline, starboard, W, H, X); return cv;
}


// ---------- World ----------
                                                                                                                     
                                                                                         
                                                                                                                               
                                                                                                                                                                             
                                                                      
                                                                                                                                                          
                                                                                           
                                                                                                        

const C = {
  white: hex("#f2f2ef"), conc: hex("#b9b7b2"), dconc: hex("#6f6d69"), red: hex("#84292a"), black: hex("#151515"), dark: hex("#2a2c30"),
  terr: hex("#3a3a3c"), lterr: hex("#cbc5bb"), beige: hex("#d8cdb8"), wood: hex("#b8875a"), oak: hex("#7b5a3c"), steel: hex("#9aa1a8"),
  glass: hex("#5d7f8f"), bronze: hex("#8a6a48"), ceil: hex("#e7e5e0"), seat: hex("#cdb79a"), green: hex("#3e6b4a"), navy: hex("#14214a"),
  orange: hex("#f05a22"), yellow: hex("#f5c518"), blue: hex("#1b3f94"), mag: hex("#e0218a"), asph: hex("#4a4b4d"), lava: hex("#2a2826"), grass: hex("#6d7d48"),
};
const L2 = 6, L1C = 5.5;

class World {
  mb = new MB(); glass = new MB(); tex = new Map                  ();
  floors          = []; cols        = []; inter          = []; shops         = []; lights          = []; areas         = []; gates             = [];
  seats                                                    = []; alarms       = []; boardSpots       = []; strobes       = [];
  addTex(key        , make                         , alpha = false, dyn                                                 = null)           {
    let e = this.tex.get(key); if (!e) { e = { key, mb: new MB(), cv: make(), alpha, mesh: null, dyn }; this.tex.set(key, e); } return e;
  }
  panel(key        , make                         , cx        , cy        , cz        , w        , h        , face        , alpha = false, tint     = [1, 1, 1], uv = [0, 0, 1, 1]) {
    const e = this.addTex(key, make, alpha); const y0 = cy - h / 2, y1 = cy + h / 2; let a    , b    ;
    if (face === "s") { a = [cx - w / 2, y0, cz]; b = [cx + w / 2, y0, cz]; } else if (face === "n") { a = [cx + w / 2, y0, cz]; b = [cx - w / 2, y0, cz]; }
    else if (face === "e") { a = [cx, y0, cz + w / 2]; b = [cx, y0, cz - w / 2]; } else { a = [cx, y0, cz - w / 2]; b = [cx, y0, cz + w / 2]; }
    e.mb.quad(a, b, [b[0], y1, b[2]], [a[0], y1, a[2]], tint, alpha ? 14 : 9, uv);
  }
  flat(x0        , z0        , x1        , z1        , y        , col    , mat        , name = "") { this.mb.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], col, mat); if (name !== "-") this.floors.push({ x0, z0, x1, z1, y0: y, y1: y, ax: 0, name }); }
  ramp(x0        , z0        , x1        , z1        , y0        , y1        , ax        , col    , mat        , name        ) {
    // ax 1: y0 at z1 -> y1 at z0 (rising toward north); ax 2: y0 at x0 -> y1 at x1; ax 3: y0 at z0 -> y1 at z1 ; ax 4: y0 at x1 -> y1 at x0
    let a    , b    , c    , d    ;
    if (ax === 1) { a = [x0, y0, z1]; b = [x1, y0, z1]; c = [x1, y1, z0]; d = [x0, y1, z0]; }
    else if (ax === 3) { a = [x0, y1, z1]; b = [x1, y1, z1]; c = [x1, y0, z0]; d = [x0, y0, z0]; }
    else if (ax === 2) { a = [x0, y0, z1]; b = [x1, y1, z1]; c = [x1, y1, z0]; d = [x0, y0, z0]; }
    else { a = [x0, y1, z1]; b = [x1, y0, z1]; c = [x1, y0, z0]; d = [x0, y1, z0]; }
    this.mb.quad(a, b, c, d, col, mat); this.floors.push({ x0, z0, x1, z1, y0, y1, ax, name });
  }
  col(x0        , z0        , x1        , z1        , y0        , y1        ) { this.cols.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), y0, y1 }); }
  solid(x0        , y0        , z0        , x1        , y1        , z1        , col    , mat        , skip = "") { this.mb.box(x0, y0, z0, x1, y1, z1, col, mat, skip); this.col(x0, z0, x1, z1, y0, y1); }
  glassWall(x0        , z0        , x1        , z1        , y0        , y1        , mull     = C.dark, step = 3, collide = true) {
    const t = 0.08; const ix = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    if (ix) this.glass.box(Math.min(x0, x1), y0, z0 - t, Math.max(x0, x1), y1, z0 + t, C.glass, IN + 7); else this.glass.box(x0 - t, y0, Math.min(z0, z1), x0 + t, y1, Math.max(z0, z1), C.glass, IN + 7);
    const L = ix ? Math.abs(x1 - x0) : Math.abs(z1 - z0); const n = Math.max(1, Math.round(L / step));
    for (let i = 0; i <= n; i++) { const f = i / n; const x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f; this.mb.cb(x, (y0 + y1) / 2, z, 0.14, y1 - y0, 0.14, mull, 19); }
    for (let y = y0; y <= y1 + 0.01; y += Math.max(1.5, (y1 - y0) / Math.ceil((y1 - y0) / 2.4))) { if (ix) this.mb.box(Math.min(x0, x1), y - 0.06, z0 - 0.1, Math.max(x0, x1), y + 0.06, z0 + 0.1, mull, 19); else this.mb.box(x0 - 0.1, y - 0.06, Math.min(z0, z1), x0 + 0.1, y + 0.06, Math.max(z0, z1), mull, 19); }
    if (collide) this.col(x0 - (ix ? 0 : 0.2), z0 - (ix ? 0.2 : 0), x1 + (ix ? 0 : 0.2), z1 + (ix ? 0.2 : 0), y0, y1);
  }
  addInter(x        , y        , z        , r        , kind        , id        , label              , act            ) { this.inter.push({ x, y, z, r, kind, id, label, act }); }
  light(p    , c    , s        , kind = 0) { this.lights.push({ p, c, s, kind, ph: Math.random() * 6.28 }); }
}

function buildPlane(mb    , w       , airline        , xf     ) {
  // local: nose at -z, length ~44.5 (A321neo), fuselage center y 3.9
  const a = AIRLINES[airline] || AIRLINES.Icelandair; const tail = hex(a.tail); const stripe = hex(a.stripe);
  const eng = ({ "British Airways": hex("#c3c8cf"), SAS: hex("#c8102e"), Delta: hex("#0a2b5c"), Lufthansa: hex("#0a1d3d") })[airline] || (airline === "Icelandair" ? hex("#1d47b0") : airline === "easyJet" ? hex("#ff6a00") : airline === "Wizz Air" ? hex("#c6007e") : hex("#d9dde2"));
  const W = hex("#f4f5f7"), belly = airline === "British Airways" ? hex("#1a2a5e") : airline === "Delta" ? hex("#0a2b5c") : hex("#dfe2e6"), grey = hex("#8c9198"), dk = hex("#24262b");
  mb.withT(xf, () => {
    const cy = 3.9, R = 1.98; const q2 = (a    , b    , c2    , d    , col    , m        ) => { mb.quad(a, b, c2, d, col, m); mb.quad(d, c2, b, a, col, m); };
    const prof             = [[-22.3, 0.0], [-22.1, 0.55], [-21.6, 1.05], [-20.8, 1.48], [-19.6, 1.8], [-18.0, 1.96], [-16, R], [12, R], [14.5, 1.85], [17, 1.55], [19.5, 1.1], [21.6, 0.55], [22.2, 0.25]];
    slathe(mb, prof, 48, (t        ) => Math.sin(t) < (airline === "British Airways" || airline === "Delta" ? -0.3 : -0.35) ? belly : W, 1, cy, 1.0);
    // cockpit windows
    { const rz = (z        ) => { for (let i = 0; i < prof.length - 1; i++) { const [a0, r0] = prof[i], [a1, r1] = prof[i + 1]; if (z >= a0 && z <= a1) return r0 + (r1 - r0) * (z - a0) / (a1 - a0); } return R; }; const SP = (z        , t        )     => { const r = rz(z) + 0.025; return [Math.cos(t) * r, cy + Math.sin(t) * r, z]; }; const pane = (za        , zb        , ta        , tb        ) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const z0 = za + (zb - za) * i / 3, z1 = za + (zb - za) * (i + 1) / 3, t0 = ta + (tb - ta) * j / 3, t1 = ta + (tb - ta) * (j + 1) / 3; const p = [SP(z0, t0), SP(z1, t0), SP(z1, t1), SP(z0, t1)]; mb.quad(p[0], p[1], p[2], p[3], dk, 1); mb.quad(p[3], p[2], p[1], p[0], dk, 1); } }; const H = Math.PI / 2; for (const s of [-1, 1]) { pane(-21.25, -20.65, H + s * 0.06, H + s * 0.5); pane(-20.6, -20.05, H + s * 0.58, H + s * 0.92); pane(-19.95, -19.45, H + s * 0.62, H + s * 0.9); } }
    // wings
    for (const s of [-1, 1]) {
      const root       = [[s * 1.6, cy - 1.1, -6.5], [s * 1.6, cy - 1.0, 1.8]]; const tip       = [[s * 17.6, cy - 0.1, 5.2], [s * 17.6, cy - 0.05, 7.0]];
      mb.quad(root[0], tip[0], tip[1], root[1], W, 1); mb.quad([root[0][0], root[0][1] - 0.35, root[0][2]], [tip[0][0], tip[0][1] - 0.12, tip[0][2]], [tip[1][0], tip[1][1] - 0.12, tip[1][2]], [root[1][0], root[1][1] - 0.35, root[1][2]], grey, 1);
      mb.quad(root[0], tip[0], [tip[0][0], tip[0][1] - 0.12, tip[0][2]], [root[0][0], root[0][1] - 0.35, root[0][2]], grey, 1);
      // flap track fairings
      for (const f of [0.3, 0.5, 0.7]) { const x = s * (1.6 + 16 * f), z = -6.5 + 11.7 * f + 6.5; mb.cb(x, cy - 1.15 + 0.9 * f, z + 1.2, 0.3, 0.35, 2.2, grey, 1); }
      // sharklet
      { const pts = [[17.6, -0.1, 5.2, 7.0], [17.92, 0.45, 5.75, 7.35], [18.12, 1.35, 6.5, 7.7], [18.2, 2.45, 7.25, 7.95]]; for (let i = 0; i < 3; i++) { const [xa, ya, za0, za1] = pts[i], [xb, yb, zb0, zb1] = pts[i + 1]; q2([s * xa, cy + ya, za0], [s * xa, cy + ya, za1], [s * xb, cy + yb, zb1], [s * xb, cy + yb, zb0], i === 0 ? W : tail, 1); } }
      // engine (big neo nacelle)
      mb.withT(mT(s * 5.9, cy - 2.05, -5.2), () => {
        slathe(mb, [[-2.3, 0.9], [-2.4, 0.95], [-2.42, 1.0], [-2.38, 1.08], [-2.3, 1.12], [-2.0, 1.17], [-0.5, 1.2], [0.8, 1.16], [1.8, 1.0], [2.5, 0.8], [2.6, 0.76]], 36, () => eng, 1, 0, 1); slathe(mb, [[2.6, 0.76], [2.55, 0.66], [3.0, 0.6], [3.15, 0.56]], 36, () => hex("#9aa0a8"), 19, 0, 1); slathe(mb, [[-1.6, 1.205], [-1.4, 1.205]], 36, () => hex("#e8eaee"), 1, 0, 1); mb.cb(0, 1.15, 2.6, 0.32, 0.55, 2.0, hex("#d9dde2"), 1); mb.cb(0, 0.95, 3.6, 0.24, 0.3, 1.2, hex("#c9ccd0"), 19);
        slathe(mb, [[-2.42, 0.99], [-2.43, 1.03], [-2.4, 1.07]], 36, () => hex("#d4d8dd"), 19, 0, 1); slathe(mb, [[-2.3, 0.9], [-1.9, 0.9], [-1.9, 0.0]], 36, () => hex("#2b2e33"), 19, 0, 1); slathe(mb, [[-2.55, 0.0], [-2.4, 0.14], [-2.2, 0.24], [-2.1, 0.25]], 16, () => hex("#c9ccd0"), 19, 0, 1);
        mb.cb(0, 1.1, 0.6, 0.35, 1.2, 3.8, W, 1);
      });
      w.light([s * 17.7, cy + 0.1, 6.0], s < 0 ? [1, 0.1, 0.1] : [0.1, 1, 0.2], 40, 2); w.light([s * 17.8, cy, 7.2], [1, 1, 1], 30, 3);
    }
    // tail fin + stripe
    const fin       = [[0, cy + 1.6, 14.8], [0, cy + 1.6, 21.6], [0, cy + 7.9, 22.4], [0, cy + 7.9, 19.6]];
    for (const s of [-0.12, 0.12]) { mb.quad([s, fin[0][1], fin[0][2]], [s, fin[1][1], fin[1][2]], [s, fin[2][1], fin[2][2]], [s, fin[3][1], fin[3][2]], tail, 1); }
    mb.quad([-0.12, cy + 7.9, 19.6], [0.12, cy + 7.9, 19.6], [0.12, cy + 7.9, 22.4], [-0.12, cy + 7.9, 22.4], tail, 1);
    for (const s of [-0.14, 0.14]) mb.quad([s, cy + 1.6, 14.8], [s, cy + 1.6, 15.6], [s, cy + 7.9, 20.3], [s, cy + 7.9, 19.6], stripe, 1);
    mb.quad([-0.12, cy + 1.6, 14.8], [0.12, cy + 1.6, 14.8], [0.12, cy + 7.9, 19.6], [-0.12, cy + 7.9, 19.6], stripe, 1);
    if (airline === "Icelandair") for (const s of [-1, 1]) { const e = w.addTex("tailI", () => drawSign("tailI"), true); const x = s * 0.16; const z0 = 17.6, z1 = 21.2, y0 = cy + 3.0, y1 = cy + 6.4; e.mb.withT(xf, () => { if (s > 0) e.mb.quad([x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0], [1, 1, 1], 14); else e.mb.quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1], [1, 1, 1], 14); }); }
    if (airline === "Icelandair") for (const s of [-0.135, 0.135]) { const sw = (a    , b    , c2    , d    ) => { mb.quad(a, b, c2, d, hex("#f2b705"), 1); mb.quad(d, c2, b, a, hex("#f2b705"), 1); }; sw([s, cy + 1.62, 15.2], [s, cy + 1.62, 21.6], [s, cy + 1.95, 21.7], [s, cy + 2.15, 15.4]); }
    if (["British Airways", "SAS", "Delta", "Lufthansa", "PLAY"].indexOf(airline) >= 0) for (const sb of [false, true]) { const e = w.addTex("t17_" + airline + (sb ? "_s" : "_p"), () => drawTail17(airline, sb), true); const sg = sb ? 1 : -1; const P3 = (z, y) => [sg * 0.15, cy + y, z]; const U3 = (z, y) => { const u = (z - 14.8) / 7.6; return [sb ? 1 - u : u, (y - 1.6) / 6.3]; }; const tr3 = (a, b, c3) => e.mb.withT(xf, () => e.mb.tri(P3(a[0], a[1]), P3(b[0], b[1]), P3(c3[0], c3[1]), [1, 1, 1], 14, U3(a[0], a[1]), U3(b[0], b[1]), U3(c3[0], c3[1]))); tr3([14.8, 1.6], [21.6, 1.6], [22.4, 7.9]); tr3([14.8, 1.6], [22.4, 7.9], [19.6, 7.9]); }
    // stabilizers
    for (const s of [-1, 1]) { mb.quad([s * 0.8, cy + 0.6, 17.0], [s * 6.4, cy + 1.0, 20.8], [s * 6.4, cy + 1.0, 22.0], [s * 0.8, cy + 0.6, 21.4], W, 1); }
    // gear
    const wheel2 = (x        , y0        , z        , r        , wd        ) => mb.withT(mT(x, y0, z), () => mb.withT(mRY(Math.PI / 2), () => { mb.lathe([[-wd, 0.0], [-wd, r * 0.9], [-wd * 0.75, r], [wd * 0.75, r], [wd, r * 0.9], [wd, 0.0]], 16, () => dk, 0); mb.lathe([[wd + 0.01, r * 0.55], [wd + 0.02, 0.0]], 12, () => hex("#b8bcc2"), 19); mb.lathe([[-wd - 0.02, 0.0], [-wd - 0.01, r * 0.55]], 12, () => hex("#b8bcc2"), 19); }));
    mb.cb(0, 1.6, -17.0, 0.2, 2.5, 0.2, grey, 19); mb.cb(0, 1.0, -16.82, 0.1, 0.5, 0.25, grey, 19); mb.cb(0, 0.42, -17.0, 0.62, 0.08, 0.08, grey, 19); wheel2(-0.24, 0.42, -17.0, 0.42, 0.12); wheel2(0.24, 0.42, -17.0, 0.42, 0.12);
    for (const s of [-1, 1]) q2([s * 0.42, cy - 1.8, -18.2], [s * 0.42, cy - 1.8, -16.0], [s * 0.48, cy - 2.7, -16.0], [s * 0.48, cy - 2.7, -18.2], W, 1);
    for (const s of [-1, 1]) { mb.cb(s * 3.8, 1.8, 1.2, 0.3, 2.6, 0.3, grey, 19); mb.cb(s * 3.8, 3.05, 1.2, 0.5, 0.45, 0.5, grey, 19); mb.withT(mC(mT(s * 3.0, 2.3, 1.2), mRZ(s * 0.75)), () => mb.cb(0, 0, 0, 0.12, 2.1, 0.12, grey, 19)); mb.cb(s * 3.8, 0.58, 1.2, 1.2, 0.12, 0.12, grey, 19); wheel2(s * 3.8 - 0.4, 0.58, 1.2, 0.58, 0.19); wheel2(s * 3.8 + 0.4, 0.58, 1.2, 0.58, 0.19); q2([s * 4.3, cy - 1.0, 0.3], [s * 4.3, cy - 1.0, 2.1], [s * 4.34, 1.2, 2.1], [s * 4.34, 1.2, 0.3], W, 1); }
    mb.cb(0, cy + 2.0, 2, 0.4, 0.15, 0.6, hex("#c02020"), 8); w.light([0, cy + 2.1, 2], [1, 0.1, 0.05], 30, 4); w.light([0, cy - 2.1, -2], [1, 0.1, 0.05], 30, 4);
    // livery decal strips (curved)
    for (const sb of [false, true]) {
      const e = w.addTex("liv_" + airline + (sb ? "_s" : "_p"), () => drawLivery(airline, sb), true); const sgn = sb ? 1 : -1;
      const z0 = -19.5, z1 = 13.5; const segs = 24; const ang0 = -0.32, ang1 = 0.5; const r = R + 0.03; const nA = 4;
      for (let i = 0; i < segs; i++) for (let j = 0; j < nA; j++) {
        const za = z0 + (z1 - z0) * i / segs, zb = z0 + (z1 - z0) * (i + 1) / segs; const ta = ang0 + (ang1 - ang0) * j / nA, tb = ang0 + (ang1 - ang0) * (j + 1) / nA;
        const P = (z        , t        )     => [sgn * Math.cos(t) * r, cy + Math.sin(t) * r, z];
        const ua = sb ? 1 - i / segs : i / segs, ub = sb ? 1 - (i + 1) / segs : (i + 1) / segs; const va = j / nA, vb = (j + 1) / nA;
        e.mb.withT(xf, () => { e.mb.tri(P(za, ta), P(zb, ta), P(zb, tb), [1, 1, 1], 14, [ua, va], [ub, va], [ub, vb]); e.mb.tri(P(za, ta), P(zb, tb), P(za, tb), [1, 1, 1], 14, [ua, va], [ub, vb], [ua, vb]); });
      }
    }
    mb.withT(mT(0, cy - 1.15, 0), () => mb.lathe([[-8.5, 0.0], [-7.6, 0.8], [-5.5, 1.4], [1.5, 1.5], [4.5, 1.15], [6.5, 0.0]], 16, () => belly, 1, 0, 0.5, Math.PI, Math.PI * 2));
    for (const s of [-1, 1]) {
      q2([s * 1.6, cy - 1.0, 1.8], [s * 17.6, cy - 0.05, 7.0], [s * 17.6, cy - 0.17, 7.0], [s * 1.6, cy - 1.35, 1.8], grey, 1);
      q2([s * 2.4, cy - 0.94, 0.95], [s * 16.4, cy - 0.1, 5.95], [s * 16.4, cy - 0.095, 6.1], [s * 2.4, cy - 0.935, 1.1], hex("#a9aeb5"), 1);
      q2([s * 2.4, cy - 1.07, -5.6], [s * 16.6, cy - 0.15, 4.8], [s * 16.6, cy - 0.145, 4.95], [s * 2.4, cy - 1.065, -5.45], hex("#c2c6cc"), 1);
      q2([s * 5.9, cy - 1.0, -6.2], [s * 5.9, cy - 1.0, 0.4], [s * 5.9, cy - 1.25, -1.2], [s * 5.9, cy - 1.25, -7.0], W, 1);
      mb.withT(mT(s * 5.9, cy - 2.05, -7.38), () => { for (let b = 0; b < 20; b++) { const a = b / 20 * 6.283; q2([0.24 * Math.cos(a), 0.24 * Math.sin(a), 0], [0.9 * Math.cos(a), 0.9 * Math.sin(a), 0.06], [0.9 * Math.cos(a + 0.22), 0.9 * Math.sin(a + 0.22), 0.16], [0.24 * Math.cos(a + 0.22), 0.24 * Math.sin(a + 0.22), 0.08], hex("#6a7078"), 19); } mb.lathe([[-0.25, 0.0], [0.0, 0.24], [0.1, 0.24]], 12, () => hex("#d0d3d8"), 19, 0, 1); });
      mb.withT(mT(s * 5.9, cy - 2.05, -5.2), () => slathe(mb, [[2.5, 0.55], [3.1, 0.4], [3.85, 0.0]], 40, () => hex("#70747a"), 19, 0, 1));
      q2([s * 0.8, cy + 0.45, 17.0], [s * 6.4, cy + 0.9, 20.8], [s * 6.4, cy + 0.9, 22.0], [s * 0.8, cy + 0.45, 21.4], grey, 1);
      q2([s * 1.2, cy + 0.63, 20.6], [s * 6.2, cy + 1.02, 21.5], [s * 6.2, cy + 1.02, 21.62], [s * 1.2, cy + 0.63, 20.75], hex("#b8bdc3"), 1);
    }
    const tdk     = [tail[0] * 0.55, tail[1] * 0.55, tail[2] * 0.55]; for (const x of [-0.145, 0.145]) q2([x, cy + 1.7, 20.0], [x, cy + 1.7, 20.16], [x, cy + 7.8, 21.6], [x, cy + 7.8, 21.44], tdk, 1);
    mb.withT(mT(0, cy + 0.15, 22.15), () => mb.lathe([[0.0, 0.22], [0.14, 0.0]], 10, () => dk, 1, 0, 1));
    mb.cb(0, cy + R + 0.12, -6, 0.05, 0.26, 0.42, W, 1); mb.cb(0, cy + R + 0.1, 5, 0.05, 0.2, 0.35, W, 1); mb.cb(0, cy - R - 0.1, -9, 0.05, 0.22, 0.35, W, 1);
    const bl = w.addTex("blob", () => drawSign("blob"), true); bl.mb.withT(xf, () => bl.mb.quad([-18, 0.06, -20], [18, 0.06, -20], [18, 0.06, 22], [-18, 0.06, 22], [1, 1, 1], 14));
  });
}
function buildVehicle(mb    , kind        , xf     ) {
  const dk = hex("#222"); const wheel = (x        , z        , r = 0.4) => mb.withT(mT(x, r, z), () => mb.withT(mRY(Math.PI / 2), () => mb.lathe([[-0.18, r], [0.18, r]], 18, () => dk, 0)));
  mb.withT(xf, () => {
    if (kind === "tug") { mb.cb(0, 0.7, 0, 1.6, 0.9, 3, hex("#e6e2d6"), 1); mb.cb(0, 1.5, 0.6, 1.4, 0.8, 1.2, hex("#3a3d44"), 1); wheel(-0.8, -1, 0.35); wheel(0.8, -1, 0.35); wheel(-0.8, 1, 0.35); wheel(0.8, 1, 0.35); }
    else if (kind === "cart") { mb.cb(0, 0.6, 0, 1.6, 0.25, 3, hex("#8a8f96"), 19); mb.cb(0, 1.3, 0, 1.5, 1.2, 2.8, hex("#5a6068"), 18); wheel(-0.7, -1, 0.25); wheel(0.7, -1, 0.25); wheel(-0.7, 1, 0.25); wheel(0.7, 1, 0.25); }
    else if (kind === "belt") { mb.cb(0, 0.8, 0, 2, 1, 5, hex("#e6e2d6"), 1); mb.withT(mC(mT(0, 2.0, 0.5), mRX(0.32)), () => mb.cb(0, 0, 0, 0.9, 0.2, 8, dk, 0)); wheel(-0.9, -1.8); wheel(0.9, -1.8); wheel(-0.9, 1.8); wheel(0.9, 1.8); }
    else if (kind === "fuel") { mb.cb(0, 1.6, -3.2, 2.4, 2.2, 2, hex("#f0f0f0"), 1); mb.lathe([[-2, 1.15], [3.5, 1.15]], 14, () => hex("#e8e8e8"), 19, 2.1, 1); mb.cb(0, 0.6, 0, 2.2, 0.4, 9, dk, 0); for (const z of [-3, 1.5, 3]) { wheel(-1.1, z, 0.5); wheel(1.1, z, 0.5); } mb.cb(0, 2.1, -3.1, 2.42, 0.3, 2.02, hex("#d62828"), 1); }
    else if (kind === "cater") { mb.cb(0, 1.4, -2.6, 2.3, 1.8, 1.8, hex("#ececec"), 1); mb.cb(0, 3.6, 1, 2.4, 2.6, 5, hex("#f4f4f4"), 1); mb.cb(0, 0.9, 1, 2.2, 0.6, 5.2, hex("#666"), 19); wheel(-1.1, -2.4, 0.5); wheel(1.1, -2.4, 0.5); wheel(-1.1, 2.5, 0.5); wheel(1.1, 2.5, 0.5); }
    else if (kind === "bus") { const wt = hex("#f2f4f6"), bl = hex("#1b3f94"), gs = hex("#1d2a36"), bk = hex("#1a1c1f"); mb.cb(0, 1.6, 0, 2.9, 2.4, 11.7, wt, 1); mb.cb(0, 2.87, 0, 2.72, 0.14, 11.4, wt, 1); mb.cb(0, 2.98, 0, 2.3, 0.1, 10.9, wt, 1); mb.cb(0, 3.12, 1.5, 1.6, 0.22, 2.6, hex("#d5d9de"), 19); mb.cb(0, 2.05, 0, 2.94, 1.15, 10.6, gs, 1); for (let z = -4.5; z <= 4.6; z += 1.5) mb.cb(0, 2.05, z, 2.97, 1.15, 0.12, wt, 1); mb.cb(0, 0.65, 0, 2.96, 0.5, 11.75, bl, 1); mb.cb(0, 1.42, 0, 2.97, 0.14, 11.72, hex("#f5c518"), 1); for (const z of [-3.2, 1.8]) { mb.cb(1.47, 1.55, z, 0.04, 2.2, 1.3, gs, 1); mb.cb(1.48, 1.55, z, 0.05, 2.2, 0.05, hex("#c9cdd2"), 19); } mb.cb(0, 2.0, -5.86, 2.6, 1.4, 0.06, gs, 1); mb.cb(0, 2.15, 5.86, 2.3, 1.0, 0.06, gs, 1); mb.cb(0, 2.62, -5.89, 1.8, 0.22, 0.05, hex("#ffb400"), 8); for (const s of [-1, 1]) { mb.cb(s * 1.0, 0.95, -5.88, 0.5, 0.22, 0.06, hex("#fff6d8"), 8); mb.cb(s * 1.33, 0.95, -5.88, 0.16, 0.18, 0.06, hex("#ff9a00"), 8); mb.cb(s * 1.2, 1.15, 5.88, 0.32, 0.5, 0.06, hex("#ff1a1a"), 8); mb.cb(s * 1.62, 2.2, -5.6, 0.1, 0.42, 0.16, bk, 1); for (const z of [-4, 4]) mb.cb(s * 1.46, 0.62, z, 0.06, 0.9, 1.45, bk, 1); } mb.cb(0, 0.42, -5.98, 2.96, 0.3, 0.2, bk, 1); mb.cb(0, 0.42, 5.98, 2.96, 0.3, 0.2, bk, 1); for (const z of [-4, 4]) { wheel(-1.4, z, 0.5); wheel(1.4, z, 0.5); } }
    else if (kind === "deice") { mb.cb(0, 1.5, -3, 2.5, 2, 2, hex("#f08a00"), 1); mb.cb(0, 1.6, 1, 2.5, 2, 5, hex("#f08a00"), 1); mb.cb(0, 0.6, 0, 2.4, 0.4, 8, dk, 0); mb.withT(mC(mT(0, 2.6, 1), mRX(-0.7)), () => mb.cb(0, 0, -3, 0.4, 0.4, 6, hex("#ddd"), 19)); mb.cb(0, 6.6, -3.6, 1.4, 1.1, 1.4, hex("#f0f0f0"), 1); for (const z of [-3, 2.5]) { wheel(-1.2, z, 0.55); wheel(1.2, z, 0.55); } }
    else if (kind === "plow") { mb.cb(0, 2, 0, 2.6, 2.6, 4, hex("#f07b00"), 1); mb.cb(0, 1.4, 4, 2.6, 1.8, 4, hex("#f07b00"), 1); mb.withT(mC(mT(0, 0.9, -3), mRY(0.3)), () => mb.cb(0, 0, 0, 6, 1.4, 0.3, hex("#f5c518"), 1)); mb.cb(0, 3.45, 0, 1.2, 0.2, 0.6, hex("#ff9a00"), 8); for (const z of [-1, 4.8]) { wheel(-1.3, z, 0.7); wheel(1.3, z, 0.7); } }
    else if (kind === "follow") { mb.cb(0, 0.8, 0, 1.9, 0.8, 4.6, hex("#c9e31a"), 1); mb.cb(0, 1.5, 0.3, 1.7, 0.7, 2.6, hex("#20262e"), 1); mb.cb(0, 1.95, 0.3, 1.2, 0.15, 0.3, hex("#ff9a00"), 8); wheel(-0.85, -1.5, 0.35); wheel(0.85, -1.5, 0.35); wheel(-0.85, 1.5, 0.35); wheel(0.85, 1.5, 0.35); }
    else if (kind === "car") { const r = Math.random(); const col = r < 0.3 ? hex("#e8e8e8") : r < 0.5 ? hex("#20232a") : r < 0.65 ? hex("#9aa0a8") : r < 0.75 ? hex("#2b4c8c") : r < 0.85 ? hex("#8a1f1f") : hex("#5a6b4a"); const gl2 = hex("#1a232c");
      const sec = [[-2.2, 0.32, 0.62, 0.8], [-2.05, 0.3, 0.86, 0.86], [-1.0, 0.3, 0.92, 0.9], [1.6, 0.3, 0.95, 0.9], [2.15, 0.32, 0.8, 0.86], [2.25, 0.36, 0.62, 0.8]];
      for (let i = 0; i < sec.length - 1; i++) { const [za, ya0, ya1, wa] = sec[i], [zb, yb0, yb1, wb] = sec[i + 1]; mb.quad([-wa, ya1, za], [wa, ya1, za], [wb, yb1, zb], [-wb, yb1, zb], col, 1); for (const sd of [-1, 1]) mb.quad([sd * wa, ya0, za], [sd * wb, yb0, zb], [sd * wb, yb1, zb], [sd * wa, ya1, za], col, 1); }
      mb.quad([-0.8, 0.32, -2.2], [0.8, 0.32, -2.2], [0.8, 0.62, -2.2], [-0.8, 0.62, -2.2], col, 1); mb.quad([-0.8, 0.36, 2.25], [0.8, 0.36, 2.25], [0.8, 0.62, 2.25], [-0.8, 0.62, 2.25], col, 1);
      const cb0 = 0.92, cTop = 1.42; const ca = -1.0, cb = 1.5, ta = -0.25, tb = 1.05, wb2 = 0.86, wt = 0.68;
      mb.quad([-wb2, cb0, ca], [wb2, cb0, ca], [wt, cTop, ta], [-wt, cTop, ta], gl2, 1); mb.quad([-wt, cTop, tb], [wt, cTop, tb], [wb2, cb0, cb], [-wb2, cb0, cb], gl2, 1); mb.quad([-wt, cTop, ta], [wt, cTop, ta], [wt, cTop, tb], [-wt, cTop, tb], col, 1);
      for (const sd of [-1, 1]) { mb.quad([sd * wb2, cb0, ca], [sd * wb2, cb0, cb], [sd * wt, cTop, tb], [sd * wt, cTop, ta], gl2, 1); mb.quad([sd * (wb2 + 0.005), cb0, 0.25], [sd * (wb2 + 0.005), cb0, 0.32], [sd * (wt + 0.005), cTop, 0.32], [sd * (wt + 0.005), cTop, 0.25], col, 1); }
      for (const sd of [-1, 1]) { mb.cb(sd * 0.58, 0.68, -2.21, 0.32, 0.1, 0.03, [1.8, 1.8, 1.7], 8); mb.cb(sd * 0.6, 0.7, 2.26, 0.3, 0.1, 0.03, [1.6, 0.15, 0.1], 8); }
      mb.cb(0, 0.45, -2.22, 0.9, 0.12, 0.03, hex("#111"), 1);
      wheel(-0.86, -1.35, 0.33); wheel(0.86, -1.35, 0.33); wheel(-0.86, 1.4, 0.33); wheel(0.86, 1.4, 0.33); }
    else if (kind === "cone") { mb.withT(mT(0, 0, 0), () => mb.cb(0, 0.02, 0, 0.4, 0.04, 0.4, hex("#f05a22"), 0)); mb.tube([0, 0, 0], [0, 0.7, 0], 0.15, 6, hex("#f05a22"), 0); }
  });
}
function buildShip(mb    , kind        ) {
  const hull = (L        , B        , D        , col    , deck    ) => {
    const out             = [[-L / 2, -B / 2], [L * 0.25, -B / 2], [L / 2, 0], [L * 0.25, B / 2], [-L / 2, B / 2]];
    const P = (i        , y        , s        )     => [out[i][1] * s, y, out[i][0] * (s < 1 ? 0.97 : 1)];
    for (let i = 0; i < out.length; i++) { const j = (i + 1) % out.length; mb.quad(P(i, 0, 0.6), P(j, 0, 0.6), P(j, D, 1), P(i, D, 1), col, 1); }
    mb.tri(P(0, D, 1), P(1, D, 1), P(2, D, 1), deck, 0); mb.tri(P(0, D, 1), P(2, D, 1), P(3, D, 1), deck, 0); mb.tri(P(0, D, 1), P(3, D, 1), P(4, D, 1), deck, 0);
    for (let i = 0; i < out.length; i++) { const j = (i + 1) % out.length; mb.quad(P(i, 0.8, 0.86), P(j, 0.8, 0.86), P(j, 1.2, 0.9), P(i, 1.2, 0.9), hex("#7a1c1c"), 0); }
  };
  if (kind === "cargo") {
    hull(140, 22, 9, hex("#1d2d44"), hex("#7a3b2a")); const r = rnd(4); const cols = ["#b03a2e", "#1f6fb2", "#e2a12b", "#3a7d44", "#d8d8d8", "#7a3fa0", "#c45a1a"];
    for (let z = -30; z < 50; z += 6.5) for (let x = -9; x < 9; x += 2.5) { const h = 1 + Math.floor(r() * 4); for (let k = 0; k < h; k++) mb.cb(x, 9 + 1.3 + k * 2.6, z, 2.4, 2.55, 6.1, hex(cols[Math.floor(r() * cols.length)]), 0); }
    mb.cb(0, 17, -58, 20, 16, 10, hex("#f2f2f2"), 1); mb.cb(0, 25.5, -58, 22, 1.2, 6, hex("#f2f2f2"), 1); mb.cb(0, 22, -64, 4, 8, 4, hex("#202020"), 0); mb.cb(0, 21, -54, 19, 1.4, 0.4, hex("#1a2430"), 1);
  } else if (kind === "trawler") {
    hull(60, 13, 6, hex("#1f4f9a"), hex("#c9c9c9")); mb.cb(0, 10, 12, 10, 8, 14, hex("#f4f4f4"), 1); mb.cb(0, 14.5, 14, 10.5, 1.2, 8, hex("#1a2430"), 1); mb.cb(0, 13, -24, 12, 7, 1, hex("#e8a01a"), 1);
    mb.tube([0, 6, 22], [0, 24, 22], 0.3, 6, hex("#ddd"), 19); mb.tube([0, 6, -10], [0, 18, -10], 0.3, 6, hex("#ddd"), 19); mb.cb(0, 18, 14, 4, 0.3, 0.6, hex("#333"), 0);
  } else if (kind === "coast") {
    hull(90, 16, 8, hex("#9aa2a8"), hex("#6d747a")); mb.cb(0, 13, 8, 12, 10, 30, hex("#e9ecee"), 1); mb.cb(0, 17, 18, 12.4, 1.4, 8, hex("#1a2430"), 1); mb.cb(0, 21, 6, 3, 6, 3, hex("#d8dadc"), 1);
    for (const s of [-1, 1]) { mb.quad([s * 8.05, 1, 22], [s * 8.05, 1, 28], [s * 8.05, 8, 18], [s * 8.05, 8, 12], hex("#c8102e"), 8); mb.quad([s * 8.06, 1, 28], [s * 8.06, 1, 30], [s * 8.06, 8, 20], [s * 8.06, 8, 18], hex("#ffffff"), 8); mb.quad([s * 8.07, 1, 30], [s * 8.07, 1, 33], [s * 8.07, 8, 23], [s * 8.07, 8, 20], hex("#003897"), 8); }
    mb.cb(0, 9, -32, 14, 1, 20, hex("#5c6368"), 0); mb.cb(0, 9.2, -32, 2, 0.1, 2, hex("#f5c518"), 8);
  } else {
    hull(30, 7, 3.5, hex("#f4f4f4"), hex("#9b7a55")); mb.cb(0, 5.5, 3, 6, 4, 12, hex("#f4f4f4"), 1); mb.cb(0, 6.5, 3, 6.1, 1.6, 11, hex("#1a2430"), 1); mb.cb(0, 7.8, 3, 6.5, 0.3, 13, hex("#1b6fb8"), 1);
  }
}


function seatRow(w       , x        , y        , z        , n        , ry        , col     = C.seat) {
  w.mb.withT(mC(mT(x, y, z), mRY(ry)), () => {
    w.mb.box(-n * 0.3 - 0.1, 0, -0.35, n * 0.3 + 0.1, 0.05, 0.35, C.steel, 19);
    for (let i = 0; i < n; i++) { const sx = -n * 0.3 + 0.3 + i * 0.6; w.mb.box(sx - 0.27, 0.42, -0.25, sx + 0.27, 0.5, 0.25, col, 1); w.mb.withT(mC(mT(sx, 0.75, 0.27), mRX(-0.15)), () => w.mb.box(-0.27, -0.3, -0.04, 0.27, 0.32, 0.04, col, 1)); w.mb.box(sx - 0.02, 0.05, -0.02, sx + 0.02, 0.42, 0.02, C.steel, 19); }
  });
  for (let i = 0; i < n; i++) { const sx = -n * 0.3 + 0.3 + i * 0.6; const cs = Math.cos(ry), sn = Math.sin(ry); w.seats.push({ x: x + cs * sx, y, z: z - sn * sx, ry }); }
  const cs = Math.abs(Math.cos(ry)); const hx = cs > 0.5 ? n * 0.3 : 0.4, hz = cs > 0.5 ? 0.4 : n * 0.3; w.col(x - hx, z - hz, x + hx, z + hz, y, y + 0.9);
}
function stanchions(w       , pts            , y        ) {
  for (let i = 0; i < pts.length; i++) { const [x, z] = pts[i]; w.mb.cylY(x, z, y, y + 0.97, 0.032, 8, hex("#c9ced3"), 19); w.mb.cylY(x, z, y, y + 0.03, 0.17, 12, hex("#9aa0a6"), 19); w.mb.cylY(x, z, y + 0.9, y + 0.99, 0.045, 8, hex("#2a2c30"), 19); if (i > 0) { const [px, pz] = pts[i - 1]; const dx = x - px, dz = z - pz, L = Math.hypot(dx, dz) || 1; const nx = -dz / L * 0.004, nz = dx / L * 0.004; for (const s of [-1, 1]) { w.mb.quad([px + nx * s, y + 0.83, pz + nz * s], [x + nx * s, y + 0.83, z + nz * s], [x + nx * s, y + 0.93, z + nz * s], [px + nx * s, y + 0.93, pz + nz * s], hex("#1c2440"), 0); w.mb.quad([px + nx * s * 1.2, y + 0.865, pz + nz * s * 1.2], [x + nx * s * 1.2, y + 0.865, z + nz * s * 1.2], [x + nx * s * 1.2, y + 0.895, z + nz * s * 1.2], [px + nx * s * 1.2, y + 0.895, pz + nz * s * 1.2], hex("#c8102e"), 0); } } }
}
function boardUnit(w       , kind        , x        , y        , z        , face        , s = 1) {
  const tall = kind === "boardT"; const bw = (tall ? 1.5 : 3.4) * s, bh = (tall ? 2.75 : 2.1) * s;
  const d = 0.12; const fx = face === "e" || face === "w";
  const off = face === "s" ? d / 2 + 0.01 : face === "n" ? -d / 2 - 0.01 : face === "e" ? d / 2 + 0.01 : -d / 2 - 0.01;
  if (fx) w.mb.cb(x, y, z, d, bh + 0.12, bw + 0.12, C.black, 1); else w.mb.cb(x, y, z, bw + 0.12, bh + 0.12, d, C.black, 1);
  w.panel(kind, () => cnv(tall ? 512 : 1024, tall ? 1024 : 640)[0], fx ? x + off : x, y, fx ? z : z + off, bw, bh, face);
  const back = face === "s" ? "n" : face === "n" ? "s" : face === "e" ? "w" : "e"; w.panel(kind, () => cnv(tall ? 512 : 1024, tall ? 1024 : 640)[0], fx ? x - off : x, y, fx ? z : z - off, bw, bh, back);
  w.mb.cb(x - (fx ? 0 : bw * 0.35), y + bh / 2 + 1.5, z - (fx ? bw * 0.35 : 0), 0.05, 3, 0.05, C.steel, 19); w.mb.cb(x + (fx ? 0 : bw * 0.35), y + bh / 2 + 1.5, z + (fx ? bw * 0.35 : 0), 0.05, 3, 0.05, C.steel, 19);
  w.boardSpots.push([x, y, z]);
}
function alarmPoint(w       , x        , y        , z        , face        ) {
  const o = 0.06; const px = face === "e" ? x + o : face === "w" ? x - o : x, pz = face === "s" ? z + o : face === "n" ? z - o : z;
  w.mb.cb(px, y + 1.4, pz, face === "e" || face === "w" ? 0.1 : 0.16, 0.16, face === "e" || face === "w" ? 0.16 : 0.1, hex("#d01818"), 1);
  w.mb.cb(px + (face === "e" ? 0.05 : face === "w" ? -0.05 : 0), y + 1.4, pz + (face === "s" ? 0.05 : face === "n" ? -0.05 : 0), face === "e" || face === "w" ? 0.02 : 0.09, 0.09, face === "e" || face === "w" ? 0.09 : 0.02, hex("#f4f4f4"), 0);
  w.mb.cb(px, y + 2.4, pz, 0.18, 0.18, 0.18, hex("#c01010"), 1); w.strobes.push([px, y + 2.4, pz]); w.alarms.push([px, y + 1.4, pz]);
}
function ceilLights(w       , x0        , z0        , x1        , z1        , y        , stepX = 6) {
  for (let x = x0 + stepX / 2; x < x1; x += stepX) w.mb.box(x - 0.12, y - 0.05, z0 + 1, x + 0.12, y, z1 - 1, hex("#fffbea"), 8);
}
function interiorBox(w       , x0        , z0        , x1        , z1        , y        , h        , floorCol    , floorMat        , name        , ceil = true) {
  w.flat(x0, z0, x1, z1, y + 0.02, floorCol, IN + floorMat, name); if (ceil) { w.mb.quad([x0, y + h, z0], [x1, y + h, z0], [x1, y + h, z1], [x0, y + h, z1], C.ceil, IN); ceilLights(w, x0, z0, x1, z1, y + h - 0.01); }
  w.areas.push({ name, x0, z0, x1, z1, y });
}

function buildShop(w       , name        , sty        , x0        , z0        , x1        , z1        , face        , y        , sign        , skipW = "") {
  const h = 4.2; const H = 5.6; const r = rnd(name.length * 31 + Math.floor(x0));
  const ix = face === "n" || face === "s";
  const fz = face === "n" ? z0 : face === "s" ? z1 : 0, fx = face === "w" ? x0 : face === "e" ? x1 : 0;
  const wallC = sty === "lagoon" ? hex("#3b3d40") : sty === "elda" ? hex("#4a4642") : sty === "trattoria" ? hex("#7a2420") : hex("#ececea");
  const floorC = sty === "elko" ? hex("#c4c3bf") : sty === "elda" ? hex("#b48a5e") : sty === "trattoria" ? hex("#8a6a4a") : sty === "hurra" ? hex("#2f5fb3") : sty === "lagoon" ? hex("#4a4b4e") : sty === "rammo" || sty === "norður" ? hex("#8a6a4a") : hex("#d9d6d0");
  w.flat(x0, z0, x1, z1, y + 0.05, floorC, IN + (sty === "rammo" || sty === "norður" || sty === "elda" || sty === "trattoria" ? 3 : sty === "hurra" ? 0 : 2), "-");
  // walls except front
  if (face !== "n") w.solid(x0, y, z0 - 0.2, x1, y + H, z0, wallC, IN); if (face !== "s" && skipW.indexOf("s") < 0) w.solid(x0, y, z1, x1, y + H, z1 + 0.2, wallC, IN);
  if (face !== "w") w.solid(x0 - 0.2, y, z0, x0, y + H, z1, wallC, IN); if (face !== "e") w.solid(x1, y, z0, x1 + 0.2, y + H, z1, wallC, IN);
  // ceiling
  const ceilC = sty === "rammo" ? hex("#a77b50") : sty === "elda" ? hex("#5a5550") : sty === "lagoon" || sty === "elko" || sty === "point" ? hex("#202226") : C.ceil;
  w.mb.quad([x0, y + H, z0], [x1, y + H, z0], [x1, y + H, z1], [x0, y + H, z1], ceilC, IN);
  if (sty === "rammo") for (let i = 0; i < 30; i++) { const t = i / 30; if (ix) w.mb.box(x0 + t * (x1 - x0), y + H - 0.6, z0, x0 + t * (x1 - x0) + 0.08, y + H, z1, hex("#b98a58"), IN); else w.mb.box(x0, y + H - 0.6, z0 + t * (z1 - z0), x1, y + H, z0 + t * (z1 - z0) + 0.08, hex("#b98a58"), IN); }
  ceilLights(w, x0, z0, x1, z1, y + H - 0.02, 3);
  // fascia
  const fasC = sty === "bakad" ? hex("#3a2a1e") : sty === "point" ? hex("#0f5a63") : hex("#1d1f22");
  if (ix) w.mb.box(x0, y + h, fz - 0.3, x1, y + H, fz + 0.3, fasC, IN); else w.mb.box(fx - 0.3, y + h, z0, fx + 0.3, y + H, z1, fasC, IN);
  const sl = Math.min(8, (ix ? x1 - x0 : z1 - z0) * 0.7);
  const so = face === "n" ? -0.32 : face === "s" ? 0.32 : face === "w" ? -0.32 : 0.32;
  void sl; const fw = (ix ? x1 - x0 : z1 - z0) - 0.5, fh = H - h - 0.12; w.panel("shop_" + name, () => drawShopSign(sign + "|" + sty, fw / fh), ix ? (x0 + x1) / 2 : fx + so, y + (h + H) / 2, ix ? fz + so : (z0 + z1) / 2, fw, fh, face);
  // contents
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, wx = x1 - x0, wz = z1 - z0;
  const stockWall = (ax        , az        , bx        , bz        , nx        , nz        , cols          , hh        , unitC    ) => {
    const alongX = Math.abs(bx - ax) > Math.abs(bz - az); const L0 = alongX ? Math.min(ax, bx) : Math.min(az, bz); const L1 = alongX ? Math.max(ax, bx) : Math.max(az, bz); const wpos = alongX ? az : ax; const dn = alongX ? nz : nx;
    const bx3 = (l0        , l1        , d0        , d1        , y0        , y1        , c    , m        ) => { const p0 = wpos + dn * d0, p1 = wpos + dn * d1; const q0 = Math.min(p0, p1), q1 = Math.max(p0, p1); if (alongX) w.mb.box(l0, y0, q0, l1, y1, q1, c, m); else w.mb.box(q0, y0, l0, q1, y1, l1, c, m); };
    bx3(L0, L1, 0, 0.06, y, y + hh, unitC, IN);
    bx3(L0, L1, 0, 0.5, y, y + 0.25, unitC, IN);
    const ns = Math.max(3, Math.floor((hh - 0.4) / 0.42));
    for (let s = 0; s < ns; s++) { const sy = y + 0.25 + s * ((hh - 0.35) / ns); bx3(L0, L1, 0.06, 0.46, sy - 0.03, sy, hex("#f4f2ee"), IN + 1);
      let l = L0 + 0.05; while (l < L1 - 0.2) { const pw = 0.12 + r() * 0.28; const ph = 0.14 + r() * 0.24; const c = hex(cols[Math.floor(r() * cols.length)]); const sh = 0.85 + r() * 0.3; if (r() > 0.1) bx3(l, Math.min(L1 - 0.05, l + pw), 0.1, 0.38 + r() * 0.06, sy, sy + ph, [c[0] * sh, c[1] * sh, c[2] * sh], IN + 1); l += pw + 0.03; } }
    for (let l = L0; l <= L1 + 0.01; l += 1.2) bx3(l - 0.03, l + 0.03, 0, 0.48, y, y + hh, unitC, IN + 19);
    bx3(L0, L1, 0.0, 0.12, y + hh, y + hh + 0.06, [1, 0.92, 0.78], 8);
  };
  const shelfAlong = (n        , cols          , hh = 2.2) => {
    void n; const unitC     = sty === "rammo" || sty === "norður" || sty === "hurra" ? hex("#9a7550") : sty === "elko" || sty === "eyes" ? hex("#2a2c30") : hex("#e9e6e0");
    const fr = 1.6;
    if (face === "s") { stockWall(x0 + 0.3, z0 + 0.05, x1 - 0.3, z0 + 0.05, 0, 1, cols, hh, unitC); stockWall(x0 + 0.05, z0 + 0.6, x0 + 0.05, z1 - fr, 1, 0, cols, hh, unitC); stockWall(x1 - 0.05, z0 + 0.6, x1 - 0.05, z1 - fr, -1, 0, cols, hh, unitC); }
    else if (face === "n") { stockWall(x0 + 0.3, z1 - 0.05, x1 - 0.3, z1 - 0.05, 0, -1, cols, hh, unitC); stockWall(x0 + 0.05, z0 + fr, x0 + 0.05, z1 - 0.6, 1, 0, cols, hh, unitC); stockWall(x1 - 0.05, z0 + fr, x1 - 0.05, z1 - 0.6, -1, 0, cols, hh, unitC); }
    else if (face === "e") { stockWall(x0 + 0.05, z0 + 0.3, x0 + 0.05, z1 - 0.3, 1, 0, cols, hh, unitC); stockWall(x0 + 0.6, z0 + 0.05, x1 - fr, z0 + 0.05, 0, 1, cols, hh, unitC); stockWall(x0 + 0.6, z1 - 0.05, x1 - fr, z1 - 0.05, 0, -1, cols, hh, unitC); }
    else { stockWall(x1 - 0.05, z0 + 0.3, x1 - 0.05, z1 - 0.3, -1, 0, cols, hh, unitC); stockWall(x0 + fr, z0 + 0.05, x1 - 0.6, z0 + 0.05, 0, 1, cols, hh, unitC); stockWall(x0 + fr, z1 - 0.05, x1 - 0.6, z1 - 0.05, 0, -1, cols, hh, unitC); }
    // free-standing gondola (double-sided) deeper in the shop
    if (ix) { const gz = face === "s" ? z0 + (z1 - z0) * 0.35 : z1 - (z1 - z0) * 0.35; const gx0 = x0 + 2.2, gx1 = x1 - 2.2; if (gx1 - gx0 > 2) { stockWall(gx0, gz, gx1, gz, 0, 1, cols, 1.5, unitC); stockWall(gx0, gz, gx1, gz, 0, -1, cols, 1.5, unitC); w.col(gx0, gz - 0.5, gx1, gz + 0.5, y, y + 1.6); } }
  };
  if (sty === "duty") {
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const gx = x0 + 4 + i * (wx - 8) / 5, gz = z0 + 5 + j * (wz - 10) / 3; w.solid(gx - 1.6, y, gz - 0.5, gx + 1.6, y + 1.7, gz + 0.5, hex("#c8102e"), IN + 1); for (let s = 0; s < 3; s++) for (let k = 0; k < 8; k++) { const c = ["#2b5a2e", "#7a3b12", "#d8c27a", "#f2f2f2", "#5a1a2a", "#1d3a6e"][Math.floor(r() * 6)]; w.mb.box(gx - 1.5 + k * 0.38, y + 0.25 + s * 0.5, gz - 0.56, gx - 1.24 + k * 0.38, y + 0.6 + s * 0.5, gz + 0.56, hex(c), IN + 1); } }
    for (let i = 0; i < 4; i++) w.panel("dutysign", () => drawSign("text", "ÍSLAND Duty Free|#c8102e|#ffffff|Brottfararverslun"), x0 + 8 + i * (wx - 16) / 3, y + 4.6, cz, 4, 0.7, "e");
  } else if (sty === "lagoon") {
    w.solid(cx - 1.6, y, cz - 0.8, cx + 1.6, y + 0.9, cz + 0.8, hex("#5a5c60"), IN + 12); for (let k = 0; k < 8; k++) w.mb.box(cx - 1.4 + k * 0.38, y + 0.9, cz - 0.15, cx - 1.18 + k * 0.38, y + 1.15, cz + 0.15, hex("#e8f4f8"), IN + 1);
    w.mb.box(ix ? x0 + 0.3 : x0, y + 2.4, ix ? (face === "n" ? z1 - 0.3 : z0) : z0 + 0.3, ix ? x1 - 0.3 : x0 + 0.3, y + 2.5, ix ? (face === "n" ? z1 : z0 + 0.3) : z1 - 0.3, hex("#5fd0ff"), 8);
  } else if (sty === "hurra") {
    for (let i = 0; i < 3; i++) { const rx = x0 + 2 + i * (wx - 4) / 2; w.mb.box(rx - 1, y + 1.7, cz - 0.02, rx + 1, y + 1.74, cz + 0.02, C.steel, 19); for (let k = 0; k < 9; k++) w.mb.box(rx - 0.95 + k * 0.21, y + 0.8, cz - 0.25, rx - 0.8 + k * 0.21, y + 1.68, cz + 0.25, hex(["#1b2a6b", "#111", "#f2f2f2", "#2f6fd6"][k % 4]), IN); }
    w.solid(cx - 1.5, y, cz + 1.2, cx + 1.5, y + 0.45, cz + 2, hex("#c9a77c"), IN + 1);
  } else if (sty === "rammo" || sty === "norður") {
    const cols = sty === "rammo" ? ["#e9e2d0", "#7a6a55", "#3a3a3a", "#c9b79a", "#8a2a2a"] : ["#1b1b1b", "#c8102e", "#1f4f9a", "#f2f2f2", "#3e6b4a", "#f5c518"];
    shelfAlong(9, cols); for (let i = 0; i < 2; i++) { const tx = x0 + wx * (0.3 + i * 0.4); w.solid(tx - 1.3, y, cz - 0.7, tx + 1.3, y + 0.9, cz + 0.7, hex("#b88a5a"), IN + 1); for (let k = 0; k < 6; k++) w.mb.box(tx - 1.2 + k * 0.4, y + 0.9, cz - 0.5, tx - 0.9 + k * 0.4, y + 1.05, cz + 0.5, hex(cols[k % cols.length]), IN); }
  } else if (sty === "eyes") {
    shelfAlong(12, ["#111", "#7a4a2a", "#c0c0c0", "#2a2a2a"]); w.solid(cx - 1, y, cz - 0.5, cx + 1, y + 1.0, cz + 0.5, hex("#f4f4f4"), IN + 1);
    for (let i = 0; i < 5; i++) w.mb.box(x0 + 1 + i * (wx - 2) / 4, y + 4.0, cz - 0.02, x0 + 1.6 + i * (wx - 2) / 4, y + 4.05, cz + 0.02, hex("#ffffff"), 8);
  } else if (sty === "elko") {
    shelfAlong(10, ["#111", "#222", "#3a3a3a", "#e8e8e8", "#2a6bd1"]); if (false) for (let i = 0; i < 2; i++) { const tx = x0 + wx * (0.3 + i * 0.4); w.solid(tx - 0.6, y, cz - 1.2, tx + 0.6, y + 1.5, cz + 1.2, hex("#2a2c30"), IN + 1); for (let k = 0; k < 4; k++) w.mb.box(tx - 0.62, y + 0.4 + k * 0.28, cz - 1.1, tx + 0.62, y + 0.55 + k * 0.28, cz + 1.1, hex(["#e8e8e8", "#111", "#2a6bd1", "#c0c0c0"][k]), IN + 1); }
  } else if (sty === "penninn") {
    shelfAlong(14, ["#c8102e", "#1f4f9a", "#f5c518", "#3e6b4a", "#f2f2f2", "#111111", "#e07a1f"]); for (let i = 0; i < 2; i++) { const tx = x0 + wx * (0.3 + i * 0.4); w.solid(tx - 1.2, y, cz - 0.6, tx + 1.2, y + 0.9, cz + 0.6, hex("#7b5a3c"), IN + 1); for (let k = 0; k < 10; k++) w.mb.box(tx - 1.1 + k * 0.22, y + 0.9, cz - 0.4, tx - 0.92 + k * 0.22, y + 0.95, cz + 0.4, hex(["#c8102e", "#1f4f9a", "#f5c518", "#f2f2f2"][k % 4]), IN); }
  } else if (sty === "point" || sty === "elda" || sty === "trattoria" || sty === "jomf") {
    // counter + fridges + tables
    if (ix) { const bz = face === "s" ? z0 + 0.3 : z1 - 1.0; for (let k = 0; k < Math.floor(wx / 1.4); k++) { w.mb.box(x0 + 0.4 + k * 1.4, y, bz, x0 + 1.7 + k * 1.4, y + 2.1, bz + 0.7, hex("#dfe6ea"), IN + 1); w.mb.box(x0 + 0.5 + k * 1.4, y + 0.2, face === "s" ? bz + 0.71 : bz - 0.01, x0 + 1.6 + k * 1.4, y + 2.0, face === "s" ? bz + 0.72 : bz, sty === "elda" ? [1.5, 1.42, 1.25] : hex("#9fd8ff"), 8); if (sty === "elda") for (let s = 0; s < 4; s++) for (let q = 0; q < 5; q++) w.mb.box(x0 + 0.55 + k * 1.4 + q * 0.21, y + 0.35 + s * 0.45, face === "s" ? bz + 0.72 : bz - 0.03, x0 + 0.71 + k * 1.4 + q * 0.21, y + 0.52 + s * 0.45, face === "s" ? bz + 0.74 : bz - 0.01, hex(["#e8502a", "#6aa83a", "#f2c14e", "#f4ead2", "#b5332a"][(s + q + k) % 5]), 8); } const cz2 = (z0 + z1) / 2 + (face === "s" ? -0.5 : 0.5); w.solid(x0 + 1, y, cz2 - 0.5, x1 - 1, y + 1.05, cz2 + 0.5, sty === "trattoria" ? hex("#7a2420") : hex("#3a3632"), IN + 1); w.mb.box(x0 + 1, y + 1.05, cz2 - 0.55, x1 - 1, y + 1.1, cz2 + 0.55, hex("#d8d2c8"), IN + 1); }
    else { const bx = face === "e" ? x0 + 0.3 : x1 - 1.0; for (let k = 0; k < Math.floor(wz / 1.4); k++) { w.mb.box(bx, y, z0 + 0.4 + k * 1.4, bx + 0.7, y + 2.1, z0 + 1.7 + k * 1.4, hex("#dfe6ea"), IN + 1); w.mb.box(face === "e" ? bx + 0.71 : bx - 0.01, y + 0.2, z0 + 0.5 + k * 1.4, face === "e" ? bx + 0.72 : bx, y + 2.0, z0 + 1.6 + k * 1.4, hex("#9fd8ff"), 8); } const cx2 = (x0 + x1) / 2 + (face === "e" ? -0.5 : 0.5); w.solid(cx2 - 0.5, y, z0 + 1, cx2 + 0.5, y + 1.05, z1 - 1, sty === "trattoria" ? hex("#7a2420") : hex("#3a3632"), IN + 1); }
    if (sty !== "point") w.panel("menu_" + name, () => drawSign("menu", name), ix ? cx : (face === "e" ? x0 + 0.25 : x1 - 0.25), y + 3.0, ix ? (face === "s" ? z0 + 0.25 : z1 - 0.25) : cz, 3, 1.5, face);
  }
  // ---- style decor (round 5) ----
  {
    const bw3 = (l0        , l1        , d0        , d1        , y0        , y1        , col    , mat        ) => { if (face === "s") w.mb.box(l0, y0, z0 + d0, l1, y1, z0 + d1, col, mat); else if (face === "n") w.mb.box(l0, y0, z1 - d1, l1, y1, z1 - d0, col, mat); else if (face === "e") w.mb.box(x0 + d0, y0, l0, x0 + d1, y1, l1, col, mat); else w.mb.box(x1 - d1, y0, l0, x1 - d0, y1, l1, col, mat); };
    const L0 = ix ? x0 : z0, L1 = ix ? x1 : z1, LW = L1 - L0, D = ix ? z1 - z0 : x1 - x0;
    const at = (l        , d        )                   => face === "s" ? [l, z0 + d] : face === "n" ? [l, z1 - d] : face === "e" ? [x0 + d, l] : [x1 - d, l];
    const glow = (col        , k        )     => { const c0 = hex(col); return [c0[0] * k, c0[1] * k, c0[2] * k]; };
    if (sty === "elko") {
      const scr = ["#2f7bff", "#29c3ff", "#ff7a2a", "#6fd12a", "#e8f0ff", "#b04bff"];
      for (let k = 0; k < Math.floor((LW - 1.4) / 1.25); k++) { const l = L0 + 0.8 + k * 1.25; bw3(l, l + 1.1, 0.5, 0.56, y + 2.35, y + 3.0, glow(scr[k % scr.length], 1.3), 8); bw3(l - 0.03, l + 1.13, 0.47, 0.5, y + 2.32, y + 3.03, hex("#0b0b0b"), 1); }
      for (let k = 0; k < 16; k++) { const l = L0 + 0.4 + k * (LW - 0.8) / 16; bw3(l, l + 0.06, D - 2.2, D - 0.3, y + H - 0.25, y + H - 0.02, hex("#9a7550"), IN); }
      if (false) for (let i = 0; i < 3; i++) { const [px, pz] = at(L0 + LW * (0.25 + i * 0.25), D * 0.62); w.solid(px - 0.7, y, pz - 0.45, px + 0.7, y + 0.95, pz + 0.45, hex("#16181b"), IN + 1); for (let k = 0; k < 3; k++) w.mb.box(px - 0.6 + k * 0.42, y + 0.95, pz - 0.15, px - 0.26 + k * 0.42, y + 1.18, pz + 0.12, glow(scr[(i + k) % scr.length], 1.1), 8); }
    } else if (sty === "eyes") {
      for (let i = 0; i < 2; i++) { const [px, pz] = at(L0 + LW * (0.33 + i * 0.34), D * 0.6); w.solid(px - 0.9, y, pz - 0.55, px + 0.9, y + 0.85, pz + 0.55, hex("#f6f6f4"), IN + 1); for (let a = 0; a < 5; a++) for (let b = 0; b < 3; b++) { const gx = px - 0.7 + a * 0.35, gz = pz - 0.35 + b * 0.32; w.mb.box(gx, y + 0.86, gz, gx + 0.08, y + 0.9, gz + 0.05, hex("#111111"), 1); w.mb.box(gx + 0.11, y + 0.86, gz, gx + 0.19, y + 0.9, gz + 0.05, hex("#111111"), 1); } }
      for (let ring = 0; ring < 3; ring++) { const m = 0.8 + ring * 0.9; const [ax, az] = at(L0 + m, m * 0.7 + 0.6); const [bx, bz] = at(L1 - m, D - m * 0.7 - 0.6); const yy = y + H - 0.45 - ring * 0.08; const xa = Math.min(ax, bx), xb = Math.max(ax, bx), za = Math.min(az, bz), zb = Math.max(az, bz); w.mb.box(xa, yy, za, xb, yy + 0.03, za + 0.04, [1.6, 1.6, 1.6], 8); w.mb.box(xa, yy, zb - 0.04, xb, yy + 0.03, zb, [1.6, 1.6, 1.6], 8); w.mb.box(xa, yy, za, xa + 0.04, yy + 0.03, zb, [1.6, 1.6, 1.6], 8); w.mb.box(xb - 0.04, yy, za, xb, yy + 0.03, zb, [1.6, 1.6, 1.6], 8); }
    } else if (sty === "lagoon") {
      bw3(L0 + 0.5, L1 - 0.5, 0.062, 0.07, y + 0.25, y + 2.15, glow("#bfe9ff", 1.15), 8);
      bw3(L0 + LW * 0.38, L0 + LW * 0.62, 0.0, 0.75, y, y + H - 0.3, hex("#6b625a"), IN + 12);
      for (let i = 0; i < 2; i++) { const [px, pz] = at(L0 + LW * (0.28 + i * 0.44), D * 0.6); w.solid(px - 1.1, y, pz - 0.6, px + 1.1, y + 0.8, pz + 0.6, hex("#2b2c2e"), IN + 12); w.mb.box(px - 1.0, y + 0.8, pz - 0.5, px + 1.0, y + 0.83, pz + 0.5, glow("#cfefff", 1.2), 8); for (let k = 0; k < 6; k++) w.mb.box(px - 0.9 + k * 0.32, y + 0.83, pz - 0.12, px - 0.72 + k * 0.32, y + 1.02, pz + 0.12, hex("#f2f7fa"), IN + 1); }
    } else if (sty === "hurra") {
      bw3(L0 + 0.5, L1 - 0.5, 0.062, 0.07, y + 0.25, y + 2.15, glow("#fff6e8", 1.1), 8);
      for (let i = 0; i < 3; i++) { const [px, pz] = at(L0 + LW * (0.25 + i * 0.25), D * 0.72); w.solid(px - 0.45, y, pz - 0.45, px + 0.45, y + 0.5 + i * 0.25, pz + 0.45, hex("#f4f4f2"), IN + 1); w.mb.box(px - 0.18, y + 0.5 + i * 0.25, pz - 0.1, px + 0.18, y + 0.62 + i * 0.25, pz + 0.1, hex(["#1b2a6b", "#f2f2f2", "#c8102e"][i]), IN + 1); }
    } else if (sty === "rammo" || sty === "norður") {
      for (let i = 0; i < 4; i++) { const [px, pz] = at(L0 + LW * (0.2 + i * 0.2), D * 0.55); w.mb.box(px - 0.02, y + 3.2, pz - 0.02, px + 0.02, y + H, pz + 0.02, hex("#222"), 19); w.mb.box(px - 0.18, y + 3.0, pz - 0.18, px + 0.18, y + 3.25, pz + 0.18, glow("#ffcf8a", 1.4), 8); }
    } else if (sty === "elda") {
      const [px, pz] = at(face === "s" || face === "w" ? L0 + 0.9 : L1 - 0.9, D + 0.12); w.panel("elda_food_" + name, () => drawFoodBox(), px, y + 1.75, pz + (face === "s" ? 0.1 : 0), 1.3, 2.6, face);
      w.mb.box(px - (ix ? 0.75 : 0.08), y + 0.25, pz - (ix ? 0.08 : 0.75), px + (ix ? 0.75 : 0.08), y + 2.95, pz + (ix ? 0.08 : 0.75), hex("#0c0c0c"), 1);
    } else if (sty === "trattoria" || sty === "jomf") {
      for (let k = 0; k < 3; k++) { const l = L0 + LW * (0.2 + k * 0.3); const [px, pz] = at(l, 0.25); w.panel("menuB_" + name + k, () => drawMenuBright(name), px, y + 3.6, pz, 2.4, 1.2, face); }
      bw3(L0 + 0.3, L1 - 0.3, 0.2, 0.24, y + 2.2, y + H - 0.3, sty === "trattoria" ? hex("#8e2a22") : hex("#1d2a3a"), IN + 12);
      for (let i = 0; i < 6; i++) { const [px, pz] = at(L0 + 1 + i * (LW - 2) / 5, D * 0.5 + (ix ? 1.4 : 1.4)); w.mb.cylY(px, pz, y, y + 0.72, 0.03, 6, C.steel, 19); w.mb.cylY(px, pz, y + 0.72, y + 0.78, 0.2, 10, hex("#9a7550"), IN + 1); }
    } else if (sty === "point") {
      for (let i = 0; i < 2; i++) { const [px, pz] = at(L0 + LW * (0.3 + i * 0.4), D * 0.55); if (ix) { stockWall(px - 1.4, pz, px + 1.4, pz, 0, 1, ["#c8102e", "#f5c518", "#1f4f9a", "#3e6b4a", "#f2f2f2", "#e07a1f"], 1.4, hex("#e9e6e0")); stockWall(px - 1.4, pz, px + 1.4, pz, 0, -1, ["#c8102e", "#f5c518", "#1f4f9a", "#3e6b4a", "#f2f2f2"], 1.4, hex("#e9e6e0")); w.col(px - 1.4, pz - 0.5, px + 1.4, pz + 0.5, y, y + 1.5); } }
    }
  }
  // ---- round 7 decor: denser stock per photo ----
  {
    const L0 = ix ? x0 : z0, L1 = ix ? x1 : z1, LW = L1 - L0, D = ix ? z1 - z0 : x1 - x0;
    const lb = (l0        , l1        , d0        , d1        , y0        , y1        , col    , mat        ) => { if (face === "s") w.mb.box(l0, y0, z0 + d0, l1, y1, z0 + d1, col, mat); else if (face === "n") w.mb.box(l0, y0, z1 - d1, l1, y1, z1 - d0, col, mat); else if (face === "e") w.mb.box(x0 + d0, y0, l0, x0 + d1, y1, l1, col, mat); else w.mb.box(x1 - d1, y0, l0, x1 - d0, y1, l1, col, mat); };
    const ls = (l0        , l1        , d0        , d1        , y0        , y1        , col    , mat        ) => { lb(l0, l1, d0, d1, y0, y1, col, mat); const p = at2(l0, d0), q = at2(l1, d1); w.col(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1]), y0, y1); };
    function at2(l        , d        )                   { return face === "s" ? [l, z0 + d] : face === "n" ? [l, z1 - d] : face === "e" ? [x0 + d, l] : [x1 - d, l]; }
    const G = (col        , k        )     => { const c0 = hex(col); return [c0[0] * k, c0[1] * k, c0[2] * k]; };
    const lamp = (l        , d        , yy        , col    , sz        ) => { const p = at2(l, d); w.light([p[0], yy, p[1]], col, sz, 7); };
    const rr2 = rnd(name.length * 77 + 5);
    // products along a shelf strip (l from a to b at depth d0..d1)
    const prods = (a        , b        , d0        , d1        , yy        , cols          , hmin        , hmax        , wmin = 0.08, wmax = 0.22) => { let l = a; while (l < b - wmin) { const pw = wmin + rr2() * (wmax - wmin); const ph = hmin + rr2() * (hmax - hmin); lb(l, Math.min(b, l + pw), d0, d1, yy, yy + ph, hex(cols[Math.floor(rr2() * cols.length)]), IN + 1); l += pw + 0.025; } };
    // side-wall strip helper: along depth on left (sd=0) or right (sd=1) wall
    const sideBox = (sd        , e0        , e1        , d0        , d1        , y0        , y1        , col    , mat        ) => { const la = sd === 0 ? L0 + e0 : L1 - e1, lb2 = sd === 0 ? L0 + e1 : L1 - e0; lb(la, lb2, d0, d1, y0, y1, col, mat); };
    if (sty === "elko") {
      // gondola display units with boxed products, like the photo
      for (let row = 0; row < 2; row++) for (let i = 0; i < 3; i++) {
        const lc = L0 + LW * (0.22 + i * 0.28), dc = D * (0.49 + row * 0.19); const hw = 0.75, hd = 0.35;
        ls(lc - hw, lc + hw, dc - hd, dc + hd, y, y + 1.55, hex("#2a2c30"), IN + 1);
        for (let s = 0; s < 3; s++) { const yy = y + 0.25 + s * 0.45; for (const side of [-1, 1]) prods(lc - hw + 0.05, lc + hw - 0.05, side < 0 ? dc - hd - 0.12 : dc + hd, side < 0 ? dc - hd : dc + hd + 0.12, yy, ["#111111", "#f2f2f2", "#b9bec4", "#1d1d1f", "#2a6bd1", "#e8e8e8"], 0.2, 0.36, 0.14, 0.3); }
        lb(lc - hw, lc + hw, dc - hd - 0.02, dc + hd + 0.02, y + 1.55, y + 1.6, G("#ffffff", 1.2), 8);
        for (let k = 0; k < 3; k++) lb(lc - 0.6 + k * 0.42, lc - 0.3 + k * 0.42, dc - 0.12, dc + 0.12, y + 1.6, y + 1.82, k === 1 ? G("#2f7bff", 1.3) : hex("#18191c"), k === 1 ? 8 : 1);
      }
      // big TV wall row above
      for (let k = 0; k < Math.floor((LW - 1.2) / 1.7); k++) { const l = L0 + 0.7 + k * 1.7; lb(l - 0.03, l + 1.53, 0.45, 0.5, y + 3.08, y + 4.0, hex("#0b0b0b"), 1); lb(l, l + 1.5, 0.5, 0.53, y + 3.11, y + 3.97, G(["#1f8bff", "#ff8a3d", "#23c8a0", "#8a5cff", "#ffd23f"][k % 5], 1.25), 8); }
      // hanging category lightboxes
      ["GAMING", "AUDIO", "SÍMAR", "TÖLVUR"].forEach((t, k) => { const p = at2(L0 + LW * (0.17 + k * 0.22), D * 0.52); w.panel("elkocat" + k, () => drawSign("text", t + "|#111111|#ffffff"), p[0], y + 3.6, p[1] + (face === "s" ? 0.03 : -0.03), 1.6, 0.25, face); w.panel("elkocat" + k, () => drawSign("text", t + "|#111111|#ffffff"), p[0], y + 3.6, p[1] + (face === "s" ? -0.03 : 0.03), 1.6, 0.25, face === "s" ? "n" : "s"); });
      // wooden demo tables + side counter
      for (let i = 0; i < 2; i++) { const lc = L0 + LW * (0.3 + i * 0.4), dc = D * 0.85; ls(lc - 0.6, lc + 0.6, dc - 0.35, dc + 0.35, y, y + 0.9, hex("#b58c62"), IN + 1); for (let k = 0; k < 3; k++) lb(lc - 0.5 + k * 0.36, lc - 0.25 + k * 0.36, dc - 0.12, dc + 0.12, y + 0.9, y + 0.96, hex("#202124"), 1); }
      sideBox(1, 0.6, 1.3, D * 0.62, D * 0.8, y, y + 1.0, hex("#e9e4dc"), IN + 1); sideBox(1, 0.7, 1.2, D * 0.66, D * 0.76, y + 1.0, y + 1.4, G("#29c3ff", 1.2), 8);
      for (let k = 0; k < 6; k++) lamp(L0 + LW * (0.1 + k * 0.16), D * 0.5, y + H - 0.3, [1, 0.95, 0.85], 14);
    } else if (sty === "lagoon") {
      // glowing glass shelving on both side walls with dark / white jars
      for (const sd of [0, 1]) { sideBox(sd, 0.04, 0.1, 1.2, D - 1.4, y + 0.3, y + 2.5, G("#a8e2ff", 1.25), 8);
        for (let s = 0; s < 5; s++) { const yy = y + 0.45 + s * 0.42; sideBox(sd, 0.1, 0.5, 1.2, D - 1.4, yy - 0.02, yy, [0.85, 0.95, 1.05], 8);
          let d = 1.3; while (d < D - 1.5) { const pw = 0.08 + rr2() * 0.1; const ph = 0.1 + rr2() * 0.2; const c = rr2() < 0.55 ? hex("#16181b") : hex("#f4f8fa"); sideBox(sd, 0.18, 0.36, d, d + pw, yy, yy + ph, c, IN + 1); d += pw + 0.05; } } }
      // warm stone back wall with spotlights
      lb(L0 + LW * 0.2, L1 - LW * 0.2, 0.0, 0.3, y, y + H - 0.2, hex("#9a7454"), IN + 12);
      for (let k = 0; k < 4; k++) lamp(L0 + LW * (0.28 + k * 0.15), 0.6, y + H - 0.4, [1, 0.8, 0.55], 18);
      // a third island + pedestal
      for (const [a, b] of [[L0 + 0.6, L0 + LW * 0.2 - 0.1], [L1 - LW * 0.2 + 0.1, L1 - 0.6]]) { lb(a, b, 0.04, 0.1, y + 0.3, y + 2.5, G("#a8e2ff", 1.25), 8); for (let s = 0; s < 5; s++) { const yy = y + 0.45 + s * 0.42; lb(a, b, 0.1, 0.5, yy - 0.02, yy, [0.85, 0.95, 1.05], 8); prods(a + 0.05, b - 0.05, 0.18, 0.36, yy, ["#16181b", "#16181b", "#f4f8fa"], 0.1, 0.3, 0.08, 0.16); } }
      for (let k = 0; k < 8; k++) lamp(L0 + LW * (0.1 + (k % 4) * 0.27), D * (0.3 + Math.floor(k / 4) * 0.35), y + H - 0.3, [0.85, 0.95, 1.0], 12);
    } else if (sty === "hurra") {
      // shoe wall: white backlit shelves with sneakers
      sideBox(1, 0.04, 0.1, 1.0, D - 2.0, y + 0.3, y + 3.2, G("#fffaf0", 1.15), 8);
      for (let s = 0; s < 7; s++) { const yy = y + 0.45 + s * 0.4; sideBox(1, 0.1, 0.45, 1.0, D - 2.0, yy - 0.025, yy, hex("#f4f4f2"), IN + 1); let d = 1.1; while (d < D - 2.2) { const c = ["#f7f7f7", "#d9d9d9", "#2b2b2b", "#c9b79a", "#9aa4b1"][Math.floor(rr2() * 5)]; sideBox(1, 0.12, 0.42, d, d + 0.28, yy, yy + 0.11, hex(c), IN + 1); d += 0.4; } }
      // light-blue counter blocks (front left)
      { const lc = L0 + 1.6, dc = D - 2.0; ls(lc - 1.2, lc + 1.2, dc - 0.45, dc + 0.45, y, y + 0.95, hex("#9fd3dc"), IN + 1); ls(lc - 0.5, lc + 0.5, dc - 1.4, dc - 0.45, y, y + 0.7, hex("#b8e2e8"), IN + 1); }
      // free-standing rail with long coats
      { lb(L0 + 0.5, L1 - 2.5, 0.0, 0.06, y, y + 2.6, hex("#f4f4f2"), IN); for (let s = 0; s < 5; s++) { const yy = y + 0.3 + s * 0.48; lb(L0 + 0.5, L1 - 2.5, 0.06, 0.45, yy - 0.03, yy, hex("#f4f4f2"), IN + 1); prods(L0 + 0.6, L1 - 2.6, 0.1, 0.4, yy, ["#1b2a6b", "#111111", "#f2f2f2", "#c8102e", "#8a8f96", "#2f6fd6"], 0.1, 0.2, 0.25, 0.4); } lb(L0 + 0.5, L1 - 2.5, 0.0, 0.1, y + 2.6, y + 2.66, [1.6, 1.55, 1.45], 8); }
      { sideBox(0, 0.35, 0.39, 1.0, D - 2.4, y + 1.75, y + 1.79, C.steel, 19); let dd = 1.1; let k = 0; while (dd < D - 2.6) { const c = ["#1d3fb8", "#111111", "#2a2a2a", "#e9e9e6", "#3a3a3a", "#6b7a8f", "#111111"][k++ % 7]; sideBox(0, 0.12, 0.62, dd, dd + 0.13, y + 0.7, y + 1.72, hex(c), IN); dd += 0.17; } }
      if (false) { const lc = L0 + LW * 0.45, dc = D * 0.55; lb(lc - 1.1, lc + 1.1, dc - 0.02, dc + 0.02, y + 1.75, y + 1.79, C.steel, 19); for (const e of [-1.1, 1.1]) lb(lc + e - 0.02, lc + e + 0.02, dc - 0.3, dc + 0.3, y, y + 1.79, C.steel, 19); for (let k = 0; k < 8; k++) { const c = ["#1d3fb8", "#111111", "#111111", "#2a2a2a", "#e9e9e6", "#1d3fb8", "#3a3a3a", "#111111"][k]; lb(lc - 1.0 + k * 0.26, lc - 0.8 + k * 0.26, dc - 0.28, dc + 0.28, y + 0.55, y + 1.7, hex(c), IN); } }
      // cardboard cubes
      for (let i = 0; i < 2; i++) { const lc = L0 + LW * (0.55 + i * 0.15), dc = D * 0.3 + i * 0.4; ls(lc - 0.45, lc + 0.45, dc - 0.45, dc + 0.45, y, y + 0.45 + i * 0.1, hex("#c9a77c"), IN + 1); }
      // linear LED ceiling strips
      for (let k = 0; k < 5; k++) { const l = L0 + 0.8 + k * (LW - 1.6) / 4; lb(l - 0.03, l + 0.03, 0.4, D - 0.6, y + H - 0.08, y + H - 0.03, [1.8, 1.8, 1.75], 8); }
    } else if (sty === "trattoria") {
      // red tile grid on the upper wall
      for (let k = 0; k <= Math.floor(LW / 0.3); k++) lb(L0 + 0.3 + k * 0.3, L0 + 0.32 + k * 0.3, 0.24, 0.25, y + 2.2, y + H - 0.3, hex("#5e1a16"), IN);
      for (let k = 0; k < 8; k++) lb(L0 + 0.3, L1 - 0.3, 0.24, 0.25, y + 2.3 + k * 0.15, y + 2.31 + k * 0.15, hex("#5e1a16"), IN);
      // back shelves with bottles
      for (let s = 0; s < 2; s++) { const yy = y + 1.25 + s * 0.45; lb(L0 + 0.5, L0 + LW * 0.55, 0.2, 0.5, yy - 0.04, yy, hex("#9a7550"), IN + 1); prods(L0 + 0.55, L0 + LW * 0.55, 0.28, 0.4, yy, ["#2b5a2e", "#5a1a2a", "#d8c27a", "#7a3b12", "#f2f2f2"], 0.22, 0.32, 0.06, 0.09); }
      // pizza oven dome (red tiles) at the back right
      { const p = at2(L1 - 2.2, 1.6); for (let i = 0; i < 7; i++) { const a0 = i / 7 * Math.PI / 2, a1 = (i + 1) / 7 * Math.PI / 2; w.mb.cylY(p[0], p[1], y + 1.0 + Math.sin(a0) * 1.1, y + 1.0 + Math.sin(a1) * 1.1, Math.cos(a1) * 1.2 + 0.05, 16, hex(i % 2 ? "#b8322a" : "#a82a24"), IN + 1); } w.mb.cylY(p[0], p[1], y, y + 1.0, 1.25, 16, hex("#2a2a2a"), IN + 1); w.col(p[0] - 1.25, p[1] - 1.25, p[0] + 1.25, p[1] + 1.25, y, y + 2.1); const q = at2(L1 - 2.2, 2.85); w.mb.cb(q[0], y + 1.35, q[1], 0.6, 0.45, 0.6, G("#ff8a2a", 1.4), 8); w.light([q[0], y + 1.4, q[1]], [1, 0.6, 0.25], 30, 7); }
      // black tile counter front with wooden panel
      { const dc = D * 0.5; lb(L0 + 1, L1 - 1, dc, dc + 0.04, y, y + 1.05, hex("#161616"), IN + 1); for (let k = 0; k <= Math.floor((LW - 2) / 0.25); k++) lb(L0 + 1 + k * 0.25, L0 + 1.015 + k * 0.25, dc + 0.04, dc + 0.05, y, y + 1.05, hex("#6a6a6a"), IN); for (let k = 0; k < 5; k++) lb(L0 + 1, L1 - 1, dc + 0.04, dc + 0.05, y + 0.2 + k * 0.2, y + 0.215 + k * 0.2, hex("#6a6a6a"), IN); lb(L0 + LW * 0.45, L0 + LW * 0.6, dc + 0.05, dc + 0.07, y, y + 1.05, hex("#b58c62"), IN + 1);
        lb(L1 - 3.6, L1 - 2.4, dc - 0.8, dc, y + 1.1, y + 1.45, G("#cfefff", 1.1), 8); }
      // stools around tables
      for (let i = 0; i < 6; i++) { const lc = L0 + 1 + i * (LW - 2) / 5, dc = D * 0.5 + 1.4; for (const o of [-0.45, 0.45]) { const p = at2(lc + o, dc + 0.35); w.mb.cylY(p[0], p[1], y, y + 0.62, 0.025, 6, hex("#111"), 19); w.mb.cylY(p[0], p[1], y + 0.62, y + 0.67, 0.17, 10, hex("#1a1a1a"), IN + 1); } }
      for (let k = 0; k < 5; k++) lamp(L0 + LW * (0.12 + k * 0.19), D * 0.45, y + H - 0.5, [1, 0.82, 0.55], 16);
    } else if (sty === "elda") {
      // bright lit fridges, wooden counters, moss wall, white chairs, warm pendants
      sideBox(0, 0.04, 0.12, 1.0, D - 1.0, y + 0.2, y + H - 0.4, hex("#55782f"), IN + 13);
      for (let i = 0; i < 3; i++) { const lc = L0 + LW * (0.25 + i * 0.25), dc = D - 1.4; ls(lc - 0.4, lc + 0.4, dc - 0.4, dc + 0.4, y + 0.72, y + 0.76, hex("#e9e4dc"), IN + 1); const p = at2(lc, dc); w.mb.cylY(p[0], p[1], y, y + 0.72, 0.04, 6, hex("#222"), 19); for (const o of [-0.6, 0.6]) lb(lc + o - 0.2, lc + o + 0.2, dc - 0.2, dc + 0.2, y + 0.45, y + 0.5, hex("#f2f0ec"), IN + 1); }
      for (let k = 0; k < 6; k++) { const l = L0 + LW * (0.12 + k * 0.15), d = D * 0.45; const p = at2(l, d); w.mb.cb(p[0], y + H - 1.1, p[1], 0.22, 0.18, 0.22, G("#ffcf8a", 1.5), 8); w.mb.cb(p[0], y + H - 0.5, p[1], 0.01, 1.0, 0.01, hex("#111"), 1); w.light([p[0], y + H - 1.15, p[1]], [1, 0.8, 0.5], 22, 7); }
    }
  }
  const shutterMb = new MB();
  if (ix) shutterMb.box(x0, y, fz - 0.05, x1, y + h, fz + 0.05, hex("#a8adb3"), IN + 18); else shutterMb.box(fx - 0.05, y, z0, fx + 0.05, y + h, z1, hex("#a8adb3"), IN + 18);
  const shop       = { name, x0, z0, x1, z1, face, y, open: 1, target: 1, mesh: null, mb: shutterMb, h };
  w.shops.push(shop);
  const ixp = ix ? cx : fx + (face === "e" ? 1.2 : -1.2), izp = ix ? fz + (face === "s" ? 1.2 : -1.2) : cz;
  w.addInter(ixp, y, izp, 3.2, "shop", name, () => (shop.target > 0.5 ? "Close shutter · " : "Open shutter · ") + name, () => { shop.target = shop.target > 0.5 ? 0 : 1; });
  // shutter collider (dynamic)
  const c      = ix ? { x0, z0: fz - 0.15, x1, z1: fz + 0.15, y0: y, y1: y + h } : { x0: fx - 0.15, z0, x1: fx + 0.15, z1, y0: y, y1: y + h };
  (c                         ).shop = shop; w.cols.push(c);
}

function jetBridge(w       , dir        , gx        , gz        , floorY        , doorY        , gate        ) {
  // dir: "n" bridge goes north from wall at z=gz (door faces east at gx+2.1); "w" goes west from wall x=gx (door faces north); "e" goes east (door faces south)
  const gl = hex("#7fa39a"), fr = hex("#5d6266"), roof = hex("#c9cbcc");
  const side = (ax0        , az0        , ax1        , az1        , y0        , y1        ) => { w.glassWall(ax0, az0, ax1, az1, y0, y1, fr, 1.2, true); };
  let door    ;
  if (dir === "n") {
    const x0 = gx + 5, x1 = gx + 8, zA = gz - 12, zB = gz;
    w.ramp(x0, zA, x1, zB, doorY, floorY, 3, hex("#555a5f"), IN, "Jet bridge " + gate);
    w.flat(gx + 5.0, zA - 5, x1, zA, doorY, hex("#555a5f"), IN, "Jet bridge " + gate); w.floors.push({ x0: gx + 2.0, z0: zA - 5, x1: gx + 5.0, z1: zA, y0: doorY, y1: doorY, ax: 0, name: "Jet bridge " + gate }); (w.jb17 || (w.jb17 = [])).push({ x: gx + 5.0, y: doorY, z: zA - 2.5, rot: Math.PI / 2, gate });
    side(x0, zA, x0, zB, doorY, floorY + 2.6); side(x1, zA - 5, x1, zB, doorY, floorY + 2.6); w.glassWall(gx + 5.0, zA - 5, x1, zA - 5, doorY, doorY + 2.4, fr, 1.2, true);
    w.mb.quad([x0, floorY + 2.7, zB], [x1, floorY + 2.7, zB], [x1, doorY + 2.6, zA], [x0, doorY + 2.6, zA], roof, IN); w.mb.box(gx + 5, doorY + 2.5, zA - 5, x1, doorY + 2.7, zA, roof, 0);
    w.mb.box(x0 - 0.1, floorY + 2.7, zA, x1 + 0.1, floorY + 3.0, zB, roof, 0, "b");
    w.mb.cb(gx + 6.5, doorY / 2, zA - 2, 0.6, doorY, 0.6, fr, 19); w.mb.cb(gx + 6.5, 0.4, zA - 2, 3, 0.8, 1, hex("#333"), 0);
    door = [gx + 2.3, doorY, zA - 2.5];
  } else if (dir === "w") {
    const xA = gx - 13, xB = gx, z0 = gz - 8, z1 = gz - 5;
    w.ramp(xA, z0, xB, z1, floorY, doorY, 4, hex("#555a5f"), IN, "Jet bridge " + gate);
    w.flat(xA - 4.3, z0, xA, gz - 5.1, doorY, hex("#555a5f"), IN, "Jet bridge " + gate); w.floors.push({ x0: xA - 4.3, z0: gz - 5.1, x1: xA, z1: gz - 2.1, y0: doorY, y1: doorY, ax: 0, name: "Jet bridge " + gate }); (w.jb17 || (w.jb17 = [])).push({ x: xA - 2.15, y: doorY, z: gz - 5.1, rot: Math.PI, gate });
    side(xA, z0, xB, z0, doorY, floorY + 2.6); side(xA, z1, xB, z1, doorY, floorY + 2.6); w.glassWall(xA - 4.3, z0, xA - 4.3, gz - 5.1, doorY, doorY + 2.4, fr, 1.2, true);
    w.mb.quad([xB, floorY + 2.7, z0], [xB, floorY + 2.7, z1], [xA, doorY + 2.6, z1], [xA, doorY + 2.6, z0], roof, IN); w.mb.box(xA - 4.3, doorY + 2.5, z0, xA, doorY + 2.7, gz - 5.1, roof, 0);
    w.mb.cb(xA - 2, doorY / 2, z0 + 1.5, 0.6, doorY, 0.6, fr, 19); w.mb.cb(xA - 2, 0.4, z0 + 1.5, 1, 0.8, 3, hex("#333"), 0);
    door = [xA - 2.0, doorY, gz - 2.4];
  } else {
    const xA = gx, xB = gx + 13, z0 = gz + 5, z1 = gz + 8;
    w.ramp(xA, z0, xB, z1, floorY, doorY, 2, hex("#555a5f"), IN, "Jet bridge " + gate);
    w.flat(xB, gz + 5.1, xB + 4.3, z1, doorY, hex("#555a5f"), IN, "Jet bridge " + gate); w.floors.push({ x0: xB, z0: gz + 2.1, x1: xB + 4.3, z1: gz + 5.1, y0: doorY, y1: doorY, ax: 0, name: "Jet bridge " + gate }); (w.jb17 || (w.jb17 = [])).push({ x: xB + 2.15, y: doorY, z: gz + 5.1, rot: 0, gate });
    side(xA, z0, xB, z0, doorY, floorY + 2.6); side(xA, z1, xB, z1, doorY, floorY + 2.6); w.glassWall(xB + 4.3, gz + 5.1, xB + 4.3, z1, doorY, doorY + 2.4, fr, 1.2, true);
    w.mb.quad([xA, floorY + 2.7, z0], [xA, floorY + 2.7, z1], [xB, doorY + 2.6, z1], [xB, doorY + 2.6, z0], roof, IN); w.mb.box(xB, doorY + 2.5, gz + 5.1, xB + 4.3, doorY + 2.7, z1, roof, 0);
    w.mb.cb(xB + 2, doorY / 2, z1 - 1.5, 0.6, doorY, 0.6, fr, 19); w.mb.cb(xB + 2, 0.4, z1 - 1.5, 1, 0.8, 3, hex("#333"), 0);
    door = [xB + 2.0, doorY, gz + 2.4];
  }
  return door;
}

function gateLounge(w       , gate        , x        , y        , z        , face        , planeAt    , door    , kind        , airline        , ry        ) {
  // gate desk + screen + e-gates + seats; face: direction toward the window/bridge
  const fx = face === "e" ? 1 : face === "w" ? -1 : 0, fz = face === "s" ? 1 : face === "n" ? -1 : 0;
  const dx = x + fx * -3, dz = z + fz * -3;
  w.solid(dx - (fz ? 1.6 : 0.5), y, dz - (fx ? 1.6 : 0.5), dx + (fz ? 1.6 : 0.5), y + 1.05, dz + (fx ? 1.6 : 0.5), hex("#2c2f33"), IN + 1);
  const sf = face === "n" ? "s" : face === "s" ? "n" : face === "e" ? "w" : "e";
  const k = "gate_" + gate; w.panel(k, () => cnv(768, 432)[0], dx + fx * 0.55, y + 2.2, dz + fz * 0.55, 1.6, 0.9, sf);
  w.mb.cb(dx + fx * 0.6, y + 2.2, dz + fz * 0.6, fz ? 1.7 : 0.08, 1.0, fx ? 1.7 : 0.08, C.black, 1);
  // e-gates
  for (const o of [-1.4, 1.4]) { const ex = x + fx * -1 + (fz ? o : 0), ez = z + fz * -1 + (fx ? o : 0); w.mb.cb(ex, y + 0.55, ez, fz ? 0.3 : 1.0, 1.1, fx ? 0.3 : 1.0, hex("#d9dde2"), IN + 19); w.mb.cb(ex, y + 1.12, ez, fz ? 0.32 : 0.5, 0.04, fx ? 0.32 : 0.5, hex("#1b3f94"), 8); }
  // overhead gate sign
  w.panel("gsign_" + gate, () => drawSign("banner", gate.charAt(0) + gate), x + fx * -1, y + 4.75, z + fz * -1, 2.8, 0.36, sf);
  // seats rows
  const comp = Math.abs(x + 40) < 8 && y > 3;
  for (let i = 0; i < (comp ? 2 : 4); i++) { const off = comp ? 3.4 + i * 2.2 : 7 + i * 2.4; for (const lat of [-6, 6]) { const sx = x - fx * off + (fz ? lat : 0), sz = z - fz * off + (fx ? lat : 0); seatRow(w, sx, y, sz, 8, fz !== 0 ? (i % 2 ? 0 : Math.PI) : (i % 2 ? Math.PI / 2 : -Math.PI / 2)); } }

  // r8: KEF overhead gate unit with big screen + light (as in photos)
  { const ox = dx + fx * 0.62, oz = dz + fz * 0.62, oy = y + 3.75; w.mb.cb(ox, oy, oz, fz ? 5.8 : 0.3, 1.25, fx ? 5.8 : 0.3, hex("#121315"), 1); w.mb.cb(ox, oy + 1.0, oz, 0.08, 0.8, 0.08, hex("#222"), 19);
    const px = dx + fx * 0.455, pz = dz + fz * 0.455; const at = (l        )                   => fz ? [px + l, pz] : [px, pz + l];
    let q = at(0.35); w.panel(k, () => cnv(768, 432)[0], q[0], oy, q[1], 1.95, 1.1, sf);
    q = at(-1.95); w.panel("r8kef", () => r8Kef(), q[0], oy, q[1], 1.5, 0.75, sf);
    q = at(2.3); w.panel("r8dot", () => r8Dot(), q[0], oy, q[1], 0.8, 0.8, sf, true); }
  // r8: podium + queue lane to the e-gates
  { const lat = (l        , o        )                   => fz ? [x + l, z - fz * o] : [x - fx * o, z + l];
    let q = lat(2.6, 2.4); w.solid(q[0] - 0.3, y, q[1] - 0.3, q[0] + 0.3, y + 1.1, q[1] + 0.3, hex("#2c2f33"), IN + 1); w.mb.cb(q[0], y + 1.12, q[1], 0.5, 0.05, 0.4, hex("#3a6fd8"), 8);
    const a = lat(2.0, 1.6), b = lat(2.0, 7.0), c2 = lat(3.4, 7.0), d2 = lat(3.4, 1.6); if (!(y > 3 && Math.abs(x + 40) < 8)) { stanchions(w, [a, b], y); stanchions(w, [d2, c2], y); R8.dq.push([lat(2.7, 1.9)[0], lat(2.7, 1.9)[1], lat(2.7, 6.8)[0], lat(2.7, 6.8)[1], y]); } }
  w.gates.push({ id: gate, x, y, z, door, planeAt, kind });
  boardUnit(w, "boardT", x - fx * 5 + (fz ? 10 : 0), y + 3.6, z - fz * 5 + (fx ? 10 : 0), sf, 0.8);
}


// ---- round 8: shared data + canvases ----
const R8                                                                                              = { trol: [], greet: [], belt: [], wait: [], dq: [] };
function r8Trolley(w       , x        , z        , ry        , bags        , y = 0) {
  const mb = w.mb; const st = hex("#9aa0a6"), dk = hex("#2a2c30");
  mb.withT(mC(mT(x, y, z), mRY(ry)), () => {
    mb.box(-0.3, 0.14, -0.55, 0.3, 0.19, 0.38, st, 19); mb.box(-0.3, 0.19, -0.58, 0.3, 0.42, -0.55, st, 19);
    for (const sx of [-0.26, 0.26]) { mb.box(sx - 0.02, 0.19, 0.36, sx + 0.02, 1.02, 0.4, st, 19); mb.box(sx - 0.02, 0.0, -0.5, sx + 0.02, 0.14, -0.44, dk, 0); mb.box(sx - 0.02, 0.0, 0.3, sx + 0.02, 0.14, 0.36, dk, 0); }
    mb.box(-0.32, 0.98, 0.4, 0.32, 1.04, 0.46, hex("#c8102e"), 1); mb.box(-0.28, 0.55, 0.37, 0.28, 0.9, 0.39, st, 19);
    const cols = ["#1b1b1b", "#c8102e", "#1f4f9a", "#d8c27a", "#4a4a4a", "#7fb2d6", "#2f6b3a", "#e0218a"];
    let yy = 0.19; for (let i = 0; i < bags; i++) { const h = i === 0 ? 0.3 : 0.22, wd = i === 0 ? 0.27 : 0.2, dp = i === 0 ? 0.45 : 0.32; mb.box(-wd, yy, -0.5 + i * 0.05, wd, yy + h, -0.5 + i * 0.05 + dp * 2 * 0.8, hex(cols[(Math.abs(Math.floor(x * 7 + z * 3)) + i) % cols.length]), 1); yy += h; }
  });
}
function r8Hash(s        )         { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function r8Synth(id        , now        )         {
  const h = r8Hash(id); const nonS = id.charAt(0) === "D";
  const pool                             = nonS ? [["Icelandair", "FI454", "London Heathrow"], ["Icelandair", "FI430", "Manchester"], ["Icelandair", "FI616", "New York JFK"], ["Icelandair", "FI631", "Boston"], ["Icelandair", "FI603", "Toronto"], ["Icelandair", "FI655", "Washington Dulles"], ["Icelandair", "FI418", "Dublin"], ["easyJet", "EZY3320", "Edinburgh"], ["Icelandair", "FI670", "Minneapolis"], ["Icelandair", "FI689", "Denver"], ["Icelandair", "FI623", "Newark"], ["PLAY", "OG810", "Liverpool"]]
    : [["Icelandair", "FI212", "Copenhagen"], ["Icelandair", "FI322", "Oslo"], ["Icelandair", "FI308", "Stockholm Arlanda"], ["PLAY", "OG402", "Paris CDG"], ["Icelandair", "FI502", "Amsterdam"], ["Icelandair", "FI522", "Frankfurt"], ["Icelandair", "FI534", "Munich"], ["Wizz Air", "W61774", "Gdansk"], ["Finnair", "AY998", "Helsinki"], ["PLAY", "OG702", "Berlin Brandenburg"], ["Icelandair", "FI598", "Barcelona"], ["Icelandair", "FI568", "Zurich"], ["Wizz Air", "W61604", "Warsaw Chopin"], ["Icelandair", "FI590", "Milan Malpensa"]];
  const per = 70, off = h % per; let k = Math.ceil((now + 17 - off) / per); const t = off + k * per; const r = pool[(h + k) % pool.length];
  return { airline: r[0], code: r[1], dest: r[2], time: t, gate: id, est: null, status: "Auto", share: "" };
}
function r8Wx(c                          , kind        , x        , y        ) {
  if (kind === 0) { c.fillStyle = "#ffd23a"; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); c.strokeStyle = "#ffd23a"; c.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.beginPath(); c.moveTo(x + Math.cos(a) * 17, y + Math.sin(a) * 17); c.lineTo(x + Math.cos(a) * 23, y + Math.sin(a) * 23); c.stroke(); } return; }
  c.fillStyle = "#fff"; c.beginPath(); c.arc(x - 9, y + 2, 10, 0, 7); c.arc(x + 4, y - 4, 13, 0, 7); c.arc(x + 15, y + 3, 9, 0, 7); c.fill(); c.fillRect(x - 9, y + 2, 24, 10);
  if (kind === 2) { c.strokeStyle = "#8fd0ff"; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - 8 + i * 9, y + 17); c.lineTo(x - 11 + i * 9, y + 25); c.stroke(); } }
  if (kind === 3) { c.fillStyle = "#e8f6ff"; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x - 8 + i * 9, y + 21, 2.6, 0, 7); c.fill(); } }
}
function drawGateR8(c                          , gate        , f        , now        ) {
  const CW = c.canvas.width, CH = c.canvas.height; c.save(); c.scale(CW / 768, CH / 432);
  const g = c.createLinearGradient(0, 0, 768, 432); g.addColorStop(0, "#2140c4"); g.addColorStop(1, "#2b50dc"); c.fillStyle = g; c.fillRect(0, 0, 768, 432);
  const st = fStatus(f, now); const al = AIRLINES[f.airline] || AIRLINES.Icelandair;
  tailMark(c, f.airline, 30, 22, 78); c.fillStyle = "#fff"; font(c, 50, 800); fitText(c, al.name === "Play" ? "PLAY" : al.name, 136, 82, 400);
  c.fillStyle = "rgba(8,18,70,0.55)"; rr(c, 596, 26, 146, 84, 16); c.fill(); c.fillStyle = "#fff"; font(c, 56, 800); c.textAlign = "center"; c.fillText(gate, 669, 88); c.textAlign = "left";
  c.fillStyle = "rgba(255,255,255,0.22)"; c.fillRect(30, 124, 708, 2); c.fillRect(30, 236, 708, 2); 
  c.fillStyle = "#d6e0ff"; font(c, 19, 600); c.fillText("Flug / Flight", 34, 156); c.fillText("Áætlað / Scheduled", 290, 156); c.fillText("Staða / Status", 520, 156);
  c.fillStyle = "#fff"; font(c, 40, 800); c.fillText(f.code, 34, 208); c.fillText(hm(f.time), 290, 208); if (f.est !== null) { c.fillStyle = "#ffd23a"; font(c, 24, 700); c.fillText("→ " + hm(f.est), 400, 208); }
  const key = st.key; const col = key === "Boarding" || key === "Final call" ? "#1fbf6a" : key === "Gate Closed" || key === "Cancelled" || key === "Departed" ? "#e2334a" : key === "Closing" ? "#f2a524" : key === "Go to Gate" ? "#3fa7ff" : "rgba(255,255,255,0.18)";
  c.fillStyle = col; rr(c, 516, 172, 222, 48, 12); c.fill(); c.fillStyle = "#fff"; font(c, 26, 800); fitText(c, key === "wait" ? "On time" : st.text, 530, 205, 196);
  c.fillStyle = "#d6e0ff"; font(c, 19, 600); c.fillText("Áfangastaður / Destination", 34, 268); c.fillText("3-day weather forecast", 440, 268);
  c.fillStyle = "#fff"; font(c, 46, 800); fitText(c, f.dest, 34, 322, 380);
  const h = r8Hash(f.dest); for (let i = 0; i < 3; i++) { const k = (h >>> (i * 3)) % 4; const tmp = 2 + ((h >>> (i * 4)) % 15); r8Wx(c, k, 470 + i * 96, 308); c.fillStyle = "#fff"; font(c, 22, 700); c.fillText(tmp + "°C", 452 + i * 96, 348); }
  c.fillStyle = "#e8eeff"; font(c, 20, 600); const bt = fTime(f) - 30;
  fitText(c, key === "Boarding" || key === "Final call" ? "Boarding now · Groups 1–2 first · Saga & priority welcome" : key === "Closing" ? "Gate closing – please go to the gate now" : key === "Gate Closed" || key === "Departed" ? "Gate closed · Hliði lokað" : "Boarding starts at " + hm(bt) + " · Byrðing hefst " + hm(bt), 34, 368, 700);
  c.fillStyle = "rgba(6,14,60,0.55)"; c.fillRect(0, 384, 768, 48); c.fillStyle = "#fff"; font(c, 22, 700); c.fillText("Please have passport and boarding pass ready!", 30, 416); font(c, 24, 800); c.fillText(hm(now), 682, 417);
  c.restore();
}
function r8ArrBoard()                    {
  const [cv, c] = cnv(1024, 576); const g = c.createLinearGradient(0, 0, 0, 576); g.addColorStop(0, "#1d3cc0"); g.addColorStop(1, "#2346d0"); c.fillStyle = g; c.fillRect(0, 0, 1024, 576);
  c.fillStyle = "#13204a"; c.fillRect(0, 0, 1024, 70); c.fillStyle = "#fff"; font(c, 38, 800); c.fillText("✈  Komur  ·  Arrivals", 28, 48); font(c, 26, 600); c.fillText("05:40", 920, 46);
  c.fillStyle = "#cfe0ff"; font(c, 20, 700); const cx = [28, 150, 300, 640, 900]; ["Time", "Flight", "From", "Status", "Belt"].forEach((s, i) => c.fillText(s, cx[i], 100));
  const R             = [["05:10", "FI613", "New York JFK", "Landed 05:02", "4", "Icelandair"], ["05:20", "FI630", "Boston", "Landed 05:14", "3", "Icelandair"], ["05:30", "FI602", "Toronto", "Landed 05:27", "3", "Icelandair"], ["05:45", "FI654", "Washington Dulles", "Expected 05:41", "", "Icelandair"], ["05:55", "FI688", "Denver", "Expected 05:52", "", "Icelandair"], ["06:05", "FI643", "Chicago", "On time", "", "Icelandair"], ["06:15", "FI622", "Newark", "On time", "", "Icelandair"], ["06:25", "FI671", "Minneapolis", "On time", "", "Icelandair"], ["06:40", "OG112", "Washington Dulles", "Delayed 07:05", "", "PLAY"]];
  R.forEach((r, i) => { const y = 140 + i * 47; if (i % 2) { c.fillStyle = "rgba(255,255,255,0.07)"; c.fillRect(0, y - 32, 1024, 47); } c.fillStyle = "#fff"; font(c, 26, 700); c.fillText(r[0], cx[0], y); tailMark(c, r[5], cx[1] - 4, y - 26, 28); c.fillText(r[1], cx[1] + 32, y); fitText(c, r[2], cx[2], y, 320); c.fillStyle = r[3].indexOf("Landed") === 0 ? "#7dffb0" : r[3].indexOf("Delayed") === 0 ? "#ffd23a" : "#fff"; c.fillText(r[3], cx[3], y); if (r[4]) { c.fillStyle = "#ffd23a"; rr(c, cx[4] - 6, y - 28, 44, 36, 8); c.fill(); c.fillStyle = "#13204a"; c.textAlign = "center"; c.fillText(r[4], cx[4] + 16, y); c.textAlign = "left"; } });
  c.fillStyle = "#13204a"; c.fillRect(0, 548, 1024, 28); c.fillStyle = "#cfe0ff"; font(c, 18, 600); c.fillText("Velkomin til Íslands · Welcome to Iceland · Page 1/1", 28, 568); return cv;
}
function r8Ad(kind        )                    {
  const [cv, c] = cnv(1024, 440); const g = c.createLinearGradient(0, 0, 1024, 440);
  if (kind === "volc") { g.addColorStop(0, "#2a0a04"); g.addColorStop(0.5, "#a3260a"); g.addColorStop(1, "#ff8a1f"); } else { g.addColorStop(0, "#03131f"); g.addColorStop(0.5, "#0c4d4a"); g.addColorStop(1, "#2bd68a"); }
  c.fillStyle = g; c.fillRect(0, 0, 1024, 440);
  if (kind === "volc") { c.fillStyle = "#1a0a06"; c.beginPath(); c.moveTo(0, 440); c.lineTo(380, 170); c.lineTo(460, 190); c.lineTo(840, 440); c.fill(); c.fillStyle = "#ffcf5a"; c.beginPath(); c.moveTo(400, 180); c.lineTo(430, 120); c.lineTo(450, 185); c.fill(); }
  else { c.strokeStyle = "rgba(120,255,180,0.55)"; c.lineWidth = 26; c.beginPath(); c.moveTo(0, 160); c.bezierCurveTo(300, 40, 600, 260, 1024, 90); c.stroke(); c.fillStyle = "#06121a"; c.fillRect(0, 380, 1024, 60); }
  c.fillStyle = "#fff"; c.shadowColor = "rgba(0,0,0,0.5)"; c.shadowBlur = 10; font(c, 82, 800); c.textAlign = "center";
  if (kind === "volc") { c.fillText("Powerful", 512, 150); c.fillText("Volcano Exhibits", 512, 250); } else { c.fillText("Chase the", 512, 170); c.fillText("Northern Lights", 512, 270); }
  c.textAlign = "left"; return cv;
}
function r8Exit()                    {
  const [cv, c] = cnv(512, 1024); c.fillStyle = "#1c2a6e"; c.fillRect(0, 0, 512, 1024); c.fillStyle = "#fff"; font(c, 92, 600); c.fillText("Exit to", 50, 150); c.fillText("Iceland", 50, 260);
  c.lineWidth = 22; c.strokeStyle = "#fff"; c.beginPath(); c.moveTo(380, 390); c.lineTo(100, 390); c.stroke(); c.beginPath(); c.moveTo(190, 300); c.lineTo(90, 390); c.lineTo(190, 480); c.stroke();
  font(c, 46, 500); c.fillText("Útgangur", 50, 600); font(c, 34, 500); c.fillText("Arrivals · Komur", 50, 660); c.strokeStyle = "#fff"; c.lineWidth = 5; c.beginPath(); c.ellipse(256, 830, 150, 95, 0, 0, 7); c.stroke(); font(c, 30, 600); c.textAlign = "center"; c.fillText("ÍSLAND", 256, 842); return cv;
}
function r8Kef()                    { const [cv, c] = cnv(512, 256); c.fillStyle = "#121315"; c.fillRect(0, 0, 512, 256); c.fillStyle = "#fff"; font(c, 170, 500); c.textAlign = "center"; c.fillText("KEF", 256, 190); return cv; }
function r8Dot()                    { const [cv, c] = cnv(128, 128); c.clearRect(0, 0, 128, 128); const g = c.createRadialGradient(64, 64, 10, 64, 64, 62); g.addColorStop(0, "#ffffff"); g.addColorStop(0.85, "#fff4fb"); g.addColorStop(1, "rgba(255,200,240,0)"); c.fillStyle = g; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); return cv; }


// ===== round 9: signage, duty free art, check-in helpers =====
const R9                                                  = { q: [], t: [], s: [] };
                                                            
function r9Arrow(c                          , x        , y        , s        , a        ) {
  // a: u d l r (screen space)
  const rot = a === "u" ? 0 : a === "r" ? Math.PI / 2 : a === "d" ? Math.PI : -Math.PI / 2;
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = "#ffffff"; c.beginPath();
  c.moveTo(0, -s * 0.5); c.lineTo(s * 0.42, -s * 0.06); c.lineTo(s * 0.14, -s * 0.06); c.lineTo(s * 0.14, s * 0.5); c.lineTo(-s * 0.14, s * 0.5); c.lineTo(-s * 0.14, -s * 0.06); c.lineTo(-s * 0.42, -s * 0.06); c.closePath(); c.fill(); c.restore();
}
function r9Icon(c                          , k        , x        , y        , r        ) {
  const col                         = { A: "#e4235a", C: "#95cf1f", D: "#1f7fe8" };
  if (col[k]) { c.fillStyle = col[k]; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = k === "C" ? "#14300a" : "#fff"; font(c, r * 1.25, 800); c.textAlign = "center"; c.fillText(k, x, y + r * 0.44); c.textAlign = "left"; return; }
  c.strokeStyle = "#fff"; c.fillStyle = "#fff"; c.lineWidth = r * 0.1; c.beginPath(); c.arc(x, y, r * 0.95, 0, 7); c.stroke();
  c.save(); c.translate(x, y); const s = r * 0.55;
  if (k === "plane") { c.rotate(-0.6); c.beginPath(); c.moveTo(0, -s * 1.1); c.lineTo(s * 0.14, -s * 0.2); c.lineTo(s, s * 0.25); c.lineTo(s, s * 0.45); c.lineTo(s * 0.14, s * 0.2); c.lineTo(s * 0.12, s * 0.75); c.lineTo(s * 0.38, s * 0.98); c.lineTo(-s * 0.38, s * 0.98); c.lineTo(-s * 0.12, s * 0.75); c.lineTo(-s * 0.14, s * 0.2); c.lineTo(-s, s * 0.45); c.lineTo(-s, s * 0.25); c.lineTo(-s * 0.14, -s * 0.2); c.closePath(); c.fill(); }
  else if (k === "bag") { c.fillRect(-s * 0.7, -s * 0.35, s * 1.4, s * 1.1); c.fillStyle = "#13204a"; c.fillRect(-s * 0.3, -s * 0.75, s * 0.6, s * 0.4); c.fillStyle = "#fff"; c.fillRect(-s * 0.3, -s * 0.75, s * 0.6, s * 0.1); c.fillRect(-s * 0.3, -s * 0.75, s * 0.1, s * 0.4); c.fillRect(s * 0.2, -s * 0.75, s * 0.1, s * 0.4); }
  else if (k === "car") { c.fillRect(-s * 0.9, -s * 0.1, s * 1.8, s * 0.55); c.beginPath(); c.moveTo(-s * 0.55, -s * 0.1); c.lineTo(-s * 0.35, -s * 0.55); c.lineTo(s * 0.35, -s * 0.55); c.lineTo(s * 0.55, -s * 0.1); c.fill(); c.fillStyle = "#13204a"; c.beginPath(); c.arc(-s * 0.5, s * 0.5, s * 0.2, 0, 7); c.arc(s * 0.5, s * 0.5, s * 0.2, 0, 7); c.fill(); }
  else if (k === "exit") { c.fillRect(-s * 0.15, -s * 0.9, s * 0.95, s * 1.8); c.fillStyle = "#13204a"; c.fillRect(0, -s * 0.75, s * 0.65, s * 1.5); c.fillStyle = "#fff"; c.beginPath(); c.arc(-s * 0.55, -s * 0.55, s * 0.18, 0, 7); c.fill(); c.fillRect(-s * 0.68, -s * 0.35, s * 0.25, s * 0.7); c.fillRect(-s * 0.95, -s * 0.2, s * 0.6, s * 0.12); c.fillRect(-s * 0.7, s * 0.3, s * 0.12, s * 0.55); c.fillRect(-s * 0.48, s * 0.3, s * 0.12, s * 0.55); }
  else if (k === "sec") { c.fillRect(-s * 0.8, -s * 0.8, s * 0.2, s * 1.6); c.fillRect(s * 0.6, -s * 0.8, s * 0.2, s * 1.6); c.fillRect(-s * 0.8, -s * 0.8, s * 1.6, s * 0.2); c.beginPath(); c.arc(0, -s * 0.25, s * 0.17, 0, 7); c.fill(); c.fillRect(-s * 0.13, -s * 0.05, s * 0.26, s * 0.85); }
  else if (k === "desk") { c.fillRect(-s * 0.9, 0, s * 1.8, s * 0.2); c.fillRect(-s * 0.9, 0, s * 0.2, s * 0.8); c.fillRect(s * 0.7, 0, s * 0.2, s * 0.8); c.beginPath(); c.arc(0, -s * 0.6, s * 0.2, 0, 7); c.fill(); c.fillRect(-s * 0.25, -s * 0.38, s * 0.5, s * 0.38); }
  else if (k === "lift") { c.font = "bold " + Math.round(s * 1.5) + "px sans-serif"; c.textAlign = "center"; c.fillText("⇅", 0, s * 0.5); c.textAlign = "left"; }
  else if (k === "wc") { c.font = "bold " + Math.round(s * 1.2) + "px sans-serif"; c.textAlign = "center"; c.fillText("WC", 0, s * 0.42); c.textAlign = "left"; }
  else { c.font = "bold " + Math.round(s * 1.3) + "px sans-serif"; c.textAlign = "center"; c.fillText(k, 0, s * 0.45); c.textAlign = "left"; }
  c.restore();
}
function r9DirCv(rows         , arrows          , wpx = 1024)                    {
  const RH = 190; const [cv, c] = cnv(wpx, RH * rows.length);
  c.fillStyle = "#142456"; c.fillRect(0, 0, wpx, RH * rows.length);
  rows.forEach((r, i) => {
    const y0 = i * RH; if (i > 0) { c.fillStyle = "rgba(255,255,255,0.28)"; c.fillRect(24, y0, wpx - 48, 3); }
    const a = arrows[i]; const right = a === "r"; let x = 34;
    if (a && !right) { r9Arrow(c, x + 56, y0 + RH / 2, 110, a); x += 132; }
    for (const k of r.b ? r.b.split(",") : []) { r9Icon(c, k, x + 58, y0 + RH / 2, 54); x += 126; }
    x += 14; const maxW = wpx - x - (right ? 160 : 30);
    c.fillStyle = "#fff"; font(c, r.s ? 66 : 76, 700); fitText(c, r.t, x, y0 + (r.s ? 92 : 118), maxW);
    if (r.s) { c.fillStyle = "#c9d5ff"; font(c, 46, 500); fitText(c, r.s, x, y0 + 152, maxW); }
    if (right) r9Arrow(c, wpx - 90, y0 + RH / 2, 110, "r");
  });
  return cv;
}
function r9ArrowFor(dir        , face        )         {
  if (dir === "up") return "u"; if (dir === "down") return "d"; if (dir === "") return "";
  const m                                         = { s: { "+x": "r", "-x": "l", "-z": "u", "+z": "d" }, n: { "+x": "l", "-x": "r", "+z": "u", "-z": "d" }, e: { "+z": "l", "-z": "r", "-x": "u", "+x": "d" }, w: { "+z": "r", "-z": "l", "+x": "u", "-x": "d" } };
  return m[face][dir] || "";
}
// overhead hanging sign, two-sided; axis = sign plane normal ("x" or "z"). back rows optional
function r9Hang(w       , key        , rows         , x        , y        , z        , axis        , width        , back                 = null, ceilY = -1) {
  const fA = axis === "z" ? "s" : "e", fB = axis === "z" ? "n" : "w"; const rh = width * 190 / 1024; const H = rh * rows.length; void H; const bRows = back || rows; const HB = rh * bRows.length; const HH = Math.max(H, HB);
  if (axis === "z") w.mb.cb(x, y, z, width + 0.12, HH + 0.12, 0.16, hex("#0e1840"), 1); else w.mb.cb(x, y, z, 0.16, HH + 0.12, width + 0.12, hex("#0e1840"), 1);
  const off = 0.085;
  w.panel("r9s_" + key + "_a", () => r9DirCv(rows, rows.map(r => r9ArrowFor(r.d, fA))), axis === "z" ? x : x + off, y, axis === "z" ? z + off : z, width, H, fA);
  w.panel("r9s_" + key + "_b", () => r9DirCv(bRows, bRows.map(r => r9ArrowFor(r.d, fB))), axis === "z" ? x : x - off, y, axis === "z" ? z - off : z, width, HB, fB);
  if (ceilY > 0) for (const o of [-width * 0.38, width * 0.38]) w.mb.cb(axis === "z" ? x + o : x, (y + HH / 2 + ceilY) / 2, axis === "z" ? z : z + o, 0.05, ceilY - y - HH / 2, 0.05, C.steel, 19);
}
function r9DFSign()                    {
  const [cv, c] = cnv(2048, 256); const g = c.createLinearGradient(0, 0, 2048, 0); g.addColorStop(0, "#1f49e6"); g.addColorStop(0.45, "#3a63f0"); g.addColorStop(0.72, "#7f6fe0"); g.addColorStop(0.86, "#f0607a"); g.addColorStop(1, "#ff3d4a"); c.fillStyle = g; c.fillRect(0, 0, 2048, 256);
  const hl = c.createLinearGradient(0, 0, 0, 256); hl.addColorStop(0, "rgba(255,255,255,0.18)"); hl.addColorStop(0.5, "rgba(255,255,255,0)"); c.fillStyle = hl; c.fillRect(0, 0, 2048, 256);
  c.fillStyle = "#fff"; font(c, 50, 600); c.textAlign = "center"; c.fillText("Úrvalið er", 230, 112); c.fillText("einstakt", 230, 170);
  c.save(); c.translate(560, 128); c.beginPath(); c.moveTo(-40, -70); c.lineTo(30, -70); c.lineTo(60, -20); c.lineTo(10, -20); c.closePath(); c.fill(); c.beginPath(); c.moveTo(-40, -60); c.lineTo(0, 0); c.lineTo(-40, 60); c.closePath(); c.fill(); c.beginPath(); c.moveTo(10, -10); c.lineTo(60, -10); c.lineTo(20, 70); c.lineTo(-20, 70); c.closePath(); c.fill(); c.restore();
  font(c, 118, 700); c.textAlign = "left"; c.fillText("ÍSLAND", 650, 170); const wI = c.measureText("ÍSLAND").width; font(c, 118, 500); c.fillText(" Duty Free", 650 + wI, 170);
  c.textAlign = "center"; font(c, 54, 500); c.save(); c.transform(1, 0, -0.18, 1, 0, 0); c.fillText("Discover", 1850 + 25, 112); c.fillText("unique", 1850 + 32, 172); c.restore(); c.textAlign = "left";
  return cv;
}
function r9DFPillar(isl         )                    {
  const [cv, c] = cnv(512, 1024);
  const g = c.createLinearGradient(0, 0, 0, 1024); g.addColorStop(0, "#1450d8"); g.addColorStop(0.45, "#4f96f2"); g.addColorStop(0.8, "#a8d4ff"); g.addColorStop(1, "#e6f3ff"); c.fillStyle = g; c.fillRect(0, 0, 512, 1024);
  const cloud = (x        , y        , s        ) => { for (const [dx, dy, r] of [[0, 0, 1], [0.9, 0.15, 0.8], [-0.9, 0.2, 0.75], [0.4, -0.45, 0.7], [-0.4, -0.35, 0.65]]) { const gg = c.createRadialGradient(x + dx * s, y + dy * s - r * s * 0.3, r * s * 0.1, x + dx * s, y + dy * s, r * s); gg.addColorStop(0, "rgba(255,255,255,1)"); gg.addColorStop(0.7, "rgba(240,247,255,0.95)"); gg.addColorStop(1, "rgba(215,232,250,0)"); c.fillStyle = gg; c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill(); } };
  cloud(80, 640, 70); cloud(450, 600, 60); cloud(110, 900, 110); cloud(400, 930, 120); cloud(260, 990, 100);
  c.fillStyle = "#ff2d4a"; c.beginPath(); c.moveTo(0, 720); c.quadraticCurveTo(110, 650, 190, 700); c.lineTo(150, 1024); c.lineTo(0, 1024); c.fill();
  c.fillStyle = "#fff"; c.beginPath(); c.moveTo(34, 44); c.lineTo(58, 56); c.lineTo(58, 84); c.lineTo(34, 72); c.fill(); c.beginPath(); c.moveTo(62, 58); c.lineTo(86, 46); c.lineTo(86, 74); c.lineTo(62, 86); c.fill();
  font(c, 30, 800); c.fillText("ÍSLAND", 98, 76); font(c, 30, 400); c.fillText("Duty Free", 214, 76);
  const L = isl ? ["Smá gjöf", "fyrir", "ferðina"] : ["A little treat", "for the", "journey"]; font(c, 50, 600); L.forEach((t, i) => c.fillText(t, 34, 170 + i * 58));
  const mx = 320;
  const jg = c.createLinearGradient(mx - 130, 0, mx + 130, 0); jg.addColorStop(0, "#2f4a3a"); jg.addColorStop(0.5, "#4a7560"); jg.addColorStop(1, "#2a4234"); c.fillStyle = jg; c.beginPath(); c.moveTo(mx - 130, 1024); c.lineTo(mx - 120, 620); c.quadraticCurveTo(mx - 110, 560, mx - 40, 545); c.lineTo(mx + 40, 545); c.quadraticCurveTo(mx + 110, 560, mx + 120, 620); c.lineTo(mx + 130, 1024); c.fill();
  c.fillStyle = "#efe6d2"; c.beginPath(); c.ellipse(mx, 556, 112, 72, 0, 0, Math.PI); c.fill(); c.fillStyle = "#4a7560"; c.beginPath(); c.ellipse(mx, 556, 66, 36, 0, 0, Math.PI); c.fill();
  c.fillStyle = "#7a4b2a"; for (let i = 0; i < 14; i++) { const a = Math.PI * (i + 0.5) / 14; const x = mx + Math.cos(a) * 90, yy = 556 + Math.sin(a) * 54; c.beginPath(); c.moveTo(x, yy - 9); c.lineTo(x + 7, yy); c.lineTo(x, yy + 9); c.lineTo(x - 7, yy); c.fill(); }
  c.fillStyle = "#e3ae8a"; c.fillRect(mx - 20, 500, 40, 52); c.beginPath(); c.ellipse(mx, 450, 50, 62, 0, 0, 7); c.fill();
  c.fillStyle = "#d39a76"; c.beginPath(); c.ellipse(mx - 49, 455, 9, 16, 0, 0, 7); c.ellipse(mx + 49, 455, 9, 16, 0, 0, 7); c.fill();
  c.fillStyle = "#7a4f2c"; c.beginPath(); c.ellipse(mx, 408, 54, 34, 0, Math.PI, 0); c.fill(); c.fillRect(mx - 54, 404, 10, 36); c.fillRect(mx + 44, 404, 10, 36);
  c.fillStyle = "#8a5a33"; c.beginPath(); c.moveTo(mx - 46, 462); c.quadraticCurveTo(mx, 545, mx + 46, 462); c.quadraticCurveTo(mx, 500, mx - 46, 462); c.fill();
  c.fillStyle = "#2a2018"; c.beginPath(); c.arc(mx - 18, 446, 5, 0, 7); c.arc(mx + 18, 446, 5, 0, 7); c.fill(); c.fillRect(mx - 28, 430, 20, 4); c.fillRect(mx + 8, 430, 20, 4);
  c.strokeStyle = "#9a3b2e"; c.lineWidth = 4; c.beginPath(); c.arc(mx, 476, 14, 0.25, Math.PI - 0.25); c.stroke();
  c.fillStyle = "#3c5f4b"; c.beginPath(); c.moveTo(mx - 115, 600); c.quadraticCurveTo(mx - 150, 700, mx - 90, 735); c.lineTo(mx - 60, 700); c.quadraticCurveTo(mx - 100, 670, mx - 85, 610); c.fill();
  c.beginPath(); c.moveTo(mx + 115, 600); c.quadraticCurveTo(mx + 150, 700, mx + 90, 735); c.lineTo(mx + 60, 700); c.quadraticCurveTo(mx + 100, 670, mx + 85, 610); c.fill();
  c.fillStyle = "#c8102e"; c.fillRect(mx - 100, 680, 130, 110); c.fillStyle = "#a50c25"; c.fillRect(mx - 100, 770, 130, 20); c.fillStyle = "#f2c200"; c.fillRect(mx - 41, 680, 14, 110); c.fillRect(mx - 100, 728, 130, 14); c.beginPath(); c.ellipse(mx - 46, 674, 22, 12, -0.5, 0, 7); c.ellipse(mx - 22, 674, 22, 12, 0.5, 0, 7); c.fill();
  c.fillStyle = "#ffd84a"; c.beginPath(); c.moveTo(mx + 30, 660); c.lineTo(mx + 122, 650); c.lineTo(mx + 130, 800); c.lineTo(mx + 38, 808); c.fill(); c.fillStyle = "#1f4f9a"; font(c, 24, 800); c.save(); c.translate(mx + 80, 735); c.rotate(-0.08); c.textAlign = "center"; c.fillText("NAMMI", 0, 0); c.restore();
  c.fillStyle = "#e3ae8a"; c.beginPath(); c.arc(mx - 80, 738, 20, 0, 7); c.arc(mx + 86, 744, 20, 0, 7); c.fill();
  return cv;
}
function r10GateScr(id        , fl        , dest        , tm        , st        )                    {
  const [cv, c] = cnv(1024, 256); c.fillStyle = "#0b1638"; c.fillRect(0, 0, 1024, 256); c.fillStyle = "#ffd84a"; c.fillRect(0, 0, 230, 256); c.fillStyle = "#0b1638"; font(c, 44, 700); c.textAlign = "center"; c.fillText("Hlið · Gate", 115, 70); font(c, 120, 800); c.fillText(id, 115, 200);
  c.textAlign = "left"; c.fillStyle = "#ffffff"; font(c, 74, 800); c.fillText(dest, 262, 96); font(c, 50, 600); c.fillStyle = "#c9d6ff"; c.fillText(fl + "   ·   " + tm, 262, 168);
  const col = st === "Boarding" ? "#3ddc84" : st === "Go to gate" ? "#ffd84a" : "#7fc4ff"; c.fillStyle = col; c.fillRect(262, 192, 420, 50); c.fillStyle = "#0b1638"; font(c, 38, 800); c.fillText(st + (st === "Boarding" ? " · Um borð" : ""), 276, 230); return cv;
}
function r10GateTower(id        )                    {
  const [cv, c] = cnv(256, 512); c.fillStyle = "#141517"; c.fillRect(0, 0, 256, 512); c.fillStyle = "#ffd84a"; c.fillRect(24, 24, 208, 208); c.fillStyle = "#141517"; font(c, 120, 800); c.textAlign = "center"; c.fillText(id, 128, 172);
  c.fillStyle = "#ffffff"; font(c, 34, 600); c.fillText("Hlið", 128, 300); c.fillText("Gate", 128, 344); font(c, 26, 400); c.fillStyle = "#9fb0d8"; c.fillText("KEF · Keflavík", 128, 450); return cv;
}
function r10Ad()                    {
  const [cv, c] = cnv(1024, 512); const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#04101f"); g.addColorStop(1, "#0d2a3a"); c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
  for (let b = 0; b < 3; b++) { c.beginPath(); c.moveTo(0, 260 - b * 40); for (let x = 0; x <= 1024; x += 32) c.lineTo(x, 200 - b * 40 + Math.sin(x / 120 + b) * 50); c.lineTo(1024, 0); c.lineTo(0, 0); c.closePath(); const ag = c.createLinearGradient(0, 0, 0, 300); ag.addColorStop(0, "rgba(60,255,170,0)"); ag.addColorStop(1, ["rgba(60,255,170,0.35)", "rgba(120,220,255,0.3)", "rgba(200,120,255,0.22)"][b]); c.fillStyle = ag; c.fill(); }
  c.fillStyle = "#0a0f14"; c.beginPath(); c.moveTo(0, 512); c.lineTo(0, 400); c.lineTo(180, 330); c.lineTo(330, 380); c.lineTo(520, 300); c.lineTo(760, 390); c.lineTo(1024, 350); c.lineTo(1024, 512); c.fill();
  c.fillStyle = "#ffffff"; font(c, 76, 800); c.fillText("Velkomin til Íslands", 50, 110); font(c, 44, 500); c.fillStyle = "#bfefff"; c.fillText("Welcome to Iceland · see the Northern Lights", 52, 170); return cv;
}
function r9Txt(t        , bg        , fg        , wpx = 1024, hpx = 256, fs = 150, f = "700", sub = "")                    { const [cv, c] = cnv(wpx, hpx); c.fillStyle = bg; c.fillRect(0, 0, wpx, hpx); c.fillStyle = fg; font(c, fs, Number(f)); c.textAlign = "center"; fitText(c, t, wpx / 2, sub ? hpx * 0.56 : hpx * 0.5 + fs * 0.36, wpx * 0.9); c.textAlign = "left"; if (sub) { font(c, fs * 0.36, 500); c.textAlign = "center"; c.fillText(sub, wpx / 2, hpx * 0.86); c.textAlign = "left"; } return cv; }
function r9Pair(a        , b        )                    { const [cv, c] = cnv(256, 256); c.fillStyle = "#101113"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#fff"; font(c, 92, 500); c.textAlign = "center"; c.fillText(String(a), 128, 112); c.fillRect(70, 130, 116, 4); c.fillText(String(b), 128, 224); c.textAlign = "left"; return cv; }
function r9KefScreen()                    { const [cv, c] = cnv(512, 288); c.fillStyle = "#f7f7f5"; c.fillRect(0, 0, 512, 288); c.fillStyle = "#f08a1c"; c.beginPath(); c.arc(256, 112, 60, 0, 7); c.fill(); c.strokeStyle = "#f7f7f5"; c.lineWidth = 6; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(256 + i * 18, 56); c.quadraticCurveTo(256 + i * 26, 112, 256 + i * 18, 168); c.stroke(); } c.fillStyle = "#30343a"; font(c, 40, 700); c.textAlign = "center"; c.fillText("KEFLAVIK", 256, 222); font(c, 30, 500); c.fillText("AIRPORT", 256, 258); c.textAlign = "left"; return cv; }
function r9Welcome()                    { const [cv, c] = cnv(512, 288); const g = c.createLinearGradient(0, 0, 512, 288); g.addColorStop(0, "#bfe6f5"); g.addColorStop(1, "#7cc7e6"); c.fillStyle = g; c.fillRect(0, 0, 512, 288); c.fillStyle = "#0d3a5a"; font(c, 34, 700); c.fillText("Velkomin · Welcome", 30, 70); font(c, 24, 500); c.fillText("Bag drop · Check-in", 30, 120); c.fillText("Have passport ready", 30, 160); c.fillStyle = "#fff"; c.fillRect(30, 200, 452, 4); font(c, 22, 600); c.fillStyle = "#0d3a5a"; c.fillText("Max 23 kg  ·  Hámark 23 kg", 30, 248); return cv; }

function r9AllGates()                    { const [cv, c] = cnv(1024, 148); c.fillStyle = "#121315"; c.fillRect(0, 0, 1024, 148); r9Arrow(c, 70, 74, 92, "u"); c.fillStyle = "#fff"; font(c, 44, 600); c.fillText("Öll hlið", 140, 62); font(c, 44, 400); c.fillText("All gates", 140, 116); font(c, 104, 800); c.fillText("A C D", 560, 112); return cv; }

let r9PotS = null;
function r9Pot(cv) { const p2 = (n) => { let p = 1; while (p < n) p *= 2; return Math.min(2048, p); }; if (!cv.width || !cv.height) return cv; const W = p2(cv.width), H = p2(cv.height); if (W === cv.width && H === cv.height) return cv; if (!r9PotS) r9PotS = document.createElement("canvas"); const t = r9PotS; if (t.width !== W || t.height !== H) { t.width = W; t.height = H; } const c = t.getContext("2d"); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = "high"; c.clearRect(0, 0, W, H); c.drawImage(cv, 0, 0, W, H); return t; }
function r9Checkin(c                          , num        , al        , open         ) {
  const W = 512, H = 256; const a = AIRLINES[al] || AIRLINES.Icelandair; const brand                         = { Icelandair: "#0b2a6f", PLAY: "#e4235a", easyJet: "#ff6600", "Wizz Air": "#c6007e", Finnair: "#0b1560", SAS: "#000a52", Neos: "#1d3f8f", Delta: "#0b1f4b" };
  c.fillStyle = open ? (brand[al] || "#0b2a6f") : "#161a24"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#ffffff"; rr(c, 14, 16, 112, 112, 14); c.fill(); c.fillStyle = "#111"; font(c, 74, 800); c.textAlign = "center"; c.fillText(String(num), 70, 98); c.textAlign = "left";
  if (open) { tailMark(c, al, 146, 22, 54); c.fillStyle = "#fff"; font(c, 54, 800); fitText(c, a.name === "Play" ? "PLAY" : a.name, 214, 72, 284); font(c, 26, 600); c.fillStyle = "rgba(255,255,255,0.85)"; fitText(c, num >= 21 && num <= 24 ? "Economy · Saga Premium" : "Check-in · Bag drop", 214, 112, 284); }
  else { c.fillStyle = "#8b93a8"; font(c, 46, 700); c.fillText("Lokað · Closed", 150, 92); }
  c.fillStyle = open ? "#ffffff" : "#232838"; c.fillRect(0, 146, W, 110);
  if (open) { const fl = mkFlights().filter(f => f.airline === al).slice(0, 2); c.fillStyle = "#111"; font(c, 22, 700); c.fillText("Flight", 18, 174); c.fillText("To", 140, 174); c.fillText("Time", 420, 174); fl.forEach((f, i) => { const y = 210 + i * 36; c.fillStyle = "#0b2a6f"; font(c, 30, 800); c.fillText(f.code, 18, y); c.fillStyle = "#111"; font(c, 30, 700); fitText(c, f.dest, 140, y, 260); c.fillText(hm(f.time), 420, y); }); if (!fl.length) { c.fillStyle = "#111"; font(c, 30, 700); c.fillText("All flights today", 18, 214); } }
  else { c.fillStyle = "#8b93a8"; font(c, 26, 600); c.fillText("Please use another desk", 18, 210); }
}
function r9Belt(num        )                    { const [cv, c] = cnv(1024, 512); const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#1d3cc0"); g.addColorStop(1, "#2346d0"); c.fillStyle = g; c.fillRect(0, 0, 1024, 512); c.fillStyle = "#13204a"; c.fillRect(0, 0, 1024, 120); c.fillStyle = "#ffd23a"; rr(c, 24, 18, 140, 84, 14); c.fill(); c.fillStyle = "#13204a"; font(c, 72, 800); c.textAlign = "center"; c.fillText(num, 94, 88); c.textAlign = "left"; c.fillStyle = "#fff"; font(c, 54, 800); c.fillText("Færiband · Belt " + num, 190, 80);
  const R = num === "3" ? [["FI631", "Boston", "Bags arriving"], ["FI603", "Toronto", "Expected 06:05"]] : [["FI613", "New York JFK", "Bags arriving"], ["OG112", "Washington", "Expected 06:20"]];
  c.fillStyle = "#cfe0ff"; font(c, 30, 700); c.fillText("Flight", 40, 170); c.fillText("From", 260, 170); c.fillText("Status", 640, 170);
  R.forEach((r, i) => { const y = 250 + i * 90; c.fillStyle = i ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.13)"; c.fillRect(20, y - 58, 984, 80); tailMark(c, r[0].indexOf("OG") === 0 ? "PLAY" : "Icelandair", 40, y - 44, 48); c.fillStyle = "#fff"; font(c, 46, 800); c.fillText(r[0], 100, y); fitText(c, r[1], 300, y, 320); c.fillStyle = r[2] === "Bags arriving" ? "#7dffb0" : "#ffffff"; fitText(c, r[2], 640, y, 360); });
  c.fillStyle = "#13204a"; c.fillRect(0, 452, 1024, 60); c.fillStyle = "#fff"; font(c, 28, 600); c.fillText("Velkomin til Íslands · Welcome to Iceland", 40, 492); return cv; }

function r11Ad()                    {
  const [cv, c] = cnv(1024, 512); const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#1a0b06"); g.addColorStop(0.6, "#5a1a08"); g.addColorStop(1, "#ff6a1a"); c.fillStyle = g; c.fillRect(0, 0, 1024, 512);
  c.fillStyle = "#120806"; c.beginPath(); c.moveTo(0, 512); c.lineTo(300, 230); c.lineTo(390, 250); c.lineTo(470, 200); c.lineTo(820, 512); c.fill();
  for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(255," + (120 + (i * 37) % 120) + ",30,0.8)"; c.beginPath(); c.arc(400 + Math.sin(i * 1.7) * 60, 200 - (i * 13) % 160, 4 + (i % 5), 0, 7); c.fill(); }
  c.fillStyle = "#ffffff"; font(c, 74, 800); c.fillText("Feel the fire", 560, 130); font(c, 40, 500); c.fillStyle = "#ffd9b0"; c.fillText("Volcano exhibition · Reykjanes", 562, 190); return cv;
}
function r11CarAd(n        , bg        )                    {
  const [cv, c] = cnv(1024, 256); c.fillStyle = "#f4f3f0"; c.fillRect(0, 0, 1024, 256); c.fillStyle = bg; c.fillRect(0, 0, 1024, 20); c.fillRect(0, 236, 1024, 20);
  c.fillStyle = "#1d2a3a"; font(c, 54, 800); c.fillText(n, 40, 100); font(c, 32, 500); c.fillStyle = "#4a5560"; c.fillText("Car rental · Bílaleiga", 40, 150); c.fillText("Pick-up here · Afhending hér", 40, 196);
  const cx = 720; c.fillStyle = "#3a4a5a"; c.beginPath(); c.moveTo(cx - 190, 190); c.lineTo(cx - 170, 140); c.lineTo(cx - 90, 130); c.lineTo(cx - 40, 90); c.lineTo(cx + 90, 90); c.lineTo(cx + 150, 132); c.lineTo(cx + 200, 142); c.lineTo(cx + 210, 190); c.fill();
  c.fillStyle = "#9fc3e6"; c.beginPath(); c.moveTo(cx - 30, 98); c.lineTo(cx + 20, 98); c.lineTo(cx + 20, 130); c.lineTo(cx - 70, 130); c.fill(); c.beginPath(); c.moveTo(cx + 32, 98); c.lineTo(cx + 85, 98); c.lineTo(cx + 130, 130); c.lineTo(cx + 32, 130); c.fill();
  c.fillStyle = "#111"; for (const wx of [cx - 110, cx + 120]) { c.beginPath(); c.arc(wx, 192, 30, 0, 7); c.fill(); } c.fillStyle = "#bbb"; for (const wx of [cx - 110, cx + 120]) { c.beginPath(); c.arc(wx, 192, 13, 0, 7); c.fill(); }
  return cv;
}

function slathe(mb    , prof            , seg        , colf                                , mat        , cy = 0, ys = 1, a0 = 0, a1 = Math.PI * 2) {
  for (let i = 0; i < prof.length - 1; i++) { const [z0, r0] = prof[i], [z1, r1] = prof[i + 1]; if (r0 < 1e-4 && r1 < 1e-4) continue; const dz = z1 - z0, dr = r1 - r0, L = Math.hypot(dz, dr) || 1; const rad = Math.abs(dz) / L, ax = -dr / L * Math.sign(dz || 1);
    for (let j = 0; j < seg; j++) { const t0 = a0 + (a1 - a0) * j / seg, t1 = a0 + (a1 - a0) * (j + 1) / seg; const col = colf((t0 + t1) / 2, (z0 + z1) / 2);
      const P = (z        , r        , t        )     => [Math.cos(t) * r, cy + Math.sin(t) * r * ys, z]; const Nn = (t        )     => dz === 0 ? [0, 0, dr > 0 ? -1 : 1] : [Math.cos(t) * rad, Math.sin(t) * rad, ax];
      const V = (p    , n    ) => mb.v(p[0], p[1], p[2], n[0], n[1], n[2], col, 0, 0, mat);
      const A = P(z0, r0, t0), B = P(z0, r0, t1), C2 = P(z1, r1, t1), D = P(z1, r1, t0), na = Nn(t0), nb = Nn(t1); V(A, na); V(B, nb); V(C2, nb); V(A, na); V(C2, nb); V(D, na); } }
}

function r13Fit(c                          , s        , x        , y        , px        , wt        , mw        , al                  = "center") { font(c, px, wt); const m = c.measureText(s).width; if (m > mw) font(c, Math.max(10, Math.floor(px * mw / m)), wt); c.textAlign = al; c.textBaseline = "middle"; c.fillText(s, x, y); }
function r13Sign(n        , sub        , bg        , fg        )                    { const [cv, c] = cnv(1024, 128); c.fillStyle = bg; c.fillRect(0, 0, 1024, 128); c.fillStyle = fg; if (sub) { r13Fit(c, n, 512, 46, 66, 800, 960); c.globalAlpha = 0.85; r13Fit(c, sub, 512, 104, 30, 600, 960); c.globalAlpha = 1; } else r13Fit(c, n, 512, 66, 84, 800, 960); return cv; }
function r13Num(n        )                    { const [cv, c] = cnv(256, 256); c.fillStyle = "#14161a"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#ffd23a"; rr(c, 18, 18, 220, 220, 26); c.fill(); c.fillStyle = "#14161a"; r13Fit(c, n, 128, 136, 190, 800, 200); return cv; }
const R13FL             = [["05:55", "FI204", "Copenhagen", "C22"], ["06:00", "OG400", "Paris CDG", "C24"], ["06:10", "FI306", "Stockholm", "A11"], ["06:25", "OG900", "Copenhagen", "C28"], ["06:35", "FI450", "London LHR", "D22"], ["06:40", "FI532", "Munich", "A15"], ["06:45", "FI416", "Dublin", "D15"], ["06:55", "FI520", "Frankfurt", "A14"], ["07:00", "FI318", "Oslo", "C26"], ["07:05", "FI614", "New York JFK", "D28"]];
function r13Fids(page        )                    { const [cv, c] = cnv(512, 1024); c.fillStyle = "#0b1d6e"; c.fillRect(0, 0, 512, 1024); c.fillStyle = "#06103e"; c.fillRect(0, 0, 512, 96); c.fillStyle = "#fff"; r13Fit(c, "Brottfarir · Departures", 256, 48, 38, 800, 480);
  c.fillStyle = "#9fb4ff"; font(c, 22, 700); c.textAlign = "left"; c.fillText("Time", 16, 128); c.fillText("Flight", 104, 128); c.fillText("To", 214, 128); c.fillText("Gate", 430, 128);
  const rows = R13FL.slice(page * 5, page * 5 + 5).concat(R13FL.slice(0, page ? 0 : 0)); rows.forEach((r, i) => { const y = 200 + i * 150; c.fillStyle = i % 2 ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.12)"; c.fillRect(8, y - 56, 496, 136); c.fillStyle = "#fff"; r13Fit(c, r[0], 16, y - 14, 34, 800, 84, "left"); r13Fit(c, r[1], 104, y - 14, 34, 800, 104, "left"); r13Fit(c, r[2], 214, y - 14, 34, 700, 206, "left"); c.fillStyle = "#ffd23a"; r13Fit(c, r[3], 430, y - 14, 38, 800, 76, "left"); c.fillStyle = i < 2 ? "#7dffb0" : "#cfe0ff"; r13Fit(c, i < 2 ? "Go to gate" : "Gate shown soon", 104, y + 44, 26, 600, 380, "left"); });
  return cv; }
function r13Menu(name        , food         )                    { const [cv, c] = cnv(1024, 256); c.fillStyle = "#16120f"; c.fillRect(0, 0, 1024, 256); const items = food ? [["Kaffi · Coffee", "690 kr"], ["Kanilsnúður · Cinnamon bun", "790 kr"], ["Samloka · Sandwich", "1.590 kr"], ["Skyr", "650 kr"], ["Súpa · Lamb soup", "2.490 kr"], ["Kleina", "390 kr"]] : [["Bjór · Beer", "1.890 kr"], ["Vín · Wine", "2.190 kr"], ["Burger", "3.290 kr"], ["Fish & chips", "3.490 kr"], ["Gos · Soda", "590 kr"], ["Nachos", "2.290 kr"]];
  c.fillStyle = "#ffd9a0"; r13Fit(c, name, 512, 34, 40, 800, 980); items.forEach((it, i) => { const x = i < 3 ? 40 : 540, y = 96 + (i % 3) * 54; c.fillStyle = "#f4ece0"; r13Fit(c, it[0], x, y, 30, 600, 330, "left"); c.fillStyle = "#ffd23a"; r13Fit(c, it[1], x + 450, y, 30, 700, 120, "right"); }); return cv; }
function r13Rates()                    { const [cv, c] = cnv(512, 512); c.fillStyle = "#0a2f5c"; c.fillRect(0, 0, 512, 512); c.fillStyle = "#fff"; r13Fit(c, "Gengi · Exchange rates", 256, 40, 34, 800, 480); [["EUR", "149.80", "143.20"], ["USD", "138.90", "132.40"], ["GBP", "176.30", "168.10"], ["DKK", "20.10", "19.15"], ["NOK", "12.95", "12.30"], ["SEK", "13.05", "12.40"], ["PLN", "35.40", "33.60"]].forEach((r, i) => { const y = 110 + i * 56; c.fillStyle = i % 2 ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.12)"; c.fillRect(10, y - 24, 492, 48); c.fillStyle = "#ffd23a"; r13Fit(c, r[0], 30, y, 32, 800, 90, "left"); c.fillStyle = "#fff"; r13Fit(c, r[1], 300, y, 30, 600, 140, "right"); r13Fit(c, r[2], 480, y, 30, 600, 140, "right"); }); return cv; }
function r13Stairs(mb    ) { const wh = hex("#eef0f2"), bl = hex("#1b3f94"), dk = hex("#1e2024"), ye = hex("#f5c518"), st = hex("#a3a9b0");
  mb.box(-5.4, 0.45, -1.05, 1.5, 0.95, 1.05, wh, 1); mb.box(-5.4, 0.6, -1.06, 1.5, 0.75, 1.06, bl, 1); mb.box(-5.4, 0.95, -1.0, -4.0, 2.35, 1.0, wh, 1);
  mb.box(-5.42, 1.55, -0.85, -5.4, 2.15, 0.85, hex("#2b3a48"), 1); for (const s of [-1, 1]) mb.box(-5.2, 1.55, s * 1.0 - (s > 0 ? 0 : 0.02), -4.2, 2.15, s * 1.0 + (s > 0 ? 0.02 : 0), hex("#2b3a48"), 1);
  mb.box(-5.0, 2.35, -0.25, -4.6, 2.5, 0.25, hex("#ff8a1f"), 8);
  for (const x of [-4.4, 0.6]) for (const s of [-1, 1]) mb.withT(mT(x, 0.42, s * 0.98), () => { slathe(mb, [[-0.16, 0.0], [-0.16, 0.36], [-0.12, 0.42], [0.12, 0.42], [0.16, 0.36], [0.16, 0.0]], 16, () => dk, 0); slathe(mb, [[0.165, 0.2], [0.17, 0.0]], 10, () => hex("#c0c4c8"), 19); });
  const n = 13; for (let i = 0; i < n; i++) { const x = -3.6 + 3.7 * i / n, y = 1.0 + 2.1 * (i + 1) / n; mb.box(x, y - 0.05, -0.6, x + 0.3, y, 0.6, st, 19); mb.box(x, y - 0.05, -0.6, x + 0.3, y - 0.035, 0.6, ye, 1); mb.box(x - 0.02, y - 2.1 / n, -0.6, x, y, 0.6, hex("#7d838a"), 19); }
  for (const s of [-1, 1]) { const z = s * 0.64; const q = (a    , b    , c2    , d    ) => { mb.quad(a, b, c2, d, wh, 1); mb.quad(d, c2, b, a, wh, 1); }; q([-3.7, 0.9, z], [0.2, 3.0, z], [0.2, 3.35, z], [-3.7, 1.25, z]);
    mb.tube([-3.6, 2.0, s * 0.68], [0.2, 4.1, s * 0.68], 0.03, 6, ye, 1); for (let k = 0; k <= 5; k++) { const x = -3.6 + 3.8 * k / 5, y = 1.0 + 2.1 * k / 5 + 0.05; mb.tube([x, y, s * 0.68], [x, y + 0.98, s * 0.68], 0.022, 5, st, 19); }
    mb.tube([0.2, 4.1, s * 0.72], [1.45, 4.1, s * 0.72], 0.03, 6, ye, 1); mb.tube([1.45, 3.12, s * 0.72], [1.45, 4.1, s * 0.72], 0.025, 5, st, 19); mb.tube([0.8, 3.12, s * 0.72], [0.8, 4.1, s * 0.72], 0.025, 5, st, 19); }
  mb.box(0.2, 2.98, -0.78, 1.5, 3.12, 0.78, st, 19); mb.box(1.45, 3.12, -0.78, 1.5, 3.14, 0.78, ye, 1); mb.cb(0.85, 1.95, 0, 0.25, 2.0, 1.1, st, 19); mb.cb(-1.6, 1.4, 0, 0.18, 1.0, 0.9, st, 19);
}

function buildWorld(w       , rng              ) {
  const mb = w.mb; const T0 = -50, T1 = 40, X0 = -80, X1 = 80;
  // ---------------- MAIN TERMINAL LEVEL 1 ----------------
  interiorBox(w, X0, T0, -2, T1, 0, L1C, hex("#b7b4ae"), 2, "Arrivals Hall West · Level 1", true);
  interiorBox(w, -2, T0, 22, T1, 0, L1C, hex("#b7b4ae"), 2, "Arrivals Hall · Level 1", true);
  interiorBox(w, 22, -12, X1, T1, 0, L1C, hex("#a9abac"), 2, "Arrivals Hall · Level 1", true);
  interiorBox(w, 22, T0, X1, -12, 0, L1C, hex("#9c9fa1"), 2, "Baggage Reclaim · Level 1", true);
  // slab between levels
  const hole = [-30, 5, -20, 25];
  mb.box(X0, L1C, T0, X1, L2, hole[1], C.conc, 0, "tb"); mb.box(X0, L1C, hole[3], X1, L2, T1, C.conc, 0, "tb"); mb.box(X0, L1C, hole[1], hole[0], L2, hole[3], C.conc, 0, "tb"); mb.box(hole[2], L1C, hole[1], X1, L2, hole[3], C.conc, 0, "tb");
  // exterior walls L1 (south glass with doors C, exit; west door B; east door E)
  const sGaps = [[-58, -52], [46, 52]];
  let px = X0; for (const g of sGaps) { w.glassWall(px, T1, g[0], T1, 0, 12, C.dark, 3); px = g[1]; } w.glassWall(px, T1, X1, T1, 0, 12, C.dark, 3);
  for (const g of sGaps) { mb.box(g[0], 3.2, T1 - 0.3, g[1], 3.7, T1 + 0.3, C.dark, 0); w.glass.box(g[0], 3.7, T1 - 0.04, g[1], 12, T1 + 0.04, C.glass, IN + 7); for (let gx = g[0]; gx <= g[1] + 0.01; gx += (g[1] - g[0]) / 3) mb.box(gx - 0.06, 3.7, T1 - 0.1, gx + 0.06, 12, T1 + 0.1, C.bronze, 19); for (const gy of [6.5, 9.3]) mb.box(g[0], gy - 0.05, T1 - 0.1, g[1], gy + 0.05, T1 + 0.1, C.bronze, 19); w.panel("doorC" + g[0], () => drawSign("text", (g[0] < 0 ? "C  Arrivals · Exit · Komur" : "Exit · Taxi · Flybus") + "|#141619|#ffffff"), (g[0] + g[1]) / 2, 3.6, T1 + 0.35, 6, 0.9, "s"); }
  w.glassWall(X0, T0, X0, -6, 0, L1C, C.dark, 3); w.glassWall(X0, 6, X0, 9, 0, L1C, C.dark, 3); mb.box(X0 - 0.3, 3.2, -6, X0 + 0.3, L1C, 6, C.dark, 0);
  
  w.solid(X1, 0, T0, X1 + 0.4, L1C, 4, C.conc, IN + 12); w.solid(X1, 0, 14, X1 + 0.4, L1C, T1, C.conc, IN + 12); w.solid(X1, L1C, T0, X1 + 0.4, L2, T1, C.conc, 12); w.solid(X1, L2, -25, X1 + 0.4, 12, T1, C.conc, 12); mb.box(X1, L2 + 4.8, T0, X1 + 0.4, 12, -25, C.conc, 12); mb.box(X1, 3.2, 4, X1 + 0.4, L1C, 14, C.dark, 0);
  w.solid(X0, 0, T0 - 0.4, X1, L1C, T0, C.conc, IN + 12);
  // check-in desks rows
  const deskRow = (zRow        , first        , n        ) => {
    w.solid(X0 + 2, 0, zRow - 3.2, -34, 2.4, zRow - 2.8, hex("#2a2c30"), IN + 1);
    for (let i = 0; i < n; i++) {
      const num = first + i; const x = -76 + i * 3.6; const ice = num >= 21 && num <= 24;
      w.solid(x - 1.3, 0, zRow - 0.45, x + 1.3, 1.05, zRow + 0.45, hex("#e9e7e2"), IN + 1); mb.box(x - 1.35, 1.05, zRow - 0.5, x + 1.35, 1.1, zRow + 0.5, hex("#6d6f73"), IN + 19);
      mb.box(x + 1.3, 0, zRow - 0.3, x + 2.2, 0.55, zRow + 1.0, hex("#3a3c40"), IN + 18); mb.box(x - 1.0, 1.1, zRow - 0.2, x - 0.4, 1.45, zRow - 0.15, C.black, IN);
      mb.box(x + 1.3, 0, zRow - 2.8, x + 2.2, 0.6, zRow - 0.3, hex("#444"), IN + 18);
      mb.cb(x, 1.6, zRow - 0.1, 0.1, 3.2, 0.1, C.steel, IN + 19); mb.cb(x, 3.1, zRow - 0.05, 1.7, 0.95, 0.12, C.black, 1);
      const al = ice ? "Icelandair" : num <= 4 ? "PLAY" : num <= 6 ? "easyJet" : num <= 8 ? "Wizz Air" : num <= 10 ? "Finnair" : num <= 12 ? "SAS" : num <= 14 ? "Neos" : num <= 16 ? "Delta" : "Icelandair";
      const open = ice || num % 3 !== 0;
      w.addTex("ci_" + num, () => cnv(512, 256)[0], false, (c                          ) => drawCheckin(c, num, al, ice ? "All Icelandair flights" : open ? "Flights today" : "", open));
      w.panel("ci_" + num, () => cnv(512, 256)[0], x, 3.1, zRow + 0.02, 1.6, 0.8, "s");
      if (ice) w.addInter(x, 0, zRow + 1.6, 2.2, "checkin", "desk" + num, () => "Check in at desk " + num + " (Icelandair)", () => { /* set later */ });
    }
  };
  // self-service kiosks near entrance C
  // Icelandair mural on west wall
  w.panel("mural", () => drawSign("mural"), X0 + 0.45, 3.0, -2 - 20, 12, 4.5, "e");
  // departures boards L1
  // stone columns L1
  for (let x = -70; x <= 70; x += 20) for (let z = -30; z <= 30; z += 20) { if (x > -32 && x < -18 && z > 3 && z < 27) continue; if (x > 20 && z < -12) continue; if (x === 50 && z === -10) continue; mb.cylY(x, z, 0, L1C, 0.55, 12, hex("#5a5550"), IN + 12); w.col(x - 0.55, z - 0.55, x + 0.55, z + 0.55, 0, L1C); }
  // escalators up to gates
  w.ramp(hole[0] + 1, hole[1], hole[2] - 1, hole[3], 0.02, L2 + 0.02, 3, hex("#5a5e63"), IN + 18, "Escalator · To Gates");
  for (const x of [hole[0] + 0.5, (hole[0] + hole[2]) / 2, hole[2] - 0.5]) { mb.quad([x - 0.1, 0.9, hole[1]], [x + 0.1, 0.9, hole[1]], [x + 0.1, L2 + 1.0, hole[3]], [x - 0.1, L2 + 1.0, hole[3]], hex("#1a1a1a"), 1); w.glass.quad([x, 0, hole[1]], [x, 0, hole[3]], [x, L2 + 1.0, hole[3]], [x, 0.9, hole[1]], C.glass, 7); }
  w.col(hole[0] - 0.2, hole[1] + 0.5, hole[0] + 0.6, hole[3], 0, L2 + 1.2); w.col(hole[2] - 0.6, hole[1] + 0.5, hole[2] + 0.2, hole[3], 0, L2 + 1.2); w.col(hole[0], hole[3], hole[2], hole[3] + 0.3, 0, L1C);
  w.panel("togates", () => drawSign("text", "↑  Departures · Security|#13204a|#ffffff|Level 2 · Brottfarir · Öryggisleit"), (hole[0] + hole[2]) / 2, 4.6, hole[1] - 0.5, 7, 1.1, "n");
  // lifts
  w.glass.box(-17, 0, 6, -13, L2 + 5.0, 10, C.glass, IN + 7); for (const [lx, lz] of [[-17, 6], [-13, 6], [-17, 10], [-13, 10]]) mb.cb(lx, (L2 + 5.0) / 2, lz, 0.16, L2 + 5.0, 0.16, C.steel, 19); for (const ly of [0.05, L1C, L2 + 0.05, L2 + 4.9]) mb.box(-17.05, ly, 5.95, -12.95, ly + 0.12, 10.05, C.steel, 19); mb.box(-16.2, 0.1, 6.6, -13.8, 2.4, 9.4, hex("#d9dde2"), IN + 19); mb.box(-16.4, 4.4, 5.9, -13.6, 4.9, 6.0, hex("#13204a"), 1); w.panel("r9lift", () => r9Txt("Lyfta · Lift  ⇅", "#13204a", "#ffffff", 1024, 192, 110), -15, 4.65, 5.85, 2.7, 0.5, "n"); w.col(-17, 6, -13, 10, 0, 12);
  // L1 central: lost & found, toilets block
  w.solid(-2, 0, -50, 8, 3.2, -40, hex("#d0ccc4"), IN); w.panel("lost", () => drawSign("text", "Lost & Found · Toilets|#141619|#ffffff|Óskilamunir · Snyrtingar"), 3, 2.6, -39.95, 6, 0.95, "s");
  // Arrivals: baggage belts 3 and 4
  for (const [bx, num] of [[36, "3"], [60, "4"]]                      ) {
    w.solid(bx - 2.2, 0, -44, bx + 2.2, 0.5, -22, hex("#55585c"), IN + 19); mb.box(bx - 2.5, 0.5, -44.3, bx + 2.5, 0.62, -21.7, hex("#2a2b2d"), IN + 18); mb.box(bx - 0.6, 0.62, -43, bx + 0.6, 1.3, -23, hex("#8d9196"), IN + 19);
    for (let i = 0; i < 9; i++) { const cz = -42 + i * 2.3; mb.cb(bx + (i % 2 ? 1.6 : -1.6), 0.85, cz, 0.8, 0.45, 0.55, hex(["#1b1b1b", "#c8102e", "#1f4f9a", "#555", "#d8c27a"][i % 5]), IN + 1); }
    mb.cb(bx, 2.2, -21, 0.12, 4.4, 0.12, C.steel, IN + 19); w.panel("belt" + num, () => drawSign("belt", num), bx, 3.6, -20.9, 1.8, 0.9, "s"); mb.cb(bx, 3.6, -20.97, 1.9, 1.0, 0.1, C.black, 1);
  }
  for (const x of [28, 48, 70]) for (const z of [-44, -32, -20]) { if (x === 48 && z === -20) continue; mb.box(x - 0.6, 0, z - 0.6, x + 0.6, L1C, z + 0.6, hex("#a77b50"), IN + 10); w.col(x - 0.6, z - 0.6, x + 0.6, z + 0.6, 0, L1C); }
  w.solid(22, 0, -12.3, 44, 3.4, -11.9, hex("#d8d6d2"), IN); w.solid(52, 0, -12.3, X1, 3.4, -11.9, hex("#d8d6d2"), IN);
  w.panel("customs", () => drawSign("text", "Nothing to declare · Ekkert að tollskylda|#1c7a3a|#ffffff|Customs · Tollur"), 48, 3.0, -11.8, 7.5, 1.1, "s"); w.panel("customs2", () => drawSign("text", "Goods to declare|#b3121f|#ffffff|Tollskyldur varningur"), 33, 3.0, -11.8, 5, 0.8, "s");
  w.panel("customs3", () => drawSign("text", "Exit to Iceland · Útgangur|#141619|#ffffff|Arrivals · Komur"), 48, 3.0, -12.4, 7.5, 1.1, "n");
  w.panel("aurora_txt", () => drawSign("aurora"), X1 - 0.5, 3.1, 14 + 10, 18, 4.5, "w", true);
  { const e = w.addTex("aurora_bg", () => cnv(4, 4)[0], false); void e; mb.quad([X1 - 0.42, 0.9, 33], [X1 - 0.42, 0.9, 15], [X1 - 0.42, 5.3, 15], [X1 - 0.42, 5.3, 33], [1, 1, 1], 15, [0, 0, 1, 1]); mb.box(X1 - 0.4, 0.75, 14.8, X1 - 0.3, 5.45, 33.2, C.black, 1); }
  // arrivals food & services
  const kiosk = (x        , z        , wdt        , dep        , name        , bg        , fg        , face        ) => { w.solid(x - wdt / 2, 0, z - dep / 2, x + wdt / 2, 1.1, z + dep / 2, hex(bg), IN + 1); mb.box(x - wdt / 2, 2.6, z - dep / 2, x + wdt / 2, 3.3, z + dep / 2, hex(bg), IN); for (const sx of [-1, 1]) for (const sz of [-1, 1]) mb.cb(x + sx * (wdt / 2 - 0.1), 1.85, z + sz * (dep / 2 - 0.1), 0.1, 1.5, 0.1, C.steel, 19); w.panel("k_" + name, () => drawSign("shop", name + "|" + bg + "|" + fg), x, 2.95, face === "n" ? z - dep / 2 - 0.02 : z + dep / 2 + 0.02, wdt * 0.9, 0.6, face); };
  kiosk(30, 4, 6, 3, "JOE & THE JUICE", "#1a1a1a", "#ff8fb1", "n"); kiosk(70, 34, 9, 4, "10-11", "#e2001a", "#ffffff", "n"); kiosk(56, 34, 6, 3, "GINGER", "#2f7a3a", "#ffffff", "n"); kiosk(42, 34, 6, 3, "DUNKIN'", "#f5821f", "#c2185b", "n");
  for (let i = 0; i < 5; i++) { const z = -6 + i * 4; w.solid(X1 - 3, 0, z, X1 - 0.5, 1.1, z + 3, hex(["#00953b", "#ffd200", "#e21a22", "#1f4f9a", "#111"][i]), IN + 1); }
  w.panel("carrent", () => drawSign("text", "Car rentals · Bílaleigur|#141619|#ffffff|Currency · Tax refund · Bus tickets"), X1 - 0.5, 3.4, 2, 9, 1.4, "w");
  w.panel("exitE", () => drawSign("text", "E  Exit · Útgangur|#141619|#ffffff"), X1 - 0.5, 4.3, 9, 5, 0.8, "w");
  for (let i = 0; i < 6; i++) { const tx = 34 + (i % 3) * 8, tz = 14 + Math.floor(i / 3) * 6; seatRow(w, tx, 0, tz, 6, 0); }

  // ---- r8: arrivals & baggage reclaim fill (per photos) ----
  { const ra = rnd(4242); const bc = ["#1b1b1b", "#c8102e", "#1f4f9a", "#555", "#d8c27a", "#7fb2d6", "#2f6b3a", "#e0218a", "#3a3a3a", "#8a5a3a"];
    for (const [bx, num] of [[36, "3"], [60, "4"]]                      ) {
      for (const s of [-1, 1]) for (let zz = -43.2; zz < -22.8; zz += 0.75 + ra() * 0.9) { if (ra() < 0.25) continue; const wd = 0.32 + ra() * 0.3, dp = 0.42 + ra() * 0.25, ht = 0.22 + ra() * 0.12; const cx = bx + s * (1.5 + ra() * 0.5); mb.box(cx - wd, 0.62, zz - dp / 2, cx + wd, 0.62 + ht, zz + dp / 2, hex(bc[Math.floor(ra() * bc.length)]), IN + 1); mb.box(cx - 0.06, 0.62 + ht, zz - 0.01, cx + 0.06, 0.66 + ht, zz + 0.01, hex("#222"), 0); }
      mb.cb(bx, 2.45, -46.8, 6.0, 2.8, 0.25, hex("#111"), 1); w.panel("r9belt" + num, () => r9Belt(num), bx, 2.45, -46.66, 5.6, 2.4, "s");
      mb.cb(bx + 2.1, 4.45, -46.8, 1.6, 0.85, 0.25, hex("#121315"), 1); w.panel("r8kef", () => r8Kef(), bx + 2.1, 4.45, -46.66, 1.5, 0.75, "s");
      mb.cb(bx - 2.3, 4.45, -46.8, 0.9, 0.9, 0.25, hex("#121315"), 1); w.panel("r8num" + num, () => drawSign("num", num), bx - 2.3, 4.45, -46.66, 0.8, 0.8, "s", true);
      for (let k = 0; k < 7; k++) for (const s of [-1, 1]) { if (ra() < 0.3) continue; R8.belt.push([bx + s * (3.0 + ra() * 0.6), -42.5 + k * 3 + ra(), s > 0 ? Math.PI / 2 : -Math.PI / 2, ra() < 0.45 ? 1 : 0]); }
    }
    for (let i = 0; i < 9; i++) r8Trolley(w, 24.2, -48.2 + i * 0.32, 0, 0);
    mb.cb(30, 3.0, -12.2, 4.3, 2.5, 0.2, hex("#111"), 1); w.panel("r8arr", () => r8ArrBoard(), 30, 3.0, -12.32, 4.0, 2.25, "n");
    mb.cb(64, 3.0, -11.95, 4.3, 2.5, 0.2, hex("#111"), 1); w.panel("r8arr", () => r8ArrBoard(), 64, 3.0, -11.83, 4.0, 2.25, "s");
    w.solid(41.9, 0, -14.4, 43.1, 4.4, -13.2, hex("#1c2a6e"), IN + 1); w.panel("r8exit", () => r8Exit(), 42.5, 2.3, -14.42, 1.15, 2.3, "n");
    w.panel("r8welcome", () => drawSign("text", "Velkomin til Íslands · Welcome to Iceland|#13204a|#ffffff|Arrivals · Komur"), 48, 4.45, -11.78, 8, 1.25, "s");
    // meeting point: rails from the customs exit + greeters with name boards
    w.glassWall(43, -11.8, 43, -3, 0, 1.0, C.steel, 2); w.glassWall(53, -11.8, 53, -3, 0, 1.0, C.steel, 2);
    w.panel("r8meet", () => drawSign("text", "Meeting point · Fundarstaður|#13204a|#ffffff|Taxi · Buses · Car rental →"), 48, 4.1, 0.5, 6, 0.95, "s");
    for (let i = 0; i < 9; i++) { const z = -10.8 + i * 0.95; for (const s of [-1, 1]) { const x = s < 0 ? 42.3 - (i % 2) * 0.6 : 53.7 + (i % 2) * 0.6; const ry = s < 0 ? -Math.PI / 2 : Math.PI / 2; R8.greet.push([x, z, ry]); if ((i + (s > 0 ? 1 : 0)) % 3 === 0) mb.withT(mC(mT(x, 0, z), mRY(ry)), () => { mb.box(-0.24, 1.05, -0.43, 0.24, 1.36, -0.41, hex("#f4f4f2"), IN); mb.box(-0.16, 1.17, -0.436, 0.16, 1.23, -0.43, hex("#1b2a6e"), IN); }); } }
    for (let i = 0; i < 8; i++) { const x = 44 + i * 1.15; R8.greet.push([x, -2.2 + (i % 2) * 0.5, 0]); }
    kiosk(64, 4, 5, 2.4, "Information", "#13204a", "#ffffff", "n");
    for (const [x, z] of [[24, -2], [24, 30], [78, -10], [60, 26]]) { mb.cylY(x, z, 0, 0.6, 0.4, 10, hex("#2f3236"), IN + 1); for (let k = 0; k < 5; k++) mb.cb(x + (ra() - 0.5) * 0.5, 0.85 + ra() * 0.6, z + (ra() - 0.5) * 0.5, 0.45, 0.5, 0.45, hex(k % 2 ? "#2f6b2f" : "#3e7f3a"), IN); w.col(x - 0.4, z - 0.4, x + 0.4, z + 0.4, 0, 1.4); }
    for (const [x, z, ry] of [[47, -6, Math.PI], [50, 6, Math.PI], [36, 10, 2.4], [62, 16, -2.3], [30, 26, 2.8], [58, -30, Math.PI], [40, -18, 0.6]]) { const fx = -Math.sin(ry), fz = -Math.cos(ry); r8Trolley(w, x + fx * 0.9, z + fz * 0.9, ry, 2 + Math.floor(ra() * 2)); R8.trol.push([x, z, ry]); }
  
  // ---- r8b: busier arrivals ----
  { const rb = rnd(9191);
    const cars                             = [["Europcar", "#00953b", "#ffffff"], ["Hertz", "#ffd200", "#111111"], ["Avis", "#e21a22", "#ffffff"], ["Budget", "#1f4f9a", "#ffffff"], ["Sixt", "#111111", "#ff6a00"]];
    cars.forEach((cr, i) => { const z = -6 + i * 4; w.panel("r8car" + i, () => drawSign("text", cr[0] + "|" + cr[1] + "|" + cr[2] + "|Car rental · Bílaleiga"), X1 - 0.45, 2.35, z + 1.5, 2.9, 0.55, "w"); mb.cb(X1 - 0.5, 2.35, z + 1.5, 0.05, 0.6, 3.0, hex("#111"), 1);
      for (let k = 0; k < 3; k++) { if (rb() < 0.25) continue; R8.trol.push([X1 - 4.4 - k * 1.9, z + 1.5 + (rb() - 0.5) * 0.6, -Math.PI / 2]); } });
    kiosk(26.5, -8, 4, 2, "Flybus", "#0b3d91", "#ffffff", "s"); kiosk(32.5, -8, 4, 2, "Airport Direct", "#e4002b", "#ffffff", "s");
    for (const bx of [26.5, 32.5]) for (let k = 0; k < 4; k++) { const p0 = [bx + (rb() - 0.5) * 0.6, -5.6 + k * 0.85, Math.PI]; if (k % 2) R8.greet.push(p0); else R8.trol.push([p0[0], p0[1] + 0.4, Math.PI]); }
    mb.cb(40, 3.7, 7.9, 4.3, 2.5, 0.2, hex("#111"), 1); w.panel("r8arr", () => r8ArrBoard(), 40, 3.7, 8.02, 4.0, 2.25, "s"); mb.cb(40, 4.95, 7.9, 0.1, 1.2, 0.1, hex("#222"), 19);
    for (const [sx, sz, ry] of [[62, 19, 0], [62, 20.6, Math.PI], [70, 19, 0], [70, 20.6, Math.PI], [62, 25, 0], [70, 25, 0]]              ) seatRow(w, sx, 0, sz, 6, ry);
    for (let i = 0; i < 9; i++) { const z = -10.6 + i * 0.95; for (const s of [-1, 1]) { const x = s < 0 ? 41.1 - (i % 2) * 0.5 : 54.9 + (i % 2) * 0.5; R8.greet.push([x, z, s < 0 ? -Math.PI / 2 : Math.PI / 2]); } }
    for (let i = 0; i < 8; i++) R8.greet.push([44.5 + i * 1.1, -1.0 + (i % 2) * 0.4, 0]);
    for (let i = 0; i < 16; i++) { const x = 35 + rb() * 26, z = 0.5 + rb() * 10; if (x > 26 && x < 34 && z < 6) continue; if (Math.abs(x - 50) < 1.2 && Math.abs(z - 10) < 1.2) continue; const ry = Math.PI + (rb() - 0.5) * 1.6; const fx = -Math.sin(ry), fz = -Math.cos(ry); if (i % 2 === 0) { r8Trolley(w, x + fx * 0.9, z + fz * 0.9, ry, 2 + Math.floor(rb() * 2)); R8.trol.push([x, z, ry]); } else R8.greet.push([x, z, ry]); }
    for (const bx of [36, 60]) for (const s of [-1, 1]) for (let zz = -43; zz < -23; zz += 0.7 + rb() * 0.5) { const wd = 0.3 + rb() * 0.25, dp = 0.4 + rb() * 0.2, ht = 0.24 + rb() * 0.12; const cx = bx + s * (0.95 + rb() * 0.25); mb.box(cx - wd, 0.62, zz - dp / 2, cx + wd, 0.62 + ht, zz + dp / 2, hex(["#c8102e", "#1f4f9a", "#1b1b1b", "#7fb2d6", "#d8c27a", "#e0218a", "#555"][Math.floor(rb() * 7)]), IN + 1); }
    for (const bx of [36, 60]) for (let k = 0; k < 8; k++) for (const s of [-1, 1]) { if (rb() < 0.35) continue; const x = bx + s * (4.2 + rb() * 0.6), z = -42.5 + k * 2.6 + rb(); const ry = s > 0 ? Math.PI / 2 : -Math.PI / 2; if (rb() < 0.5) { r8Trolley(w, x - s * 0.9, z, ry, 1 + Math.floor(rb() * 2)); R8.trol.push([x, z, ry]); } else R8.greet.push([x, z, ry]); }
  }

  }

  // ---------------- MAIN TERMINAL LEVEL 2 ----------------
  const fl2 = (x0        , z0        , x1        , z1        , col    , mat        , name        ) => { w.flat(x0, z0, x1, z1, L2 + 0.02, col, IN + mat, name); w.areas.push({ name, x0, z0, x1, z1, y: L2 }); };
  fl2(X0, 8, -34, T1, hex("#cfd2d4"), 2, "Security · Öryggisleit");
  fl2(-34, 25, -20, T1, hex("#cfd2d4"), 2, "Security queue · Level 2");
  fl2(X0, -32, -34, 8, hex("#f0efec"), 2, "Ísland Duty Free");
  fl2(-34, T0, X1, hole[1], C.lterr, 2, "Departure Lounge · Level 2"); fl2(-34, hole[1], hole[0], 25, C.lterr, 2, "Departure Lounge · Level 2"); fl2(hole[2], hole[1], X1, T1, C.lterr, 2, "Departure Lounge · Level 2"); fl2(X0, T0, -48, -32, hex("#4a3b2e"), 3, "Icelandair Saga Lounge"); fl2(-48, T0, -34, -32, C.lterr, 2, "Departure Lounge · Level 2");
  // railings around escalator hole
  w.glassWall(hole[0], hole[1], hole[0], hole[3], L2, L2 + 1.1, C.steel, 2); w.glassWall(hole[2], hole[1], hole[2], hole[3], L2, L2 + 1.1, C.steel, 2); w.glassWall(hole[0], hole[1], hole[2], hole[1], L2, L2 + 1.1, C.steel, 2);
  // landside / airside partitions
  w.glassWall(-34, 8, -34, 26, L2, 12, C.dark, 3); w.glassWall(-14, 25, -14, T1, L2, 12, C.dark, 3); w.glassWall(-20, 25, -14, 25, L2, 12, C.dark, 3); w.glassWall(-34, 25, -30, 25, L2, 12, C.dark, 3);
  w.glassWall(X0, 8, -78, 8, L2, 12, C.dark, 3); w.glassWall(-36, 8, -34, 8, L2, 12, C.dark, 3);
  stanchions(w, [[-32, 38], [-16, 38], [-16, 36], [-32, 36], [-32, 34], [-16, 34], [-16, 32], [-32, 32], [-32, 30], [-16, 30], [-16, 28], [-32, 28]], L2);
  // security lanes
  w.panel("secsign", () => drawSign("text", "Öryggisleit · Security|#d9531e|#ffffff|Almenn öryggisleit  ·  Hraðleið / Fast track"), -56, L2 + 5.1, 38.5, 12, 1.9, "n");
  for (let i = 0; i < 4; i++) {
    const lx = -74 + i * 10; const egz = 31;
    w.mb.cb(lx - 1.6, L2 + 0.55, egz, 0.35, 1.1, 1.6, hex("#d9dde2"), IN + 19); w.mb.cb(lx + 1.6, L2 + 0.55, egz, 0.35, 1.1, 1.6, hex("#d9dde2"), IN + 19); w.col(lx - 1.8, egz - 0.8, lx - 1.4, egz + 0.8, L2, L2 + 1.2); w.col(lx + 1.4, egz - 0.8, lx + 1.8, egz + 0.8, L2, L2 + 1.2);
    const gateC                              = { x0: lx - 1.4, z0: egz - 0.1, x1: lx + 1.4, z1: egz + 0.1, y0: L2, y1: L2 + 1.2 }; gateC.secGate = true; w.cols.push(gateC);
    mb.box(lx - 1.4, L2 + 0.5, egz - 0.03, lx + 1.4, L2 + 1.0, egz + 0.03, hex("#b8d8e8"), IN + 7);
    w.solid(lx + 2.2, L2, 12, lx + 3.2, L2 + 0.85, 30, hex("#c9ccd0"), IN + 18);
    w.solid(lx + 2.0, L2, 19, lx + 4.4, L2 + 1.9, 23, hex("#e9ebed"), IN + 1); mb.box(lx + 2.1, L2 + 0.85, 18.9, lx + 4.3, L2 + 1.5, 19.0, hex("#111"), IN);
    for (const sx of [-1.1, 1.1]) w.solid(lx + sx - 0.15, L2, 20.4, lx + sx + 0.15, L2 + 2.3, 21.6, hex("#dfe3e6"), IN + 19); mb.box(lx - 1.25, L2 + 2.3, 20.4, lx + 1.25, L2 + 2.55, 21.6, hex("#dfe3e6"), IN + 19); mb.cb(lx, L2 + 2.45, 21.0, 0.5, 0.05, 0.3, hex("#30ff70"), 8);
    for (let k = 0; k < 5; k++) mb.box(lx + 2.3, L2 + 0.86, 24 + k * 1.2, lx + 3.1, L2 + 0.95, 24.9 + k * 1.2, hex("#6d7278"), IN);
    w.addInter(lx, L2, 21, 1.6, "security", "lane" + i, () => "Walk through the scanner", () => { });
    if (i < 3) w.solid(lx + 4.6, L2, 10, lx + 5.4, L2 + 1.1, 33, hex("#b9bdc1"), IN + 19);
  }
  // Duty free walk-through
  // North row shops (front faces south)
  buildShop(w, "Elda", "elda", -34, T0 + 0.2, -22, -38, "s", L2, "ELDA|#111111|#ffffff");
  buildShop(w, "Eyesland", "eyes", -22, T0 + 0.2, -12, -38, "s", L2, "eyesland|#1a1c1f|#ffffff");
  buildShop(w, "Elko", "elko", -12, T0 + 0.2, 2, -38, "s", L2, "ELKO|#0b0b0b|#ffffff");
  buildShop(w, "Penninn Eymundsson", "penninn", 2, T0 + 0.2, 16, -38, "s", L2, "Penninn Eymundsson|#ffffff|#c8102e");
  w.solid(16, L2, T0 + 0.2, 26, L2 + 5.6, -38, hex("#d0ccc4"), IN); w.panel("wc2", () => drawSign("text", "Snyrtingar · Toilets|#141619|#ffffff"), 21, L2 + 4.4, -37.95, 6, 0.9, "s");
  // South row shops (front faces north)
  buildShop(w, "Blue Lagoon", "lagoon", -14 + 0.2, 26, -2, T1 - 0.3, "n", L2, "BLUE LAGOON ICELAND|#2b2d30|#e9f2f7");
  buildShop(w, "Húrra Reykjavík", "hurra", -2, 26, 10, T1 - 0.3, "n", L2, "HÚRRA REYKJAVÍK|#111111|#ffffff");
  buildShop(w, "66°Norður", "norður", 10, 26, 22, T1 - 0.3, "n", L2, "66°NORÐUR|#111111|#ffffff");
  buildShop(w, "Rammagerðin", "rammo", 22, 26, 36, T1 - 0.3, "n", L2, "RAMMAGERÐIN|#2a2420|#e9dcc4");
  buildShop(w, "Point", "point", 36, 26, 46, T1 - 0.3, "n", L2, "POINT|#0d4f57|#ffffff");
  w.solid(46, L2, 26, 56, L2 + 5.6, T1 - 0.3, hex("#d0ccc4"), IN);
  // Food hall east (La Trattoria / Aðalstræti)
  buildShop(w, "La Trattoria", "trattoria", 64, -22, X1 - 0.4, -4, "w", L2, "LA TRATTORIA|#7a2420|#f2e6cf");
  buildShop(w, "Jómfrúin", "jomf", 64, -4, X1 - 0.4, 12, "w", L2, "JÓMFRÚIN · Smørrebrød|#1d2a3a|#f2e6cf");
  w.panel("adal", () => drawSign("text", "AÐALSTRÆTI|#111111|#ffffff|Mathöll · Food hall"), 63.6, L2 + 7.0, -5, 14, 2.2, "w"); mb.box(63.4, L2 + 5.6, -12.5, 63.6, L2 + 8.3, 2.5, C.black, 0);
  for (let i = 0; i < 12; i++) { const tx = 46 + (i % 3) * 5, tz = -18 + Math.floor(i / 3) * 7; mb.cylY(tx, tz, L2, L2 + 0.75, 0.06, 6, C.steel, 19); mb.cylY(tx, tz, L2 + 0.72, L2 + 0.76, 0.6, 12, hex("#c8b28f"), IN + 1); w.col(tx - 0.6, tz - 0.6, tx + 0.6, tz + 0.6, L2, L2 + 0.8); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; w.seats.push({ x: tx + Math.cos(a) * 0.95, y: L2 - 0.02, z: tz + Math.sin(a) * 0.95, ry: -a - Math.PI / 2 }); mb.cb(tx + Math.cos(a) * 0.95, L2 + 0.22, tz + Math.sin(a) * 0.95, 0.45, 0.45, 0.45, hex("#2a2a2a"), IN + 1); } }
  // Bakað kiosk (red neon) & Jómfrúin-style island cafe tables
  { const bx = 14, bz = 8; w.solid(bx - 3, L2, bz - 2, bx + 3, L2 + 1.1, bz + 2, hex("#b88a5a"), IN + 1); mb.box(bx - 3.2, L2 + 3.2, bz - 2.2, bx + 3.2, L2 + 4.2, bz + 2.2, hex("#3a2a1e"), IN); for (const sx of [-1, 1]) for (const sz of [-1, 1]) mb.cb(bx + sx * 2.9, L2 + 2.15, bz + sz * 1.9, 0.12, 2.1, 0.12, hex("#7b5a3c"), IN); w.panel("bakad", () => drawShopSign("BAKAÐ|#2a1a10|#ff5a2a|bakad", 6.4 / 1.0), bx, L2 + 3.7, bz - 2.25, 6.4, 1.0, "n"); for (let k = 0; k < 8; k++) mb.cb(bx - 2.3 + k * 0.65, L2 + 1.22, bz - 1.4, 0.4, 0.16, 0.3, hex(["#c98a3e", "#a8662a", "#e0b36a", "#7a4a22"][k % 4]), IN + 1); w.glass.box(bx - 2.8, L2 + 1.1, bz - 1.9, bx + 2.8, L2 + 1.6, bz - 1.85, C.glass, IN + 7); w.panel("bakad2", () => drawSign("shop", "BAKAÐ|#3a2a1e|#ff3b2f"), bx, L2 + 3.7, bz + 2.25, 5, 0.9, "s"); for (let k = 0; k < 6; k++) mb.cb(bx - 2.2 + k * 0.9, L2 + 1.25, bz - 1.6, 0.7, 0.3, 0.4, hex(["#d9a05b", "#c47a3a", "#f0d8a8"][k % 3]), IN); w.addInter(bx, L2, bz - 3, 2.5, "buy", "bakad", () => "Buy a kanilsnúður at Bakað (+50)", () => { }); }
  for (let i = 0; i < 8; i++) { const tx = -4 + (i % 4) * 4.5, tz = -24 + Math.floor(i / 4) * 5; mb.cylY(tx, tz, L2, L2 + 0.75, 0.06, 6, C.steel, 19); mb.cylY(tx, tz, L2 + 0.72, L2 + 0.76, 0.55, 12, hex("#f2f0ea"), IN + 1); w.col(tx - 0.55, tz - 0.55, tx + 0.55, tz + 0.55, L2, L2 + 0.8); for (let k = 0; k < 2; k++) { const a = k * Math.PI; w.seats.push({ x: tx + Math.cos(a) * 0.9, y: L2 - 0.02, z: tz + Math.sin(a) * 0.9, ry: -a - Math.PI / 2 }); mb.cb(tx + Math.cos(a) * 0.9, L2 + 0.22, tz, 0.45, 0.45, 0.45, hex("#3e6b4a"), IN + 1); } }
  // Elda inter
  w.addInter(-28, L2, -36, 2.6, "buy", "elda", () => "Grab a burger at Elda (+50)", () => { });
  // Glass roof hall: lantern, trusses, stained glass artwork, gate sign + boards
  const GX0 = -14, GX1 = 40, GZ0 = -34, GZ1 = 25, GY0 = 12, GY1 = 18;
  w.glass.quad([GX0, GY1, GZ1], [GX1, GY1, GZ1], [GX1, GY1, GZ0], [GX0, GY1, GZ0], C.glass, 7);
  for (const [a, b] of [[[GX0, GZ0], [GX1, GZ0]], [[GX0, GZ1], [GX1, GZ1]], [[GX0, GZ0], [GX0, GZ1]], [[GX1, GZ0], [GX1, GZ1]]]                ) w.glassWall(a[0], a[1], b[0], b[1], GY0, GY1, C.white, 3, false);
  for (let x = GX0; x <= GX1; x += 3) { mb.box(x - 0.08, GY1 - 0.25, GZ0, x + 0.08, GY1 - 0.05, GZ1, C.white, 19); mb.box(x - 0.06, GY0 + 2.8, GZ0, x + 0.06, GY0 + 3.0, GZ1, C.white, 19); }
  for (let z = GZ0; z <= GZ1; z += 3) { mb.box(GX0, GY1 - 0.25, z - 0.08, GX1, GY1 - 0.05, z + 0.08, C.white, 19); }
  for (let x = GX0; x < GX1; x += 3) for (let z = GZ0; z < GZ1; z += 6) { mb.tube([x, GY0 + 2.9, z], [x + 3, GY1 - 0.15, z + 3], 0.05, 4, C.white, 19); mb.tube([x + 3, GY0 + 2.9, z], [x, GY1 - 0.15, z + 3], 0.05, 4, C.white, 19); }
  // roof ceiling (rest of L2)
  const ceil2 = (x0        , z0        , x1        , z1        ) => { mb.quad([x0, 12, z0], [x1, 12, z0], [x1, 12, z1], [x0, 12, z1], C.ceil, IN); ceilLights(w, x0, z0, x1, z1, 11.98, 6); };
  ceil2(X0, T0, GX0, T1); ceil2(GX1, T0, X1, T1); ceil2(GX0, T0, GX1, GZ0); ceil2(GX0, GZ1, GX1, T1);
  { const e = w.addTex("stained", () => drawSign("stained"), false); const cy = 15.5, cx = 13, cz = -6; const R = 8; const P = (a        )     => [cx + Math.cos(a) * R * 1.4, cy, cz + Math.sin(a) * R]; for (let i = 0; i < 6; i++) { const a0 = i * Math.PI / 3, a1 = (i + 1) * Math.PI / 3; const p0 = P(a0), p1 = P(a1); e.mb.tri([cx, cy, cz], p0, p1, [1, 1, 1], 9, [0.5, 0.5], [0.5 + Math.cos(a0) * 0.5, 0.5 + Math.sin(a0) * 0.5], [0.5 + Math.cos(a1) * 0.5, 0.5 + Math.sin(a1) * 0.5]); } for (let i = 0; i < 6; i++) { const p0 = P(i * Math.PI / 3), p1 = P((i + 1) * Math.PI / 3); mb.tube(p0, p1, 0.1, 4, hex("#3a2a10"), 19); mb.tube([p0[0], cy, p0[2]], [p0[0], GY1, p0[2]], 0.03, 4, C.steel, 19); } }
  { const sx = 13, sz = -6, sy = 10.4; mb.box(sx - 9, sy - 1.6, sz - 0.3, sx + 9, sy + 1.0, sz + 0.3, hex("#c9c3b8"), 0); w.panel("gates_s1", () => drawSign("gates"), sx, sy + 0.55, sz + 0.32, 5, 0.9, "s"); w.panel("gates_s2", () => drawSign("gates"), sx, sy + 0.55, sz - 0.32, 5, 0.9, "n");
    for (let i = 0; i < 3; i++) { w.panel("boardT", () => cnv(512, 1024)[0], sx - 1.4 + i * 1.4, sy - 0.75, sz + 0.33, 1.2, 1.5, "s", false, [1, 1, 1], [0, 0.25, 1, 1]); } w.boardSpots.push([sx, L2 + 1.0, sz + 2]);
    for (const o of [-6.5, 6.5]) { w.panel("redscreen", () => { const [cv, c] = cnv(512, 256); const g = c.createRadialGradient(256, 128, 10, 256, 128, 300); g.addColorStop(0, "#ffb347"); g.addColorStop(0.4, "#e3351f"); g.addColorStop(1, "#2a0505"); c.fillStyle = g; c.fillRect(0, 0, 512, 256); c.fillStyle = "#fff"; font(c, 40, 800); c.fillText("KEF", 30, 70); font(c, 30, 600); c.fillText("Velkomin · Welcome", 30, 220); return cv; }, sx + o, sy - 0.5, sz + 0.33, 3.2, 1.6, "s"); }
    mb.tube([sx - 8, sy + 1, sz], [sx - 8, GY1, sz], 0.05, 4, C.steel, 19); mb.tube([sx + 8, sy + 1, sz], [sx + 8, GY1, sz], 0.05, 4, C.steel, 19); }
  boardUnit(w, "boardW", 30, L2 + 3.6, -30, "s"); boardUnit(w, "boardW", -24, L2 + 3.4, 2, "e"); boardUnit(w, "boardT", -28, L2 + 3.4, -26, "e");
  // round columns L2
  for (const [x, z] of [[-14, -34], [40, -34], [-14, 25], [40, 25], [-34, -20], [-34, 0], [60, -30], [60, 20]]              ) { mb.cylY(x, z, L2, 12, 0.5, 14, hex("#e8e4dc"), IN + 1); w.col(x - 0.5, z - 0.5, x + 0.5, z + 0.5, L2, 12); }
  // walls L2 exterior
  w.glassWall(X0, T0, -46, T0, L2, 12, C.bronze, 3); w.glassWall(-34, T0, X1, T0, L2, 12, C.bronze, 3);
  w.glassWall(X1, -25, X1, T1, L2, 12, C.bronze, 3);
  // Saga lounge
  w.glassWall(-48, T0, -48, -34, L2, 12, C.dark, 3); w.glassWall(X0, -32, -50, -32, L2, 12, C.dark, 3); w.glassWall(-48, -32, -48, -34, L2, 12, C.dark, 3);
  for (let i = 0; i < 6; i++) { const sx = -76 + i * 4.5; w.solid(sx - 1.2, L2, -47, sx + 1.2, L2 + 0.45, -45.8, hex("#2f5a3e"), IN + 1); mb.box(sx - 1.2, L2 + 0.45, -47, sx + 1.2, L2 + 0.95, -46.7, hex("#2f5a3e"), IN + 1); w.seats.push({ x: sx, y: L2 + 0.02, z: -46.3, ry: 0 }); }
  w.panel("saga", () => drawSign("text", "Icelandair Saga Lounge|#1b3f94|#ffffff"), -64, L2 + 4.2, -31.9, 8, 1.25, "s");
  // fire alarms L1/L2
  for (const [x, z, f] of [[X0 + 0.25, -30, "e"], [X0 + 0.25, 20, "e"], [X1 - 0.25, -30, "w"], [-2, -39.9, "s"], [21, -37.9, "s"], [X1 - 0.25, 30, "w"]]                              ) alarmPoint(w, x, 0, z, f);
  for (const [x, z, f] of [[-33.8, 15, "e"], [-13.8, 30, "e"], [16, -37.8, "s"], [46.2, 30, "e"], [63.4, 15, "w"]]                              ) alarmPoint(w, x, L2, z, f);
  // ---------------- EAST WING (A1-A4, A6) ----------------
  const WX0 = X1, WX1 = 250, WZ0 = -50, WZ1 = -25;
  w.solid(WX0, 0, WZ0, WX1, L2, WZ1, hex("#8d8f92"), 12, "");
  w.flat(WX0, WZ0, WX1, WZ1, L2 + 0.02, C.lterr, IN + 2, "East Wing · Gates A1–A6"); w.areas.push({ name: "East Wing · Gates A1–A6", x0: WX0, z0: WZ0, x1: WX1, z1: WZ1, y: L2 });
  mb.quad([WX0, 12, WZ0], [WX1, 12, WZ0], [WX1, 12, WZ1], [WX0, 12, WZ1], C.ceil, IN); ceilLights(w, WX0, WZ0, WX1, WZ1, 11.98, 5);
  w.glassWall(WX0, WZ1, WX1, WZ1, L2, 12, C.bronze, 3); w.glassWall(WX1, WZ0, WX1, WZ1, L2, 12, C.bronze, 3);
  const aGates                     = [["A1", 100], ["A2", 140], ["A3", 180], ["A4", 220]];
  let gx0 = WX0; for (const [g, x] of aGates) { w.glassWall(gx0, WZ0, x + 4, WZ0, L2, 12, C.bronze, 3); gx0 = x + 9; } w.glassWall(gx0, WZ0, WX1, WZ0, L2, 12, C.bronze, 3);
  for (const [g, x] of aGates) { const door = jetBridge(w, "n", x, WZ0, L2 + 0.02, 3.4, g); gateLounge(w, g, x + 6.5, L2 + 0.02, WZ0 + 4, "n", [x, 0, -82.3], door, "bridge", "Icelandair", 0); }
  for (let x = 90; x < WX1; x += 20) { mb.cylY(x, -30, L2, 12, 0.45, 14, hex("#e8e4dc"), IN + 1); w.col(x - 0.45, -30.45, x + 0.45, -29.55, L2, 12); }
  { const x = 244, z = -38; gateLounge(w, "A6", x, L2 + 0.02, z, "e", [270, 0, -38], [249, L2, -38], "bus", "Icelandair", 0); w.panel("pointsj", () => drawSign("shop", "POINT ▷ Sjálfsalar|#0f5a63|#ffffff"), 232, L2 + 3.2, -25.4, 4, 0.8, "n"); w.solid(229, L2, -27, 235, L2 + 2.0, -25.3, hex("#0f5a63"), IN + 1); }
  alarmPoint(w, 160, L2, -25.3, "n"); boardUnit(w, "boardW", 120, L2 + 3.6, -26, "n"); boardUnit(w, "boardW", 200, L2 + 3.6, -26, "n");
  // roof of wing
  mb.box(WX0, 12, WZ0, WX1, 12.6, WZ1, hex("#6f7174"), 16);
  // ---------------- PIER CORRIDOR (A11-A16) ----------------
  const PX0 = -46, PX1 = -34, PZ0 = -168, PZ1 = T0;
  w.solid(PX0, 0, PZ0, PX1, L2, PZ1, hex("#8d8f92"), 12);
  w.flat(PX0, PZ0, PX1, PZ1, L2 + 0.02, C.beige, IN + 2, "Pier · Gates A11–A16"); w.areas.push({ name: "Pier · Gates A11–A16", x0: PX0, z0: PZ0, x1: PX1, z1: PZ1, y: L2 });
  mb.quad([PX0, 11, PZ0], [PX1, 11, PZ0], [PX1, 11, PZ1], [PX0, 11, PZ1], hex("#b46a3a"), IN); for (let z = PZ0 + 2; z < PZ1; z += 3) mb.box(PX0 + 1, 10.9, z, PX1 - 1, 11, z + 0.3, hex("#fff2d0"), 8);
  mb.box(PX0, 11, PZ0, PX1, 12.4, PZ1, hex("#6f7174"), 16, "b");
  const pg                             = [["A11", -75, "w"], ["A13", -115, "w"], ["A15", -155, "w"], ["A12", -75, "e"], ["A14", -115, "e"], ["A16", -155, "e"]];
  for (const side of ["w", "e"]) { const x = side === "w" ? PX0 : PX1; const gs = pg.filter(g => g[2] === side).map(g => g[1]).sort((a, b) => b - a); let zc = PZ1; for (const gz of gs) { const a = side === "w" ? gz - 4.5 : gz + 8.5, b = side === "w" ? gz - 8.5 : gz + 4.5; w.glassWall(x, zc, x, Math.max(a, b), L2, 11, C.bronze, 3); zc = Math.min(a, b); } w.glassWall(x, zc, x, PZ0, L2, 11, C.bronze, 3); }
  for (const [g, gz, side] of pg) { const door = jetBridge(w, side, side === "w" ? PX0 : PX1, gz, L2 + 0.02, 3.4, g); gateLounge(w, g, side === "w" ? PX0 + 2 : PX1 - 2, L2 + 0.02, gz + (side === "w" ? -6.5 : 6.5), side, side === "w" ? [-78.3, 0, gz] : [-1.7, 0, gz], door, "bridge", "Icelandair", 0); }
  for (let i = 0; i < 4; i++) w.panel("lagoon", () => drawSign("lagoon"), PX1 - 0.15, L2 + 3, -60 - i * 40 - 20, 14, 3.5, "w");
  for (const z of []            ) { mb.box(PX0 + 4.5, L2, z - 12, PX0 + 6.5, L2 + 0.3, z + 12, hex("#3a3d42"), IN + 18); mb.box(PX0 + 4.4, L2 + 0.3, z - 12, PX0 + 4.5, L2 + 1.1, z + 12, C.glass, 0); mb.box(PX0 + 6.5, L2 + 0.3, z - 12, PX0 + 6.6, L2 + 1.1, z + 12, C.glass, 0); w.col(PX0 + 4.4, z - 12, PX0 + 6.6, z + 12, L2, L2 + 1.1); }
  w.panel("gates_p", () => drawSign("gates"), (PX0 + PX1) / 2, L2 + 4.2, PZ1 - 1, 9, 2.25, "s"); w.panel("exit_p", () => drawSign("exit"), (PX0 + PX1) / 2, L2 + 3.6, -100, 8, 1.25, "s");
  alarmPoint(w, PX1 - 0.25, L2, -95, "w"); alarmPoint(w, PX0 + 0.25, L2, -135, "e"); boardUnit(w, "boardW", (PX0 + PX1) / 2 + 2, L2 + 3.6, -61, "s");
  // ---------------- SOUTH BUILDING (C gates L2, D gates L1) ----------------
  const SX0 = -230, SX1 = 110, SZ0 = -200, SZ1 = -182, HX0 = -66, HX1 = -14, HZ1 = -168;
  for (const lv of [0, L2]) {
    const nm = lv === 0 ? "D Gates · Level 1 (non-Schengen)" : "C Gates · Level 2 (Schengen)";
    const fc = lv === 0 ? hex("#b39b78") : C.lterr, fm = lv === 0 ? 3 : 2;
    if (lv === 0) w.flat(SX0, SZ0, SX1, SZ1, lv + 0.02, fc, IN + fm, nm); else { w.flat(SX0, SZ0, -28, SZ1, lv + 0.02, fc, IN + fm, "-"); w.flat(-20, SZ0, SX1, SZ1, lv + 0.02, fc, IN + fm, "-"); w.flat(-28, -184, -20, SZ1, lv + 0.02, fc, IN + fm, "-"); }
    w.flat(HX0, SZ1, HX1, HZ1, lv + 0.02, fc, IN + fm, nm);
    w.areas.push({ name: nm, x0: SX0, z0: SZ0, x1: SX1, z1: SZ1, y: lv }); w.areas.push({ name: nm, x0: HX0, z0: SZ1, x1: HX1, z1: HZ1, y: lv });
    const ch = lv === 0 ? L1C : 11.5; const cq = (a, b, c, d) => mb.quad([a, ch, b], [c, ch, b], [c, ch, d], [a, ch, d], C.ceil, IN); if (lv === 0) { cq(SX0, SZ0, -28, SZ1); cq(-20, SZ0, SX1, SZ1); cq(-28, -184, -20, SZ1); } else cq(SX0, SZ0, SX1, SZ1); mb.quad([HX0, ch, SZ1], [HX1, ch, SZ1], [HX1, ch, HZ1], [HX0, ch, HZ1], C.ceil, IN); ceilLights(w, SX0, SZ0, SX1, SZ1, ch - 0.02, 5);
    const top = lv === 0 ? L1C : 12;
    w.glassWall(SX0, SZ1, HX0, SZ1, lv, top, C.bronze, 3); w.glassWall(HX1, SZ1, SX1, SZ1, lv, top, C.bronze, 3); w.glassWall(SX0, SZ0, SX0, SZ1, lv, top, C.bronze, 3); w.glassWall(SX1, SZ0, SX1, SZ1, lv, top, C.bronze, 3);
    w.glassWall(HX0, SZ1, HX0, HZ1, lv, top, C.bronze, 3); w.glassWall(HX1, SZ1, HX1, HZ1, lv, top, C.bronze, 3);
    if (lv === 0) { w.glassWall(HX0, HZ1, HX1, HZ1, 0, L1C, C.bronze, 3); } else { w.glassWall(HX0, HZ1, PX0, HZ1, L2, 12, C.bronze, 3); w.glassWall(PX1, HZ1, HX1, HZ1, L2, 12, C.bronze, 3); w.flat(PX0, HZ1, PX1, PZ0, L2 + 0.02, C.beige, IN + 2, "Pier · Gates A11–A16"); }
    if (lv === 0) for (let x = SX0 + 10; x < SX1; x += 24) { mb.box(x, 0, SZ1 - 0.6, x + 4, L1C, SZ1 - 0.2, hex("#a77b50"), IN + 10); }
  }
  mb.box(SX0, L1C, SZ0, SX1, L2, SZ1, C.conc, 0, "tb"); mb.box(HX0, L1C, SZ1, HX1, L2, HZ1, C.conc, 0, "tb"); mb.box(SX0, 12, SZ0, SX1, 12.6, SZ1, hex("#6f7174"), 16); mb.box(HX0, 12, SZ1, HX1, 12.6, HZ1, hex("#6f7174"), 16);
  // escalator down from C (L2) to D (L1) with passport control on L2
  const eh = [-28, -199, -20, -184];
  // v15: a real open escalator shaft from C gates (Level 2) down to D gates (Level 1): two lanes, steps, glass balustrades, handrails
  { const EZ0 = -197, EZ1 = -184, Y0 = 0.02, Y1 = L2 + 0.02; const fyz = (z) => Y0 + (Y1 - Y0) * (z - EZ0) / (EZ1 - EZ0);
    w.ramp(eh[0] + 0.5, EZ0, eh[2] - 0.5, EZ1, Y0, Y1, 3, hex("#3a3e43"), IN + 18, "Escalator · D Gates");
    const wallC = hex("#d9d6cf");
    mb.box(eh[0] - 0.12, L1C - 0.02, -200, eh[0], L2 + 0.02, eh[3], wallC, IN + 1); mb.box(eh[2], L1C - 0.02, -200, eh[2] + 0.12, L2 + 0.02, eh[3], wallC, IN + 1); mb.box(eh[0], L1C - 0.02, eh[3], eh[2], L2 + 0.02, eh[3] + 0.12, wallC, IN + 1);
    mb.box(eh[0] - 0.3, L2 + 0.02, -200, eh[0], L2 + 0.06, eh[3], C.steel, 19); mb.box(eh[2], L2 + 0.02, -200, eh[2] + 0.3, L2 + 0.06, eh[3], C.steel, 19);
    const rail = (x, za, ya, zb, yb, hw, h0, h1, col, mat) => { const A = [x - hw, ya + h0, za], B = [x + hw, ya + h0, za], C2 = [x + hw, yb + h0, zb], D = [x - hw, yb + h0, zb], A2 = [x - hw, ya + h1, za], B2 = [x + hw, ya + h1, za], C3 = [x + hw, yb + h1, zb], D3 = [x - hw, yb + h1, zb]; mb.quad(A2, B2, C3, D3, col, mat); mb.quad(A, B, C2, D, col, mat); mb.quad(A, D, D3, A2, col, mat); mb.quad(B, C2, C3, B2, col, mat); };
    for (const [la, lb] of [[eh[0] + 0.5, -24.3], [-23.7, eh[2] - 0.5]]) {
      for (let z = EZ0; z < EZ1 - 0.01; z += 0.4) { const z2 = Math.min(EZ1, z + 0.4); mb.box(la + 0.06, fyz(z) - 0.03, z, lb - 0.06, fyz(z2) + 0.01, z2, hex("#2b2f33"), IN + 18); mb.box(la + 0.06, fyz(z2) + 0.01, z2 - 0.05, lb - 0.06, fyz(z2) + 0.025, z2, hex("#f2c230"), 0); }
      mb.box(la, Y0, EZ0 - 1.2, lb, Y0 + 0.03, EZ0, hex("#8d9399"), 19); mb.box(la, Y1, EZ1, lb, Y1 + 0.03, EZ1 + 1.2, hex("#8d9399"), 19);
      mb.box(la, Y1 + 0.03, EZ1 + 0.02, lb, Y1 + 0.045, EZ1 + 0.14, hex("#f2c230"), 0); mb.box(la, Y0 + 0.03, EZ0 - 0.14, lb, Y0 + 0.045, EZ0 - 0.02, hex("#f2c230"), 0);
    }
    for (const x of [eh[0] + 0.5, -24.0, eh[2] - 0.5]) {
      for (const [za, ya, zb, yb] of [[EZ0 - 1.2, Y0, EZ0, Y0], [EZ0, Y0, EZ1, Y1], [EZ1, Y1, EZ1 + 1.2, Y1]]) {
        w.glass.quad([x, ya + 0.16, za], [x, yb + 0.16, zb], [x, yb + 0.95, zb], [x, ya + 0.95, za], C.glass, IN + 7);
        rail(x, za, ya, zb, yb, 0.07, 0.94, 1.06, hex("#141518"), 1); rail(x, za, ya, zb, yb, x === -24.0 ? 0.3 : 0.1, 0.0, 0.16, C.steel, 19);
      }
    }
    for (const x of [eh[0] + 0.42, eh[2] - 0.42]) { mb.quad([x, 0.02, EZ0], [x, 0.02, EZ1], [x, Y1 - 0.05, EZ1], [x, Y0, EZ0], hex("#c3c7cc"), 19); }
    mb.quad([eh[0] + 0.42, 0.02, EZ1 - 0.02], [eh[2] - 0.42, 0.02, EZ1 - 0.02], [eh[2] - 0.42, Y1 - 0.05, EZ1 - 0.02], [eh[0] + 0.42, Y1 - 0.05, EZ1 - 0.02], hex("#c3c7cc"), 19);
    w.col(eh[0], eh[3], eh[2], eh[3] + 0.3, 0, L1C);
    w.col(eh[0] - 0.2, EZ0 + 0.4, eh[0] + 0.5, eh[3], 0, L2 + 1.2); w.col(eh[2] - 0.5, EZ0 + 0.4, eh[2] + 0.2, eh[3], 0, L2 + 1.2);
    w.col(-24.3, EZ0 + 0.6, -23.7, eh[3] - 0.6, 0, L2 + 1.2);
  }
  w.floors = w.floors.filter(f => !(f.y0 === L2 + 0.02 && f.name.indexOf("C Gates") === 0 && f.x0 === SX0));
  w.floors.push({ x0: SX0, z0: SZ0, x1: eh[0], z1: SZ1, y0: L2 + 0.02, y1: L2 + 0.02, ax: 0, name: "C Gates · Level 2 (Schengen)" }, { x0: eh[2], z0: SZ0, x1: SX1, z1: SZ1, y0: L2 + 0.02, y1: L2 + 0.02, ax: 0, name: "C Gates · Level 2 (Schengen)" }, { x0: eh[0], z0: eh[3], x1: eh[2], z1: SZ1, y0: L2 + 0.02, y1: L2 + 0.02, ax: 0, name: "C Gates · Level 2 (Schengen)" });
  w.glassWall(eh[0], -200, eh[0], eh[3], L2, L2 + 1.1, C.steel, 2); w.glassWall(eh[2], -200, eh[2], eh[3], L2, L2 + 1.1, C.steel, 2);
  w.glassWall(eh[0], eh[3], eh[0], -179.8, L2, L2 + 1.1, C.steel, 2); w.glassWall(eh[2], eh[3], eh[2], -179.8, L2, L2 + 1.1, C.steel, 2);
  w.panel("dgates", () => drawSign("dgates"), -24, L2 + 4.25, -186.0, 6, 1.9, "s"); mb.box(-24.05, L2 + 5.2, -186.05, -23.95, 11.5, -185.95, C.steel, 19);
  // v15 passport control: three booths, two lanes lined up with the escalator lanes, e-gate flaps that swing open after your stamp
  for (const bx of [-27.2, -24, -20.8]) { w.solid(bx - 0.6, L2, -181.6, bx + 0.6, L2 + 1.15, -179.8, hex("#e4e1da"), IN + 1); mb.box(bx - 0.61, L2 + 0.85, -179.82, bx + 0.61, L2 + 0.97, -179.78, hex("#1f4f9a"), 1); mb.box(bx - 0.61, L2, -179.82, bx + 0.61, L2 + 0.1, -179.78, hex("#555"), 1); mb.box(bx - 0.6, L2 + 1.15, -181.6, bx + 0.6, L2 + 2.3, -181.5, hex("#b8d8e8"), IN + 7); mb.box(bx - 0.62, L2 + 2.3, -181.7, bx + 0.62, L2 + 2.42, -179.7, hex("#13204a"), 1); mb.box(bx - 0.5, L2 + 1.15, -179.85, bx + 0.5, L2 + 1.2, -179.6, C.steel, 19); }
  w.panel("passport", () => drawSign("text", "Passport control · Vegabréfaskoðun|#13204a|#ffffff|D Gates · Departures only"), -24, L2 + 4.75, -179.5, 7.5, 1.2, "s"); mb.box(-27.6, L2 + 4.1, -179.62, -20.4, L2 + 5.4, -179.56, hex("#0b1638"), 1); for (const x of [-26, -22]) mb.box(x - 0.03, L2 + 5.35, -179.6, x + 0.03, 11.5, -179.54, C.steel, 19);
  stanchions(w, [[-30.5, -171], [-30.5, -179.6]], L2); stanchions(w, [[-17.5, -171], [-17.5, -179.6]], L2);
  { const pcC = { x0: eh[0], z0: -182.45, x1: eh[2], z1: -182.15, y0: L2, y1: L2 + 1.2 }; pcC.passGate = true; w.cols.push(pcC); for (const x of [eh[0] + 0.15, -24, eh[2] - 0.15]) mb.box(x - 0.12, L2, -182.45, x + 0.12, L2 + 1.05, -182.15, C.steel, 19); }
  w.r15flaps = [[-26.6, -24.6], [-23.4, -21.4]];
  w.addInter(-24, L2, -178.6, 6.5, "passport", "pc", () => "🛂 Show passport", () => { });
  { const cart = (x, y, z, body, top) => { w.solid(x - 1.3, y, z - 0.8, x + 1.3, y + 1.0, z + 0.8, body, IN + 1); mb.box(x - 1.4, y + 1.0, z - 0.9, x + 1.4, y + 1.06, z + 0.9, C.steel, 19); mb.cylY(x, z, y + 1.06, y + 2.5, 0.05, 6, C.steel, 19); mb.cylY(x, z, y + 2.5, y + 2.62, 1.7, 16, top, 1); for (const s of [-1, 1]) mb.cylY(x + s * 0.9, z, y + 1.06, y + 1.4, 0.18, 10, hex("#e9e4da"), 1); };
    cart(-57, L2, -174, hex("#c8102e"), hex("#f4f4f4")); cart(-38, 0, -170, hex("#5a3a24"), hex("#1b3f94")); }
  // C + D gates on arms
  const arms                     = [[-85, 22], [-125, 24], [-165, 26], [-205, 28], [5, 31], [45, 33], [85, 35]];
  for (const [x, n] of arms) {
    const cg = "C" + n, dg = "D" + n;
    const door = jetBridge(w, "n", x, SZ0, L2 + 0.02, 3.4, cg);
    gateLounge(w, cg, x + 6.5, L2 + 0.02, SZ0 + 4, "n", [x, 0, -232.3], door, "bridge", "Icelandair", 0);
    gateLounge(w, dg, x - 10, 0.02, SZ0 + 4, "n", [x, 0, -232.3], [x - 10, 0.02, SZ0 - 0.5], "bus", "Icelandair", 0);
  }
  gateLounge(w, "D15", -60, 0.02, -176, "w", [-90, 0, -176], [HX0 - 0.5, 0.02, -176], "bus", "Icelandair", 0);
  gateLounge(w, "D16", -20, 0.02, -176, "e", [10, 0, -176], [HX1 + 0.5, 0.02, -176], "bus", "Icelandair", 0);
  for (let i = 0; i < 6; i++) { const x = -150 + i * 45; alarmPoint(w, x, 0, SZ1 - 0.25, "n"); alarmPoint(w, x + 20, L2, SZ1 - 0.25, "n"); }

  // ---- r8: fill the D gates corridor (Level 1) per photos: beige seat rows, wood-slat columns, plants, bins, D signs ----
  { const beige = hex("#cdb48f"), wood = hex("#a77b50"); const rd = rnd(808);
    const gapsD             = [[-205, -185], [-165, -145], [-125, -105], [-84, -68], [-56, -33], [5, 25], [45, 65], [87, 108]];
    for (const [a, b] of gapsD) { const mid = (a + b) / 2, n = Math.max(6, Math.floor((b - a - 5) / 0.6));
      seatRow(w, mid, 0, -191.2, n, 0, beige); seatRow(w, mid, 0, -190.4, n, Math.PI, beige); if (a !== -56) { seatRow(w, mid, 0, -186.8, n, 0, beige); seatRow(w, mid, 0, -186.0, n, Math.PI, beige); }
      for (const px of [a + 1.2, b - 1.2]) { mb.cylY(px, -193.6, 0, 0.55, 0.4, 10, hex("#2f3236"), IN + 1); for (let k = 0; k < 5; k++) mb.cb(px + (rd() - 0.5) * 0.5, 0.8 + rd() * 0.6, -193.6 + (rd() - 0.5) * 0.5, 0.45, 0.5, 0.45, hex(k % 2 ? "#2f6b2f" : "#3e7f3a"), IN); w.col(px - 0.4, -194, px + 0.4, -193.2, 0, 1.4); }
      w.solid(mid - 1.1, 0, -194.0, mid - 0.2, 1.0, -193.4, hex("#3a3d42"), IN + 1); w.solid(mid + 0.2, 0, -194.0, mid + 1.1, 1.0, -193.4, hex("#3a3d42"), IN + 1); mb.box(mid - 1.1, 1.0, -194.0, mid - 0.2, 1.05, -193.4, hex("#2f8a3a"), IN + 1); mb.box(mid + 0.2, 1.0, -194.0, mid + 1.1, 1.05, -193.4, hex("#1f5fb0"), IN + 1);
      mb.box(mid - 0.7, 0, -197.6, mid + 0.7, L1C, -196.2, wood, IN + 10); w.col(mid - 0.7, -197.6, mid + 0.7, -196.2, 0, L1C); w.panel("dgates1", () => drawSign("dgates"), mid, 3.7, -196.17, 3.4, 1.06, "s");
      for (let k = 0; k < 5; k++) R8.wait.push([a + 1 + rd() * (b - a - 2), -198.3 + rd() * 0.9, (rd() - 0.5) * 0.8]);
    }
    for (let x = SX0 + 6; x < SX1 - 4; x += 30) { if (x > -70 && x < -10) continue; w.panel("r8adnl", () => r8Ad("nl"), x, 2.6, SZ1 - 0.75, 5.0, 2.15, "n"); mb.box(x - 2.6, 1.45, SZ1 - 0.72, x + 2.6, 3.75, SZ1 - 0.6, hex("#111"), 1); }
  }
  boardUnit(w, "boardW", -40, L2 + 3.6, -183.4, "s"); boardUnit(w, "boardW", -40, 3.4, -183.4, "s"); boardUnit(w, "boardT", -55, 3.3, -170, "s");
  w.panel("dgates1", () => drawSign("dgates"), -40, 4.4, -198.6, 6, 1.9, "s");
  // walls between south building gate-door gaps at L2 north wall (bridges): leave gaps
  for (const lv of [0, L2]) { let xs = SX0; for (const [x] of arms.slice().sort((p, q) => p[0] - q[0])) { const a = lv === L2 ? x + 4 : x - 12, b = lv === L2 ? x + 9 : x - 8; w.glassWall(xs, SZ0, a, SZ0, lv, lv === 0 ? L1C : 12, C.bronze, 3); xs = b; } w.glassWall(xs, SZ0, SX1, SZ0, lv, lv === 0 ? L1C : 12, C.bronze, 3); }

  // ===================== ROUND 9: new layout =====================
  // Level 2 = departures (check-in in the west hall, security, duty free, shops, gates)
  // Level 1 = arrivals (bottom floor, under departures)
  { const WX0 = -134, WX1 = X0, WZ0 = 9, WZ1 = T1; const ra = rnd(909);
    const EH = [-90, 14, -84, 30]; // escalator hole in the west hall slab (top at north end)
    // ---------- LEVEL 1 (bottom floor): arrivals · car rental & buses ----------
    w.flat(WX0, WZ0, WX1, WZ1, 0.02, hex("#bdb9b2"), IN + 2, "Arrivals · Car rental & buses"); w.areas.push({ name: "Arrivals Hall · Car rental & buses", x0: WX0, z0: WZ0, x1: WX1, z1: WZ1, y: 0 });
    mb.quad([WX0, L1C, WZ0], [WX1, L1C, WZ0], [WX1, L1C, WZ1], [WX0, L1C, WZ1], hex("#d9d7d2"), IN); ceilLights(w, WX0, WZ0, WX1, WZ1, L1C - 0.01, 5);
    // slab between the floors (with escalator hole)
    mb.box(WX0, L1C, WZ0, EH[0], L2, WZ1, C.conc, 0, "tb"); mb.box(EH[2], L1C, WZ0, WX1, L2, WZ1, C.conc, 0, "tb"); mb.box(EH[0], L1C, WZ0, EH[2], L2, EH[1], C.conc, 0, "tb"); mb.box(EH[0], L1C, EH[3], EH[2], L2, WZ1, C.conc, 0, "tb");
    // outer walls of the west hall, both floors
    w.solid(WX0, 0, WZ0 - 0.4, WX1, 12.5, WZ0, hex("#cfccc6"), IN + 12); w.solid(WX0 - 0.4, 0, WZ0, WX0, 12.5, WZ1, hex("#cfccc6"), IN + 12);
    // south facade: glass, with an arrivals door (L1) and departures doors (L2)
    w.glassWall(WX0, WZ1, -126, WZ1, 0, L1C, C.dark, 3); w.glassWall(-119, WZ1, WX1, WZ1, 0, L1C, C.dark, 3);
    w.glassWall(WX0, WZ1, -115, WZ1, L2, 12.5, C.dark, 3); w.glassWall(-104, WZ1, WX1, WZ1, L2, 12.5, C.dark, 3); mb.box(WX0, L1C, WZ1 - 0.2, WX1, L2, WZ1 + 0.2, hex("#2a2c30"), 0);
    for (const [a, b2, y0, y1] of [[-126, -119, 0, 3.2], [-115, -104, L2, L2 + 3.4]]) { w.glass.box(a, y1, WZ1 - 0.04, b2, y0 === 0 ? L1C : 12.5, WZ1 + 0.04, C.glass, IN + 7); mb.box(a, y1 - 0.12, WZ1 - 0.15, b2, y1, WZ1 + 0.15, C.dark, 0); }
    w.panel("r9arrdoor", () => r9DirCv([{ b: "exit", t: "Arrivals · Komur", s: "Exit · Taxi · Flybus", d: "" }], [""]), -122.5, 3.9, WZ1 + 0.25, 5.2, 0.97, "s");
    w.panel("r9depdoor", () => r9DirCv([{ b: "plane", t: "Departures · Brottfarir", s: "Check-in · Innritun", d: "" }], [""]), -109.5, L2 + 4.2, WZ1 + 0.25, 7, 1.3, "s");
    // car rental desks along the north wall
    const cr                             = [["HERTZ", "#ffd200", "#111111"], ["AVIS", "#d4002a", "#ffffff"], ["EUROPCAR", "#00953b", "#ffd200"], ["BUDGET", "#ff7a00", "#ffffff"], ["SIXT", "#ff5f00", "#111111"], ["BLUE CAR RENTAL", "#1f4fa0", "#ffffff"]];
    cr.forEach(([n, bg, fg], i) => { const x = -130 + i * 6.2; w.solid(x, 0, WZ0, x + 5.4, 1.1, WZ0 + 1.4, hex("#f2f1ee"), IN + 1); mb.box(x, 1.1, WZ0, x + 5.4, 1.16, WZ0 + 1.5, hex("#7a7d80"), IN + 19); mb.box(x - 0.05, 0.05, WZ0 + 1.4, x + 5.45, 1.05, WZ0 + 1.45, hex(bg), IN + 1); mb.box(x, 2.6, WZ0, x + 5.4, 3.6, WZ0 + 0.3, hex(bg), IN + 1); w.panel("r9cr" + i, () => r13Sign(n, "Car rental · Bílaleiga", bg, fg), x + 2.7, 3.1, WZ0 + 0.32, 5.2, 0.65, "s"); mb.box(x + 1, 1.16, WZ0 + 0.3, x + 1.5, 1.5, WZ0 + 0.35, C.black, IN); R9.s.push([x + 2.7, 0, WZ0 + 0.6, Math.PI, i]); });
    // Flybus / bus tickets and currency exchange
    w.solid(WX0, 0, 22, WX0 + 1.6, 1.15, 30, hex("#1b3f94"), IN + 1); w.panel("r9bus", () => r9Txt("Flybus · Strætó · Bus tickets", "#1b3f94", "#ffffff", 1024, 160, 70), WX0 + 0.05, 3.1, 26, 7, 1.1, "e");
    w.solid(WX0, 0, 32, WX0 + 1.6, 1.15, 37, hex("#232527"), IN + 1); w.panel("r9cur", () => r9Txt("Currency exchange · ATM", "#232527", "#f5c518", 1024, 160, 70), WX0 + 0.05, 3.1, 34.5, 5, 0.8, "e");
    for (let i = 0; i < 4; i++) seatRow(w, -122 + i * 7, 0, 22, 6, 0, hex("#2f4f7a")); for (let i = 0; i < 4; i++) seatRow(w, -122 + i * 7, 0, 28, 6, Math.PI, hex("#2f4f7a"));
    for (const [x, z] of [[-130, 18], [-100, 18], [-130, 36], [-100, 36]]) { mb.cylY(x, z, 0, 0.7, 0.45, 10, hex("#2f3236"), IN + 1); for (let k = 0; k < 6; k++) mb.cb(x + (ra() - 0.5) * 0.6, 0.95 + ra() * 0.7, z + (ra() - 0.5) * 0.6, 0.5, 0.55, 0.5, hex(k % 2 ? "#2f6b2f" : "#3e7f3a"), IN); w.col(x - 0.45, z - 0.45, x + 0.45, z + 0.45, 0, 1.4); }
    w.panel("r9adnl1", () => r8Ad("nl"), -111, 4.45, WZ0 + 0.05, 4.4, 1.9, "s");
    // escalator + stairs from arrivals (L1) up to departures check-in (L2)
    w.ramp(EH[0] + 0.5, EH[1], EH[2] - 0.5, EH[3], 0.02, L2 + 0.02, 1, hex("#5a5e63"), IN + 18, "Escalator · Departures Level 2");
    for (const x of [EH[0] + 0.3, (EH[0] + EH[2]) / 2, EH[2] - 0.3]) { mb.quad([x - 0.1, 0.9, EH[3]], [x + 0.1, 0.9, EH[3]], [x + 0.1, L2 + 1.0, EH[1]], [x - 0.1, L2 + 1.0, EH[1]], hex("#1a1a1a"), 1); w.glass.quad([x, 0, EH[3]], [x, 0, EH[1]], [x, L2 + 1.0, EH[1]], [x, 0.9, EH[3]], C.glass, 7); }
    w.col(EH[0] - 0.2, EH[1], EH[0] + 0.4, EH[3] - 0.5, 0, L2 + 1.2); w.col(EH[2] - 0.4, EH[1], EH[2] + 0.2, EH[3] - 0.5, 0, L2 + 1.2); w.col(EH[0], EH[1] - 0.3, EH[2], EH[1], 0, L1C);
    w.glassWall(EH[0], EH[1], EH[0], EH[3], L2, L2 + 1.1, C.steel, 2); w.glassWall(EH[2], EH[1], EH[2], EH[3], L2, L2 + 1.1, C.steel, 2); w.glassWall(EH[0], EH[3], EH[2], EH[3], L2, L2 + 1.1, C.steel, 2);
    r9Hang(w, "escL1", [{ b: "plane,desk", t: "Departures · Check-in", s: "Brottfarir · Innritun · Level 2", d: "up" }], (EH[0] + EH[2]) / 2, 4.3, EH[3] + 1.6, "z", 4.8, [{ b: "exit,car", t: "Exit · Car rental", s: "Útgangur · Bílaleiga", d: "+z" }]);
    r9Hang(w, "wingL1", [{ b: "exit", t: "Exit · Taxi · Flybus", s: "Útgangur · Leigubílar", d: "+z" }, { b: "car", t: "Car rental · Bílaleiga", s: "", d: "-x" }], -100, 4.35, 34, "x", 6.2, [{ b: "bag", t: "Arrivals hall · Komur", s: "Meeting point · Food", d: "+x" }, { b: "plane", t: "Departures · Level 2", s: "Escalator ↑", d: "-z" }]);
    // ---------- LEVEL 2: departures check-in hall ----------
    const DF = hex("#4b4d51");
    w.flat(WX0, WZ0, EH[0], WZ1, L2 + 0.02, DF, IN + 2, "Departures Check-in · Level 2"); w.flat(EH[2], WZ0, WX1, WZ1, L2 + 0.02, DF, IN + 2, "Departures Check-in · Level 2"); w.flat(EH[0], WZ0, EH[2], EH[1], L2 + 0.02, DF, IN + 2, "Departures Check-in · Level 2"); w.flat(EH[0], EH[3], EH[2], WZ1, L2 + 0.02, DF, IN + 2, "Departures Check-in · Level 2");
    w.areas.push({ name: "Departures Check-in · Level 2", x0: WX0, z0: WZ0, x1: WX1, z1: WZ1, y: L2 });
    // slate tile joints
    for (let x = WX0 + 1.2; x < WX1; x += 1.2) mb.box(x - 0.015, L2 + 0.025, WZ0, x + 0.015, L2 + 0.03, WZ1, hex("#2c2d30"), IN); for (let z = WZ0 + 1.2; z < WZ1; z += 1.2) mb.box(WX0, L2 + 0.025, z - 0.015, WX1, L2 + 0.03, z + 0.015, hex("#2c2d30"), IN);
    // dark open ceiling: ducts, cable trays, linear lights
    mb.quad([WX0, 12.5, WZ0], [WX1, 12.5, WZ0], [WX1, 12.5, WZ1], [WX0, 12.5, WZ1], hex("#1d1f22"), IN);
    for (const z of [12, 24, 36]) { mb.tube([WX0, 11.7, z], [WX1, 11.7, z], 0.42, 10, hex("#a9adb2"), IN + 19); }
    for (const z of [18, 30]) { mb.tube([WX0, 11.9, z], [WX1, 11.9, z], 0.18, 6, hex("#b32a1f"), IN + 1); }
    for (let x = WX0 + 4; x < WX1; x += 6) mb.box(x - 0.08, 11.2, WZ0 + 1, x + 0.08, 11.28, WZ1 - 1, hex("#fffbea"), 8);
    for (let x = WX0 + 3; x < WX1; x += 6) for (let z = WZ0 + 3; z < WZ1; z += 6) { mb.cb(x, 11.0, z, 1.6, 0.25, 1.6, hex("#c9ccd0"), IN + 19); mb.cb(x, 11.0, z, 1.2, 0.27, 1.2, hex("#7b8086"), IN + 18); }
    // timber-slat walls (north + east) and stone columns
    for (let x = WX0 + 0.2; x < WX1 - 0.2; x += 0.28) mb.box(x, L2, WZ0 + 0.02, x + 0.13, L2 + 5.6, WZ0 + 0.16, hex("#b48a5a"), IN + 1);
    mb.box(WX0, L2, WZ0, WX1, L2 + 5.6, WZ0 + 0.02, hex("#3b2a1c"), IN);
    w.panel("r9kefwall", () => r8Kef(), -100, L2 + 4.2, WZ0 + 0.2, 6, 3, "s");
    for (const [x, z] of [[-114, 11.5], [-98, 11.5], [-114, 37.5], [-98, 37.5]]) { w.solid(x - 0.5, L2, z - 0.5, x + 0.5, 12.5, z + 0.5, hex("#d9d6cf"), IN + 12); }
    // check-in islands (along z): desks on both sides, black gantry with numbers + airline screens
    const air = (num        ) => num >= 21 && num <= 24 ? "Icelandair" : num <= 4 ? "PLAY" : num <= 6 ? "easyJet" : num <= 8 ? "Wizz Air" : num <= 10 ? "Finnair" : num <= 12 ? "SAS" : num <= 14 ? "Neos" : num <= 16 ? "Delta" : "Icelandair";
    const islands                     = [[-122, 1], [-106, 13]]; const ZA = 12.4, ZB = 32.6, NP = 6, PITCH = 3.3;
    const DESKC = hex("#f1f0ed"), WOOD = hex("#4d4540"), BELT = hex("#2a2b2d"), STL = hex("#9ea3a8");
    for (const [ix, first] of islands) {
      w.solid(ix - 0.25, L2, ZA, ix + 0.25, L2 + 3.0, ZB, hex("#eeede9"), IN + 1);
      mb.box(ix - 1.1, L2 + 3.0, ZA - 0.4, ix + 1.1, L2 + 4.7, ZB + 0.4, hex("#141517"), 1);
      mb.box(ix - 1.12, L2 + 3.0, ZA - 0.4, ix + 1.12, L2 + 3.08, ZB + 0.4, hex("#fffbea"), 8);
      for (const zz of [ZA + 2, (ZA + ZB) / 2, ZB - 2]) mb.cb(ix, L2 + 8.6, zz, 0.08, 7.8, 0.08, C.steel, 19);
      for (const s of [-1, 1]) {
        const face = s > 0 ? "e" : "w"; const gx = ix + s * 1.13;
        for (let k = 0; k < NP; k++) {
          const z = ZA + 1.6 + k * PITCH; const num = first + (s > 0 ? NP : 0) + k; const al = air(num); const ice = num >= 21 && num <= 24; const open = ice || num % 3 !== 0;
          // desk
          const dA = ix + s * 1.15, dB = ix + s * 1.95; w.solid(Math.min(dA, dB), L2, z - 0.75, Math.max(dA, dB), L2 + 1.05, z + 0.75, DESKC, IN + 1);
          mb.box(Math.min(dB, dB + s * 0.06), L2 + 0.08, z - 0.72, Math.max(dB, dB + s * 0.06), L2 + 1.0, z + 0.72, WOOD, IN + 3);
          mb.box(Math.min(dA, dB) - 0.02, L2 + 1.05, z - 0.78, Math.max(dA, dB) + 0.02, L2 + 1.1, z + 0.78, hex("#8a8d90"), IN + 19);
          mb.box(Math.min(dB - s * 0.12, dB), L2 + 1.1, z - 0.75, Math.max(dB - s * 0.12, dB), L2 + 1.32, z + 0.75, DESKC, IN + 1);
          mb.box(Math.min(ix + s * 1.3, ix + s * 1.36), L2 + 1.1, z - 0.3, Math.max(ix + s * 1.3, ix + s * 1.36), L2 + 1.5, z + 0.25, C.black, IN);
          mb.box(Math.min(ix + s * 1.36, ix + s * 1.38), L2 + 1.14, z - 0.27, Math.max(ix + s * 1.36, ix + s * 1.38), L2 + 1.46, z + 0.22, hex(open ? "#6fb7ff" : "#1a2340"), 8);
          // r10 desk detail: passenger display on a stalk, bag-tag printer, keyboard, glass divider, stand-here marker
          { const xa = (o        ) => ix + s * o; const bx = (o0        , y0        , z0        , o1        , y1        , z1        , col    , m        ) => mb.box(Math.min(xa(o0), xa(o1)), y0, z0, Math.max(xa(o0), xa(o1)), y1, z1, col, m);
            mb.cb(xa(1.86), L2 + 1.45, z + 0.45, 0.04, 0.34, 0.04, STL, IN + 19); bx(1.82, L2 + 1.52, z + 0.2, 1.9, L2 + 1.84, z + 0.7, C.black, IN); bx(1.9, L2 + 1.55, z + 0.23, 1.915, L2 + 1.81, z + 0.67, hex(open ? (ice ? "#2b5cc8" : "#3d7be0") : "#1a2340"), 8);
            bx(1.42, L2 + 1.1, z - 0.64, 1.68, L2 + 1.3, z - 0.38, hex("#2a2c30"), IN + 1); bx(1.43, L2 + 1.3, z - 0.6, 1.5, L2 + 1.31, z - 0.42, hex("#f4f4f4"), IN + 1);
            bx(1.38, L2 + 1.1, z - 0.22, 1.58, L2 + 1.125, z + 0.2, hex("#1b1b1b"), IN);
            w.glass.box(Math.min(xa(1.1), xa(2.3)), L2 + 0.6, z + 2.04, Math.max(xa(1.1), xa(2.3)), L2 + 1.8, z + 2.1, C.glass, IN + 7); bx(1.1, L2 + 1.8, z + 2.02, 2.3, L2 + 1.84, z + 2.12, STL, IN + 19); w.col(Math.min(xa(1.1), xa(2.3)), z + 2.0, Math.max(xa(1.1), xa(2.3)), z + 2.14, L2, L2 + 1.8);
            mb.cylY(xa(3.0), z, L2 + 0.006, L2 + 0.014, 0.26, 16, hex("#e9e9e9"), IN + 1); mb.cylY(xa(3.0), z, L2 + 0.014, L2 + 0.02, 0.2, 16, hex("#2a2c30"), IN + 1); }
          // bag belt + scale between desks
          const bA = ix + s * 0.95, bB = ix + s * 2.25; const z0 = z + 0.8, z1 = z + 1.85;
          w.solid(Math.min(bA, bB), L2, z0, Math.max(bA, bB), L2 + 0.42, z1, STL, IN + 19); mb.box(Math.min(bA, bB) + 0.05, L2 + 0.42, z0 + 0.08, Math.max(bA, bB) - 0.05, L2 + 0.45, z1 - 0.08, BELT, IN + 18);
          for (const zz of [z0, z1 - 0.06]) mb.box(Math.min(bA, bB), L2 + 0.42, zz, Math.max(bA, bB), L2 + 0.62, zz + 0.06, STL, IN + 19);
          mb.box(Math.min(bB, bB + s * 0.3), L2, z1 - 0.3, Math.max(bB, bB + s * 0.3), L2 + 1.25, z1, hex("#3a3633"), IN + 3); mb.box(Math.min(bB, bB + s * 0.31), L2 + 1.0, z1 - 0.26, Math.max(bB, bB + s * 0.31), L2 + 1.2, z1 - 0.04, hex("#ff3b2f"), 8);
          if (ra() < 0.6) mb.box(Math.min(bA, bB) + 0.2, L2 + 0.45, z0 + 0.2, Math.min(bA, bB) + 0.75, L2 + 0.75, z0 + 0.85, hex(["#1b1b1b", "#c8102e", "#1f4f9a", "#d8c27a", "#4a4a4a"][Math.floor(ra() * 5)]), IN + 1);
          // partition screen + gantry airline screen + number pairs
          w.panel("r9wel", () => r9Welcome(), ix + s * 0.26, L2 + 2.2, z, 1.3, 0.73, face);
          w.addTex("ci_" + num, () => cnv(512, 256)[0], false, (c                          ) => r9Checkin(c, num, al, open));
          w.panel("ci_" + num, () => cnv(512, 256)[0], gx, L2 + 3.85, z + 0.4, 2.5, 1.25, face);
          if (k % 2 === 0) { const n2 = num + 1; w.panel("r9pair" + num, () => r9Pair(num, n2), gx, L2 + 3.85, z - 1.3 + (k === 0 ? 0 : 0), 0.95, 0.95, face); }
          if (open) R9.s.push([ix + s * 0.7, L2, z, s > 0 ? -Math.PI / 2 : Math.PI / 2, ice ? 0 : 1]);
          // passenger at the desk
          if (open && ra() < 0.85) { R9.q.push([ix + s * 2.55, L2, z - 0.1, s > 0 ? Math.PI / 2 : -Math.PI / 2, 1]); if (ra() < 0.5) R9.q.push([ix + s * 2.9, L2, z + 0.45, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0]); }
          if (ice) w.addInter(ix + s * 2.6, L2, z, 2.2, "checkin", "desk" + num, () => "Check in at desk " + num + " (Icelandair)", () => { });
        }
        // queue lanes (belt barriers) in front of the island side
        const q0 = ix + s * 3.6; const NL = 4; const LW = 1.15;
        for (let j = 0; j <= NL; j++) { const x = q0 + s * j * LW; const zA = j % 2 === 0 ? ZA + 1.0 : ZA + 3.0, zB = j % 2 === 0 ? ZB - 3.0 : ZB - 1.0; const pts             = []; for (let zz = zA; zz <= zB + 0.01; zz += (zB - zA) / 6) pts.push([x, zz]); stanchions(w, pts, L2); }
        for (let j = 0; j < NL; j++) { const x = q0 + s * (j + 0.5) * LW; const dense = (ix === -106 && s > 0) ? 0.82 : 0.55; for (let zz = ZA + 1.6; zz < ZB - 1.2; zz += 0.85 + ra() * 0.4) { if (ra() > dense) continue; const ry = j % 2 === 0 ? 0 : Math.PI; if (ra() < 0.28) { r8Trolley(w, x, zz + (ry === 0 ? -0.9 : 0.9), ry, 1 + Math.floor(ra() * 3), L2); R9.t.push([x, L2, zz, ry]); zz += 1.2; } else R9.q.push([x + (ra() - 0.5) * 0.2, L2, zz, ry + (ra() - 0.5) * 0.5, ra() < 0.75 ? 1 : 0]); } }
      }
      // island-end signs
      r9Hang(w, "isl" + first, [{ b: "desk", t: "Check-in " + first + "–" + (first + 11), s: first === 13 ? "Icelandair 21–24 · Neos · Delta" : "PLAY · easyJet · Wizz · Finnair · SAS", d: "" }], ix, L2 + 3.85, ZB + 0.45, "z", 4.6, null);
    }
    // self-service kiosks near the entrance (orange/white like KEF)
    for (let i = 0; i < 7; i++) { const x = -131 + i * 1.6; const z = 36.2; w.solid(x - 0.32, L2, z - 0.25, x + 0.32, L2 + 1.25, z + 0.25, hex("#f4f4f2"), IN + 1); mb.box(x - 0.3, L2 + 1.25, z - 0.28, x + 0.3, L2 + 1.65, z + 0.05, hex("#e9e9e6"), IN + 1); mb.box(x - 0.24, L2 + 1.3, z - 0.29, x + 0.24, L2 + 1.6, z - 0.27, hex("#6fb7ff"), 8); mb.box(x - 0.33, L2 + 0.2, z - 0.26, x + 0.33, L2 + 0.3, z + 0.26, hex("#f05a22"), IN + 1); if (ra() < 0.6) R9.q.push([x, L2, z - 0.75, 0, ra() < 0.5 ? 1 : 0]); }
    r9Hang(w, "selfci", [{ b: "desk", t: "Self service check-in", s: "Sjálfsinnritun", d: "" }], -126.2, L2 + 3.6, 36.2, "z", 5.4, null, 12.5);
    // self-service bag drop along west wall
    for (let i = 0; i < 5; i++) { const z = 15 + i * 3.4; w.solid(WX0, L2, z - 0.9, WX0 + 1.2, L2 + 1.3, z + 0.9, hex("#e9eaec"), IN + 1); mb.box(WX0 + 1.2, L2, z - 0.8, WX0 + 2.6, L2 + 0.4, z + 0.8, STL, IN + 19); mb.box(WX0 + 1.25, L2 + 0.4, z - 0.72, WX0 + 2.55, L2 + 0.43, z + 0.72, BELT, IN + 18); mb.box(WX0 + 1.21, L2 + 1.35, z - 0.35, WX0 + 1.23, L2 + 1.75, z + 0.35, hex("#6fb7ff"), 8); w.col(WX0 + 1.2, z - 0.8, WX0 + 2.6, z + 0.8, L2, L2 + 0.4); if (ra() < 0.7) R9.q.push([WX0 + 3.2, L2, z, -Math.PI / 2, 1]); }
    r9Hang(w, "bagdrop", [{ b: "bag", t: "Self service bag drop", s: "Sjálfsafgreiðsla farangurs", d: "-x" }], WX0 + 4.5, L2 + 3.7, 22, "x", 5.6, null, 12.5);
    // departure boards in the check-in hall
    boardUnit(w, "boardW", -118, L2 + 3.9, 37.6, "n"); boardUnit(w, "boardW", -114.4, L2 + 3.9, 37.6, "n"); boardUnit(w, "boardT", -95, L2 + 3.6, 37.6, "n");
    // routes: security + gates (east), arrivals (down)
    r9Hang(w, "toSec", [{ b: "sec", t: "Security · Öryggisleit", s: "Gates · Hlið  A  C  D", d: "+x" }], -88, L2 + 3.8, 35, "x", 6.4, [{ b: "desk", t: "Check-in 1–24 · Innritun", s: "Self service · Bag drop", d: "-x" }], 12.5);
    r9Hang(w, "escTop", [{ b: "exit,bag", t: "Arrivals · Komur", s: "Level 1 · Taxi · Car rental · Flybus", d: "down" }], (EH[0] + EH[2]) / 2, L2 + 3.6, EH[1] - 1.8, "z", 6.4, null, 12.5);
    r9Hang(w, "checkinMain", [{ b: "plane,desk", t: "Check-in · Innritun", s: "Departures · Brottfarir", d: "" }], -109.5, L2 + 4.1, 38.4, "z", 6.4, [{ b: "sec", t: "Security & gates", s: "Öryggisleit · Hlið", d: "+x" }], 12.5);
    // roof + exterior of the west hall
    mb.box(WX0 - 0.6, 12.5, WZ0 - 0.6, WX1, 13.4, WZ1 + 0.8, hex("#c9c7c1"), 12); mb.box(WX0 - 0.7, 12.9, WZ1 + 0.7, WX1, 13.4, WZ1 + 0.9, C.red, 16);
    // departures drop-off deck (Level 2) + stairs from the curb
    w.flat(WX0, WZ1, WX1, 46, L2 + 0.02, hex("#8f8d88"), 2, "Departures drop-off · Level 2"); w.areas.push({ name: "Departures drop-off · Level 2", x0: WX0, z0: WZ1, x1: WX1, z1: 46, y: L2 });
    mb.box(WX0, L2 - 0.7, WZ1, WX1, L2, 46, hex("#7d7b76"), 12, "t");
    for (let x = WX0 + 3; x < WX1; x += 9) { mb.cylY(x, 45.4, 0, L2 - 0.7, 0.35, 10, hex("#b9b7b1"), 12); w.col(x - 0.35, 45.05, x + 0.35, 45.75, 0, L2 - 0.7); }
    w.glassWall(WX0, 46, WX1, 46, L2, L2 + 1.15, C.steel, 2); w.glassWall(WX0, WZ1, WX0, 46, L2, L2 + 1.15, C.steel, 2);
    mb.box(WX0, 10.6, WZ1, WX1, 10.9, 47, hex("#d8d6d1"), 1); for (let x = WX0 + 3; x < WX1; x += 9) mb.cb(x, 8.6, 45.7, 0.16, 4.2, 0.16, C.steel, 19);
    const SX0 = X0, SX1 = X0 + 16; // stairs rising westward onto the deck
    w.ramp(SX0, 40.5, SX1, 45.8, 0.06, L2 + 0.02, 4, hex("#77756f"), 12, "Stairs · Departures Level 2");
    for (let i = 0; i < 32; i++) { const x1 = SX1 - i * 0.5; const yy = 0.06 + (L2 - 0.04) * (i + 1) / 32; mb.box(x1 - 0.5, 0, 40.5, x1, yy, 45.8, hex(i % 2 ? "#8a8882" : "#93918b"), 12); mb.box(x1 - 0.06, yy - 0.02, 40.5, x1, yy + 0.01, 45.8, hex("#e6c229"), 0); }
    for (const z of [40.45, 45.85]) { mb.quad([SX1, 1.0, z], [SX0, L2 + 1.0, z], [SX0, L2 + 1.06, z], [SX1, 1.06, z], C.steel, 19); w.glass.quad([SX1, 0.06, z], [SX0, L2, z], [SX0, L2 + 1.0, z], [SX1, 1.0, z], C.glass, 7); }
    r9Hang(w, "stairs", [{ b: "plane,desk", t: "Departures · Brottfarir", s: "Check-in · Level 2  (stairs)", d: "-x" }], SX1 + 2.6, 4.2, 43.1, "x", 5.8, [{ b: "exit,car", t: "Arrivals · Taxi · Flybus", s: "Komur · Level 1", d: "+x" }]);
  }
  // ---------- openings into the main terminal ----------
  // (west wall at L2 opens from the check-in hall into security; L1 opens into the arrivals hall)
  w.solid(X0 - 0.4, L1C, T0, X0, 12, 30, C.conc, 12); w.solid(X0 - 0.4, L1C, 39, X0, 12, T1, C.conc, 12); mb.box(X0 - 0.4, L2 + 4.6, 30, X0, 12, 39, C.conc, 12);
  w.solid(X0 - 0.4, 0, 9, X0, L1C, 14, C.conc, IN + 12); w.solid(X0 - 0.4, 0, 34, X0, L1C, T1, C.conc, IN + 12);
  // ---------- old west hall at Level 1 is now part of arrivals ----------
  { const rb = rnd(1201);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) seatRow(w, -70 + i * 7, 0, -34 + j * 4, 6, j ? Math.PI : 0, hex("#2f4f7a"));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) seatRow(w, -66 + i * 9, 0, 10 + j * 3.6, 6, j ? Math.PI : 0, hex("#5a6f8a"));
    kiosk(-60, -12, 7, 3, "Kaffitár", "#3b2a1c", "#f2e6cf", "s"); kiosk(-44, -12, 6, 3, "10-11", "#e2001a", "#ffffff", "s");
    kiosk(-72, 24, 6, 2.4, "Tax refund", "#1d2a3a", "#ffffff", "n"); kiosk(-62, 24, 6, 2.4, "Lost & Found", "#141619", "#ffffff", "n");
    for (const [x, z] of [[-76, -44], [-40, -44], [-76, 36], [-40, 36], [-20, -20]]) { mb.cylY(x, z, 0, 0.7, 0.45, 10, hex("#2f3236"), IN + 1); for (let k = 0; k < 6; k++) mb.cb(x + (rb() - 0.5) * 0.6, 0.95 + rb() * 0.7, z + (rb() - 0.5) * 0.6, 0.5, 0.55, 0.5, hex(k % 2 ? "#2f6b2f" : "#3e7f3a"), IN); w.col(x - 0.45, z - 0.45, x + 0.45, z + 0.45, 0, 1.4); }
    mb.cb(-40, 3.0, 2, 4.3, 2.5, 0.2, hex("#111"), 1); w.panel("r8arr", () => r8ArrBoard(), -40, 3.0, 2.12, 4.0, 2.25, "s"); w.panel("r8arr", () => r8ArrBoard(), -40, 3.0, 1.88, 4.0, 2.25, "n");
    w.panel("r9adnl2", () => r8Ad("nl"), -52, 2.8, T0 + 0.45, 8, 3.4, "s"); mb.box(-56.2, 1.0, T0 + 0.2, -47.8, 4.6, T0 + 0.4, hex("#111"), 1);
    r9Hang(w, "westL1a", [{ b: "plane,desk", t: "Departures · Check-in", s: "Level 2 · escalator in west hall", d: "-x" }, { b: "car", t: "Car rental · Flybus", s: "Bílaleiga · Rútur", d: "-x" }], -66, 4.35, 22, "x", 6.2, [{ b: "exit", t: "Exit · Taxi", s: "Útgangur · Leigubílar", d: "+z" }, { b: "bag", t: "Arrivals hall · Meeting point", s: "Komur · Fundarstaður", d: "+x" }]);
    r9Hang(w, "centL1", [{ b: "plane", t: "Departures · Security", s: "Level 2 · escalator ↑", d: "+z" }], -25, 4.35, 2.6, "z", 6, [{ b: "exit,car", t: "Exit · Car rental", s: "Útgangur · Bílaleiga", d: "-z" }]);
  }
  // ---------- arrivals hall (L1) directional signs ----------
  r9Hang(w, "arrMain", [{ b: "bag", t: "Baggage reclaim 3–4", s: "Töskuafhending", d: "-z" }], 48, 4.4, 9.5, "z", 6.2, [{ b: "exit", t: "Exit · Taxi · Flybus", s: "Útgangur", d: "+z" }, { b: "car", t: "Car rental · Departures ↑", s: "Bílaleiga · Brottfarir", d: "-x" }]);
  r9Hang(w, "reclaimS", [{ b: "bag", t: "Belts 3 · 4", s: "Töskuafhending · Baggage reclaim", d: "" }], 48, 4.5, -19, "z", 6.2, [{ b: "exit", t: "Customs · Exit to Iceland", s: "Tollur · Útgangur", d: "+z" }]);
  // ---------- Level 2 directional signs to the gates ----------
  r9Hang(w, "lounge1", [{ b: "A", t: "Gates A1–A6", s: "Hlið A1–A6 · 3 min", d: "+x" }, { b: "A,C,D", t: "Gates A11–16 · C · D", s: "Hlið · 5–15 min", d: "-z" }], -26, L2 + 4.1, -19, "x", 6.4, [{ b: "sec", t: "Exit · Arrivals", s: "Útgangur · Komur (Level 1)", d: "+z" }, { b: "wc", t: "Toilets · Snyrtingar", s: "", d: "-z" }], 12);
  r9Hang(w, "lounge2", [{ b: "A", t: "Gates A1–A6", s: "Hlið A1–A6", d: "+x" }], 44, L2 + 4.4, -38, "x", 5.4, [{ b: "A,C,D", t: "A11–16 · C · D gates", s: "Duty free · Security", d: "-x" }], 12);
  r9Hang(w, "toAwing", [{ b: "A", t: "A1  A2  A3  A4  A6", s: "Hlið · Gates", d: "+x" }], 72, L2 + 4.4, -38, "x", 5.4, [{ b: "plane", t: "All gates · Öll hlið", s: "Shops · Food", d: "-x" }], 12);
  r9Hang(w, "toPier", [{ b: "A,C,D", t: "Gates A11–A16 · C · D", s: "Hlið · Passport control (D)", d: "-z" }], -40.5, L2 + 4.2, -40, "z", 6.4, [{ b: "plane", t: "Gates A1–A6 · Food hall", s: "Hlið · Mathöll", d: "+z" }], 12);
  // A gate east wing: individual gate signs + detail
  for (const [g, x] of [["A1", 100], ["A2", 140], ["A3", 180], ["A4", 220]]                      ) {
    r9Hang(w, "gA" + g, [{ b: "A", t: "Gate " + g, s: "Hlið " + g, d: "" }], x + 6.5, L2 + 4.3, -31, "z", 3.6, null, 12);
    for (let k = 0; k < 3; k++) seatRow(w, x + 1 + k * 4.5, L2 + 0.02, -28.2, 6, Math.PI, hex("#c7b79a"));
  }
  for (let x = 84; x < 248; x += 0.3) mb.box(x, L2, -25.35, x + 0.14, L2 + 1.0, -25.22, hex("#b48a5a"), IN + 1);
  for (const x of [90, 130, 170, 210]) { mb.cylY(x, -27, L2, L2 + 0.7, 0.45, 10, hex("#2f3236"), IN + 1); mb.cb(x, L2 + 1.1, -27, 0.8, 0.8, 0.8, hex("#3e7f3a"), IN); w.col(x - 0.45, -27.45, x + 0.45, -26.55, L2, L2 + 1.4); }

  // ---------- Level 1 fill: arrivals crowd, trolleys, info, lifts ----------
  { const rq = rnd(3131);
    const spots                                             = [[-75, -45, -5, 35, 60], [-2, -45, 20, 35, 26], [-130, 14, -82, 38, 26]];
    for (const [x0, z0, x1, z1, n] of spots) for (let i = 0; i < n; i++) { const x = x0 + rq() * (x1 - x0), z = z0 + rq() * (z1 - z0); if (x > -31 && x < -19 && z > 2 && z < 27) continue; if (x > -92 && x < -82 && z > 12 && z < 33) continue; if (x > -117 && x < -106 && z > 21 && z < 31) continue; const ry = rq() * 6.28; if (rq() < 0.35) { const fx = -Math.sin(ry), fz = -Math.cos(ry); r8Trolley(w, x + fx * 0.9, z + fz * 0.9, ry, 1 + Math.floor(rq() * 3)); R8.trol.push([x, z, ry]); } else { R9.q.push([x, 0, z, ry, rq() < 0.6 ? 1 : 0]); if (rq() < 0.4) R9.q.push([x + 0.6, 0, z + 0.3, ry + 0.4, 0]); } }
    for (let i = 0; i < 10; i++) r8Trolley(w, -126 + i * 0.32, 38.6, Math.PI / 2, 0);
    for (let i = 0; i < 10; i++) r8Trolley(w, -40 + i * 0.32, 38.6, Math.PI / 2, 0);
    kiosk(-104, 37, 4, 2, "Information", "#13204a", "#ffffff", "n"); R9.s.push([-104, 0, 37.6, Math.PI, 1]);
    kiosk(-120, 31.5, 5, 2.2, "Joe & the Juice", "#1a1a1a", "#ff8fb1", "s");
    for (let i = 0; i < 6; i++) R9.q.push([-130 + i * 6.2 + 2.7, 0, 12.6, Math.PI, 1]);
  }

  // ---------- r10: fill the bare East Wing (A1–A6) and the Level 1 west arrivals floor ----------
  { const mb = w.mb; const rq = rnd(9191);
    const plantPot = (x        , z        , y        ) => { w.solid(x - 0.35, y, z - 0.35, x + 0.35, y + 0.55, z + 0.35, hex("#3a3633"), IN + 1); for (let i = 0; i < 9; i++) { const a = i * 0.7, r = 0.12 + rq() * 0.2; mb.cb(x + Math.cos(a) * r, y + 0.75 + rq() * 0.6, z + Math.sin(a) * r, 0.26, 0.5 + rq() * 0.4, 0.26, hex(["#3e6b4a", "#4f7d3a", "#2f5a36"][i % 3]), IN + 1); } };
    const lounge = (x        , z        , y        , n        ) => { seatRow(w, x, y, z, n, 0, hex("#2b3a55")); seatRow(w, x, y, z + 0.82, n, Math.PI, hex("#2b3a55")); mb.box(x - n * 0.3, y + 0.05, z + 0.36, x + n * 0.3, y + 0.62, z + 0.46, hex("#b8875a"), IN + 3); for (const e of [-1, 1]) { mb.cb(x + e * (n * 0.3 + 0.25), y + 0.35, z + 0.41, 0.4, 0.7, 0.4, hex("#e8e6e2"), IN + 1); mb.cb(x + e * (n * 0.3 + 0.25), y + 0.71, z + 0.41, 0.3, 0.02, 0.2, hex("#1b1b1b"), IN); } };
    // East wing: seating lounges in the bare west end and between gates, all facing the apron windows
    for (const [x, z] of [[86.5, -44.6], [93.5, -44.6], [86.5, -40.4], [93.5, -40.4], [86.5, -36.2], [93.5, -36.2]]) lounge(x, z, L2, 6);
    for (const k of [0, 1, 2]) { const gx = 106.5 + k * 40; for (const [dx, z] of [[14, -44.6], [22, -44.6], [14, -40.4], [22, -40.4]]) lounge(gx + dx, z, L2, 6); plantPot(gx + 18, -45.5, L2); plantPot(gx + 26.5, -36, L2); }
    for (const [x, z] of [[83, -47], [97, -47], [83, -33], [97, -33]]) plantPot(x, z, L2);
    // gate screens hanging over every A gate desk + a tall gate-number pylon
    const GL             = [["A1", "FI204", "Copenhagen", "05:55", "Boarding"], ["A2", "FI450", "London Heathrow", "06:35", "Gate open"], ["A3", "FI306", "Stockholm Arlanda", "06:10", "Boarding"], ["A4", "FI532", "Munich", "06:40", "Go to gate"]];
    for (const [id, fl, dest, tm, st] of GL) { const g = w.gates.find(q => q.id === id); if (!g) continue; const gx = g.x, y = L2;
      for (const ox of [-0.9, 0.9]) mb.cb(gx + ox, y + 3.9, -42.4, 0.04, 1.4, 0.04, C.steel, 19);
      mb.box(gx - 1.35, y + 2.6, -42.48, gx + 1.35, y + 3.3, -42.32, hex("#0c0d10"), 1);
      w.panel("r10gs" + id, () => r10GateScr(id, fl, dest, tm, st), gx, y + 2.95, -42.31, 2.6, 0.65, "s"); w.panel("r10gs" + id, () => r10GateScr(id, fl, dest, tm, st), gx, y + 2.95, -42.49, 2.6, 0.65, "n");
      w.solid(gx + 2.3, y, -44.6, gx + 3.2, y + 2.7, -44.2, hex("#141517"), 1); w.panel("r10gt" + id, () => r10GateTower(id), gx + 2.75, y + 1.75, -44.19, 0.82, 1.64, "s"); }
    w.panel("r10ad1", () => r10Ad(), 81.0, L2 + 2.2, -38, 7.5, 2.6, "e");
    // Level 1 west arrivals floor: seating islands, plants, arrivals screens, big welcome lightbox
    for (const [x, z] of [[-26, 33.8], [-14, 33.8], [-26, 29.0], [-14, 29.0]]) lounge(x, z, 0, 6);
    for (const [x, z] of [[-20, 31.6], [-33, 34], [-7, 34], [-20, 37.5]]) plantPot(x, z, 0);
    boardUnit(w, "boardT", -4.5, 1.55, 31.5, "w"); boardUnit(w, "boardT", -36, 1.55, 31.5, "e");
    mb.box(-30.2, 0.6, 25.3, -19.8, 4.4, 25.42, hex("#0c0d10"), 1); w.panel("r10ad2", () => r10Ad(), -25, 2.5, 25.43, 10.0, 3.6, "s");
    for (let i = 0; i < 14; i++) R9.q.push([-30 + rq() * 26, 0, 27 + rq() * 11, rq() * 6.28, rq() < 0.6 ? 1 : 0]);
  }

  // ---------- r11: arrivals hall, baggage reclaim, car rental, escalator, departure lounge ----------
  { const mb = w.mb; const rk = rnd(4242);
    const pot = (x        , z        , y        ) => { w.solid(x - 0.38, y, z - 0.38, x + 0.38, y + 0.55, z + 0.38, hex("#2f3236"), IN + 1); for (let i = 0; i < 10; i++) { const a = i * 0.63, r = 0.1 + rk() * 0.22; mb.cb(x + Math.cos(a) * r, y + 0.8 + rk() * 0.7, z + Math.sin(a) * r, 0.28, 0.55 + rk() * 0.4, 0.28, hex(["#3e6b4a", "#4f7d3a", "#2f5a36"][i % 3]), IN + 1); } };
    const slat = (x        , z        , y0        , y1        , r        ) => { for (let i = 0; i < 32; i++) { const a = i / 32 * 6.283, b = (i + 0.85) / 32 * 6.283; mb.quad([x + Math.cos(a) * r, y0, z + Math.sin(a) * r], [x + Math.cos(b) * r, y0, z + Math.sin(b) * r], [x + Math.cos(b) * r, y1, z + Math.sin(b) * r], [x + Math.cos(a) * r, y1, z + Math.sin(a) * r], hex(i % 2 ? "#c09366" : "#a87b50"), IN + 1); } mb.cylY(x, z, y0, y1, r - 0.06, 16, hex("#3a2a1c"), IN); };
    const greet = (x        , z        , ry        ) => { R9.q.push([x, 0, z, ry, 1]); if (rk() < 0.5) mb.box(x - 0.24, 1.12, z - 0.42, x + 0.24, 1.42, z - 0.4, hex("#ffffff"), IN + 1); };
    // --- Baggage reclaim (x 22..80, z -50..-12): dark open ceiling with light lines + ducts, timber pillar casings, big ad screens, waiting passengers, trolleys
    mb.quad([22, L1C - 0.25, -50], [80, L1C - 0.25, -50], [80, L1C - 0.25, -12], [22, L1C - 0.25, -12], hex("#1b1d20"), IN);
    for (let x = 24; x < 80; x += 2.6) mb.box(x - 0.05, L1C - 0.4, -49.5, x + 0.05, L1C - 0.33, -12.5, hex("#fff6e0"), 8);
    for (const z of [-44, -32, -20]) { mb.tube([22, L1C - 0.9, z], [80, L1C - 0.9, z], 0.35, 10, hex("#5a5e63"), IN + 19); mb.box(22, L1C - 0.6, z + 1.8, 80, L1C - 0.25, z + 2.2, hex("#2a2c30"), IN); }
    for (const [x, z] of [[28, -44], [28, -32], [28, -20], [48, -44], [48, -32], [70, -44], [70, -32], [70, -20]]) slat(x, z, 0, L1C - 0.25, 1.08);
    w.panel("r11n1", () => r9Txt("1", "#3a2a1c", "#ffffff", 128, 128, 104), 29.17, 3.6, -32, 0.85, 0.85, "e"); w.panel("r11n2", () => r9Txt("2", "#3a2a1c", "#ffffff", 128, 128, 104), 68.83, 3.6, -32, 0.85, 0.85, "w");
    for (const [x, k] of [[36, "a"], [60, "b"]]                      ) { mb.box(x - 4.7, 1.15, -49.9, x + 4.7, 4.45, -49.7, hex("#0c0d10"), 1); w.panel("r11ad" + k, () => k === "a" ? r10Ad() : r11Ad(), x, 2.8, -49.68, 9.2, 3.1, "s"); }
    for (const bx of [36, 60]) { for (const s of [-1, 1]) for (let z = -42.5; z < -23; z += 1.25) { if (rk() < 0.55) R9.q.push([bx + s * (2.55 + rk() * 0.5), 0, z + rk() * 0.4, s > 0 ? Math.PI / 2 : -Math.PI / 2, rk() < 0.7 ? 1 : 0]); } for (const z of [-40, -33, -26]) { r8Trolley(w, bx - 4.6, z, 0, Math.floor(rk() * 3), 0); r8Trolley(w, bx + 4.6, z + 2, Math.PI, Math.floor(rk() * 3), 0); } }
    for (let i = 0; i < 12; i++) r8Trolley(w, 23 + i * 0.32, -13.3, Math.PI / 2, 0);
    for (const x of [46, 52]) pot(x, -47.5, 0);
    // --- Central arrivals hall (x -2..22): beige seat rows like the photos, café, plants, info desk
    for (const [x, z, ry] of [[4, 13, 0], [4, 13.82, Math.PI], [16, 13, 0], [16, 13.82, Math.PI], [4, 19, 0], [4, 19.82, Math.PI], [16, 19, 0], [16, 19.82, Math.PI]]              ) seatRow(w, x, 0, z, 7, ry);
    for (const [x, z] of [[10, 16.4], [-0.5, 24], [20.5, 24], [10, 22.5]]) pot(x, z, 0);
    kiosk(4, 1, 6, 2.6, "KAFFI · CAFÉ", "#3b2a20", "#f2e6cf", "s"); R9.s.push([4, 0, 0.6, 0, 1]);
    for (const [tx, tz] of [[0, 6], [3, 7], [6, 6], [9, 7], [15, 4], [18, 6]]) { mb.cylY(tx, tz, 0, 0.74, 0.05, 8, C.steel, IN + 19); mb.cylY(tx, tz, 0.72, 0.76, 0.42, 14, hex("#e9e6e0"), IN + 1); for (const s of [-1, 1]) { mb.cb(tx + s * 0.62, 0.45, tz, 0.42, 0.06, 0.42, hex("#2a2c30"), IN + 1); mb.cb(tx + s * 0.82, 0.72, tz, 0.05, 0.55, 0.42, hex("#2a2c30"), IN + 1); } w.col(tx - 0.45, tz - 0.45, tx + 0.45, tz + 0.45, 0, 0.8); if (rk() < 0.6) R9.q.push([tx + 0.62, 0, tz, -Math.PI / 2, 1]); }
    for (let i = 0; i < 10; i++) R9.q.push([-1 + rk() * 22, 0, 24 + rk() * 12, rk() * 6.28, rk() < 0.7 ? 1 : 0]);
    // --- Meeting point: greeters with name boards + balloons behind the barrier
    for (let x = 32.5; x < 52; x += 0.9) { if (rk() < 0.7) greet(x + rk() * 0.3, 21.2 + rk() * 0.4, Math.PI); if (rk() < 0.45) greet(x + rk() * 0.3, 22.4 + rk() * 0.6, Math.PI); }
    for (const [bx, bz] of [[36, 21.6], [45, 22], [50, 21.4]]) for (let k = 0; k < 3; k++) { const by = 2.3 + k * 0.25; mb.withT(mT(bx + k * 0.25 - 0.25, by, bz), () => mb.lathe([[-0.22, 0.0], [-0.15, 0.17], [0.0, 0.22], [0.15, 0.17], [0.22, 0.0]], 10, () => hex(["#ff8a1f", "#2fb5ff", "#ff4f9a"][k]), IN + 1, 0, 1)); mb.tube([bx + k * 0.25 - 0.25, by - 0.22, bz], [bx, 1.2, bz], 0.006, 4, hex("#dddddd"), IN); }
    // --- Car rental desks: monitors, terminals, brand back panels, queue posts, customers
    for (let i = 0; i < 6; i++) { const x = -130 + i * 6.2; const n = ["HERTZ", "AVIS", "EUROPCAR", "BUDGET", "SIXT", "BLUE CAR RENTAL"][i]; const bg = ["#ffd200", "#d4002a", "#00953b", "#ff7a00", "#ff5f00", "#1f4fa0"][i];
      mb.box(x, 1.2, 9.0, x + 5.4, 2.55, 9.06, hex("#e9e7e3"), IN + 1); w.panel("r11cr" + i, () => r11CarAd(n, bg), x + 2.7, 1.88, 9.07, 5.2, 1.3, "s");
      for (const xx of [x + 1.4, x + 4.0]) { mb.box(xx - 0.3, 1.16, 9.55, xx + 0.3, 1.6, 9.6, C.black, IN); mb.box(xx - 0.27, 1.19, 9.6, xx + 0.27, 1.57, 9.61, hex("#4a86d8"), 8); mb.box(xx - 0.1, 1.16, 10.1, xx + 0.1, 1.24, 10.25, hex("#1b1b1b"), IN); }
      mb.box(x + 2.5, 1.16, 9.4, x + 2.9, 1.45, 9.7, hex("#ffffff"), IN + 1); stanchions(w, [[x + 0.7, 12.0], [x + 0.7, 14.6]], 0); stanchions(w, [[x + 4.7, 12.0], [x + 4.7, 14.6]], 0);
      R9.q.push([x + 1.4, 0, 11.0, Math.PI, 1]); if (i % 2 === 0) R9.q.push([x + 4.0, 0, 11.0, Math.PI, 1]); for (let k = 0; k < 3; k++) if (rk() < 0.6) R9.q.push([x + 2.7, 0, 12.4 + k * 0.9, Math.PI, rk() < 0.7 ? 1 : 0]); }
    for (let i = 0; i < 3; i++) { const z = 23 + i * 1.6; w.solid(-133.6, 0, z - 0.3, -133.0, 1.5, z + 0.3, hex("#1b3f94"), IN + 1); mb.box(-133.0, 1.0, z - 0.22, -132.98, 1.42, z + 0.22, hex("#6fb7ff"), 8); }
    // --- Escalator detail: grooved steps, comb plates, yellow edge lines
    for (let t = 0; t <= 1.0001; t += 1 / 44) { const z = 30 - 16 * t, y = 0.035 + L2 * t; mb.box(-89.5, y, z - 0.03, -84.5, y + 0.02, z + 0.03, hex("#2a2c30"), IN + 19); }
    for (const x of [-89.45, -84.55]) mb.quad([x - 0.05, 0.04, 30], [x + 0.05, 0.04, 30], [x + 0.05, L2 + 0.04, 14], [x - 0.05, L2 + 0.04, 14], hex("#f5c518"), IN + 1);
    mb.box(-89.5, 0.02, 30, -84.5, 0.05, 31.2, C.steel, IN + 19); mb.box(-89.5, L2 + 0.02, 12.8, -84.5, L2 + 0.05, 14, C.steel, IN + 19);
    // --- Departure lounge (Level 2): café island, beige seat rows, plants, boards, signs
    const y = L2; w.solid(27, y, -13.2, 33, y + 1.05, -10.8, hex("#7b5a3c"), IN + 3); mb.box(26.9, y + 1.05, -13.3, 33.1, y + 1.12, -10.7, hex("#e9e6e0"), IN + 1);
    mb.box(28, y + 1.12, -12.4, 29, y + 1.6, -11.8, hex("#2a2c30"), IN + 19); mb.box(31, y + 1.12, -12.4, 32.2, y + 1.5, -11.6, hex("#f4f4f4"), IN + 1); for (let k = 0; k < 8; k++) mb.cb(27.5 + k * 0.7, y + 1.2, -10.9, 0.4, 0.14, 0.3, hex(["#d9a05b", "#6b3a1a", "#f2e6cf"][k % 3]), IN + 1);
    mb.box(26.5, y + 2.6, -12.2, 33.5, y + 3.3, -11.8, hex("#3b2a20"), IN); w.panel("r11cafe", () => r9Txt("KAFFI · Coffee · Bakery", "#3b2a20", "#f2e6cf", 1024, 128, 70), 30, y + 2.95, -11.79, 6.8, 0.68, "s"); w.panel("r11cafe", () => r9Txt("KAFFI · Coffee · Bakery", "#3b2a20", "#f2e6cf", 1024, 128, 70), 30, y + 2.95, -12.21, 6.8, 0.68, "n");
    for (const px of [27.5, 30, 32.5]) { mb.cb(px, y + 3.6, -12, 0.02, 0.7, 0.02, hex("#111"), IN); mb.cylY(px, -12, y + 3.05, y + 3.25, 0.22, 12, hex("#1d1d1d"), IN + 1); mb.cylY(px, -12, y + 3.03, y + 3.05, 0.18, 12, hex("#fff1cc"), 8); }
    R9.s.push([30, y, -12, 0, 1]);
    for (const [tx, tz] of [[24, -6], [28, -5], [32, -6], [36, -5], [24, -18.5], [36, -18.5]]) { mb.cylY(tx, tz, y, y + 0.74, 0.05, 8, C.steel, IN + 19); mb.cylY(tx, tz, y + 0.72, y + 0.76, 0.42, 14, hex("#e9e6e0"), IN + 1); for (const s of [-1, 1]) { mb.cb(tx + s * 0.62, y + 0.45, tz, 0.42, 0.06, 0.42, hex("#b8875a"), IN + 3); mb.cb(tx + s * 0.82, y + 0.72, tz, 0.05, 0.55, 0.42, hex("#b8875a"), IN + 3); } w.col(tx - 0.45, tz - 0.45, tx + 0.45, tz + 0.45, y, y + 0.8); if (rk() < 0.7) R9.q.push([tx - 0.62, y, tz, Math.PI / 2, 1]); }
    for (const [x, z, ry] of [[4, -12, 0], [4, -11.18, Math.PI], [12.5, -12, 0], [12.5, -11.18, Math.PI], [4, -5.5, 0], [4, -4.68, Math.PI], [12.5, -5.5, 0], [12.5, -4.68, Math.PI]]              ) seatRow(w, x, y, z, 8, ry);
    for (const [x, z] of [[8.3, -8.4], [-0.5, -8.4], [17, -8.4], [22, -22], [40, -22]]) pot(x, z, y);
    boardUnit(w, "boardT", 20, y + 1.55, -21.5, "s"); boardUnit(w, "boardT", 0, y + 1.55, -15.5, "s");
    r9Hang(w, "r11lng", [{ b: "A", t: "Gates A1–A16", s: "Hlið A · Pier", d: "+x" }], 44, y + 3.5, -29, "x", 5.4, [{ b: "C,D", t: "Gates C · D", s: "Hlið C D", d: "-x" }], y + 5.5);
    for (let i = 0; i < 16; i++) R9.q.push([-2 + rk() * 42, y, -22 + rk() * 22, rk() * 6.28, rk() < 0.6 ? 1 : 0]);
  }

  // ---------- r12: more belts in reclaim, lounge seating by the apron windows, parked planes outside ----------
  { const mb = w.mb; const rk = rnd(1212);
    const belt = (cx        , z0        , z1        , num        ) => { const hw = 1.7, za = z0 + hw, zb = z1 - hw; const stc = hex("#c3c8ce"), dkc = hex("#2b2c2f");
      w.col(cx - hw, z0, cx + hw, z1, 0, 0.7); mb.box(cx - hw, 0, za, cx + hw, 0.44, zb, stc, IN + 19); mb.cylY(cx, za, 0, 0.44, hw, 28, stc, IN + 19); mb.cylY(cx, zb, 0, 0.44, hw, 28, stc, IN + 19);
      mb.box(cx - hw - 0.01, 0, za, cx + hw + 0.01, 0.1, zb, hex("#3a3c40"), IN + 1);
      mb.box(cx - hw + 0.06, 0.44, za, cx + hw - 0.06, 0.5, zb, dkc, IN + 18); mb.cylY(cx, za, 0.44, 0.5, hw - 0.06, 28, dkc, IN + 18); mb.cylY(cx, zb, 0.44, 0.5, hw - 0.06, 28, dkc, IN + 18);
      for (let z = za; z < zb; z += 0.36) mb.box(cx - hw + 0.08, 0.5, z, cx + hw - 0.08, 0.505, z + 0.025, hex("#4a4c50"), IN + 19);
      mb.box(cx - 0.5, 0.5, za, cx + 0.5, 0.8, zb, stc, IN + 19); mb.cylY(cx, za, 0.5, 0.8, 0.5, 18, stc, IN + 19); mb.cylY(cx, zb, 0.5, 0.8, 0.5, 18, stc, IN + 19);
      const loop       = []; for (let z = za; z < zb; z += 0.75) { loop.push([cx + 1.12, 0.5, z]); loop.push([cx - 1.12, 0.5, z]); } for (let k = 1; k < 5; k++) { const t = Math.PI * k / 5; loop.push([cx + Math.cos(t) * 1.12, 0.5, za - Math.sin(t) * 1.12]); loop.push([cx + Math.cos(t) * 1.12, 0.5, zb + Math.sin(t) * 1.12]); }
      const BC = ["#1b1b1b", "#c8102e", "#1f4f9a", "#d8c27a", "#4a4a4a", "#e0218a", "#2f7a3a", "#8a8f96", "#ff8a1f", "#6fb7ff"];
      for (const p of loop) if (rk() < 0.62) { const bw = 0.42 + rk() * 0.22, bh = 0.26 + rk() * 0.1, bd = 0.62 + rk() * 0.2; const c = hex(BC[Math.floor(rk() * BC.length)]); mb.withT(mC(mT(p[0], p[1], p[2]), mRY(rk() * 6.28)), () => { mb.cb(0, bh / 2, 0, bw, bh, bd, c, IN + 1); mb.cb(0, bh + 0.02, 0, 0.18, 0.04, 0.05, hex("#222"), IN); mb.cb(0, bh / 2, bd / 2 + 0.01, bw * 0.9, 0.02, 0.02, hex("#777"), IN); }); }
      const zs = z1 + 0.9; mb.cb(cx, 1.6, zs, 0.14, 3.2, 0.14, C.steel, IN + 19); mb.box(cx - 1.35, 2.35, zs - 0.1, cx + 1.35, 3.85, zs + 0.1, hex("#0c0d10"), 1);
      w.panel("r12belt" + num, () => r9Belt(String(num)), cx, 3.1, zs + 0.11, 2.5, 1.3, "s"); w.panel("r13beltn" + num, () => r9Belt(String(num)), cx, 3.1, zs - 0.11, 2.5, 1.3, "n");
      mb.box(cx - 0.5, 3.85, zs - 0.1, cx + 0.5, 4.85, zs + 0.1, hex("#14161a"), 1); w.panel("r13num" + num, () => r13Num(String(num)), cx, 4.35, zs + 0.11, 0.9, 0.9, "s"); w.panel("r13numn" + num, () => r13Num(String(num)), cx, 4.35, zs - 0.11, 0.9, 0.9, "n");
      for (const s of [-1, 1]) for (let z = z0 + 1; z < z1 - 0.5; z += 1.3) if (rk() < 0.55) R9.q.push([cx + s * (2.5 + rk() * 0.5), 0, z + rk() * 0.4, s > 0 ? Math.PI / 2 : -Math.PI / 2, rk() < 0.7 ? 1 : 0]);
    };
    belt(42.5, -44, -24, 5); belt(75, -44, -24, 6);
    // lounge seating by the apron windows (Level 2, x 28..76, z -47..-37)
    const y = L2;
    for (const x of [32, 39, 46, 57, 64, 71]) for (const z of [-46.6, -42.4, -38.2]) { seatRow(w, x, y, z, 8, 0); seatRow(w, x, y, z + 0.82, 8, Math.PI); }
    for (const x of [35.5, 42.5, 60.5, 67.5]) { w.solid(x - 0.3, y, -40.6, x + 0.3, y + 0.7, -40.0, hex("#2a2c30"), IN + 1); mb.box(x - 0.25, y + 0.7, -40.55, x + 0.25, y + 0.72, -40.05, hex("#6fb7ff"), 8); }
    // gate desk with two gate screens (bus gates D1–D2)
    w.solid(49.6, y, -44.4, 53.4, y + 1.05, -43.6, hex("#f1f0ed"), IN + 1); mb.box(49.58, y + 0.08, -43.6, 53.42, y + 1.0, -43.55, hex("#4d4540"), IN + 3); mb.box(49.5, y + 1.05, -44.5, 53.5, y + 1.1, -43.5, hex("#8a8d90"), IN + 19);
    for (const sx of [50.5, 52.5]) { mb.box(sx - 0.28, y + 1.1, -44.3, sx + 0.28, y + 1.45, -44.26, C.black, IN); R9.s.push([sx, y, -44.9, Math.PI, 1]); }
    for (const [x, pg] of [[50.4, 0], [52.6, 1]]) { mb.cb(x, y + 4.4, -44, 0.04, 0.6, 0.04, C.steel, 19); mb.box(x - 0.6, y + 1.8, -44.08, x + 0.6, y + 4.1, -43.92, hex("#0c0d10"), 1); w.panel("r13fd" + pg, () => r13Fids(pg), x, y + 2.95, -43.91, 1.1, 2.2, "s"); }
    for (let i = 0; i < 40; i++) { const s = w.seats[w.seats.length - 1 - Math.floor(rk() * 96)]; if (s && rk() < 0.9) R9.q.push([s.x, y, s.z, s.ry, 1]); }
    // planes parked outside the lounge windows
    buildPlane(mb, w, "Icelandair", mC(mT(40, 0, -82), mRY(Math.PI))); buildPlane(mb, w, "PLAY", mC(mT(64, 0, -104), mRY(Math.PI)));
  }

  // ---------- r13: shops, food court, arrivals services, lounge fill ----------
  { const mb = w.mb; const rk = rnd(1313); const PC = ["#c8102e", "#1f4f9a", "#f5c518", "#2f7a3a", "#e0218a", "#ffffff", "#222222", "#ff8a1f", "#6fb7ff", "#8a5a3c", "#d8c27a", "#7a3fa0"];
    const pc = () => hex(PC[Math.floor(rk() * PC.length)]);
    const prods = (x0        , x1        , y        , za        , zb        , hmax        ) => { for (let x = x0 + 0.06; x < x1 - 0.16;) { const pw = 0.1 + rk() * 0.14, ph = 0.12 + rk() * hmax; mb.box(x, y, Math.min(za, zb), x + pw, y + ph, Math.max(za, zb), pc(), IN + 1); x += pw + 0.025 + rk() * 0.05; } };
    const shelfRun = (x0        , x1        , zw        , s        , y        ) => { const sc = hex("#f3f1ec"); mb.box(x0, y, Math.min(zw, zw + s * 0.05), x1, y + 2.4, Math.max(zw, zw + s * 0.05), sc, IN + 1);
      for (const x of [x0, x1 - 0.05]) mb.box(x, y, Math.min(zw, zw + s * 0.55), x + 0.05, y + 2.4, Math.max(zw, zw + s * 0.55), sc, IN + 1);
      for (let lv = 0; lv < 5; lv++) { const yy = y + 0.15 + lv * 0.46; mb.box(x0, yy - 0.03, Math.min(zw, zw + s * 0.55), x1, yy, Math.max(zw, zw + s * 0.55), hex("#d6d2ca"), IN + 1); if (lv < 4) prods(x0, x1, yy, zw + s * 0.1, zw + s * 0.45, 0.24); }
      mb.box(x0, y + 2.36, Math.min(zw + s * 0.5, zw + s * 0.56), x1, y + 2.42, Math.max(zw + s * 0.5, zw + s * 0.56), hex("#fff4dc"), 8); };
    const gond = (x0        , x1        , zc        , y        ) => { w.solid(x0, y, zc - 0.45, x1, y + 1.45, zc + 0.45, hex("#f3f1ec"), IN + 1); for (const s of [-1, 1]) for (let lv = 0; lv < 3; lv++) { const yy = y + 0.2 + lv * 0.42; mb.box(x0, yy - 0.03, s > 0 ? zc + 0.45 : zc - 0.65, x1, yy, s > 0 ? zc + 0.65 : zc - 0.45, hex("#d6d2ca"), IN + 1); prods(x0, x1, yy, zc + s * 0.47, zc + s * 0.62, 0.2); } mb.box(x0, y + 1.45, zc - 0.47, x1, y + 1.5, zc + 0.47, hex("#2e2f33"), IN + 1); };
    const chairs = (x        , z        , y        ) => { mb.cylY(x, z, y, y + 0.74, 0.04, 8, C.steel, IN + 19); mb.cylY(x, z, y + 0.72, y + 0.76, 0.38, 16, hex("#e9e6e0"), IN + 1); w.col(x - 0.4, z - 0.4, x + 0.4, z + 0.4, y, y + 0.8); for (const s of [-1, 1]) { mb.cb(x + s * 0.6, y + 0.45, z, 0.42, 0.06, 0.42, hex("#2a2c30"), IN + 1); mb.cb(x + s * 0.8, y + 0.72, z, 0.05, 0.55, 0.42, hex("#2a2c30"), IN + 1); if (rk() < 0.55) R9.q.push([x + s * 0.6, y, z, s > 0 ? Math.PI / 2 : -Math.PI / 2, 1]); } };
    const plant = (x        , z        , y        ) => { mb.cylY(x, z, y, y + 0.7, 0.42, 14, hex("#2a2c30"), IN + 1); mb.cylY(x, z, y + 0.66, y + 0.7, 0.38, 14, hex("#3b2a20"), IN + 1); w.col(x - 0.45, z - 0.45, x + 0.45, z + 0.45, y, y + 1.5); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28, r = 0.22 + rk() * 0.15; mb.withT(mT(x + Math.cos(a) * r * 0.6, y + 1.2 + rk() * 0.6, z + Math.sin(a) * r * 0.6), () => mb.lathe([[-0.35, 0.0], [-0.2, 0.3], [0.1, 0.32], [0.35, 0.0]], 8, () => hex(k % 2 ? "#3e6b4a" : "#4f8a58"), IN + 1, 0, 1)); } };
    const bin = (x        , z        , y        ) => { for (const [i, cc] of [[0, "#4a4c50"], [1, "#2f7a3a"], [2, "#1f4f9a"]]                      ) { const xx = x + (i - 1) * 0.42; mb.box(xx - 0.2, y, z - 0.2, xx + 0.2, y + 0.95, z + 0.2, hex("#cfd3d8"), IN + 19); mb.box(xx - 0.15, y + 0.75, z + 0.2, xx + 0.15, y + 0.9, z + 0.21, hex(cc), IN + 1); } w.col(x - 0.65, z - 0.25, x + 0.65, z + 0.25, y, y + 1); };
    const charge = (x        , z        , y        ) => { w.solid(x - 0.25, y, z - 0.25, x + 0.25, y + 1.05, z + 0.25, hex("#2a2c30"), IN + 1); mb.box(x - 0.3, y + 1.05, z - 0.3, x + 0.3, y + 1.08, z + 0.3, hex("#e9e6e0"), IN + 1); for (const s of [-1, 1]) { mb.box(x + s * 0.251 - 0.005, y + 0.75, z - 0.12, x + s * 0.251 + 0.005, y + 0.95, z + 0.12, hex("#6fb7ff"), 8); mb.box(x - 0.12, y + 0.75, z + s * 0.251 - 0.005, x + 0.12, y + 0.95, z + s * 0.251 + 0.005, hex("#6fb7ff"), 8); } };
    const trolley = (x        , z        , ry        ) => mb.withT(mC(mT(x, 0, z), mRY(ry)), () => { mb.box(-0.3, 0.25, -0.5, 0.3, 0.29, 0.5, C.steel, 19); mb.box(-0.3, 0.29, 0.46, 0.3, 1.0, 0.5, C.steel, 19); mb.tube([-0.3, 1.0, 0.55], [0.3, 1.0, 0.55], 0.02, 5, hex("#c8102e"), 1); for (const p of [[-0.25, -0.45], [0.25, -0.45], [-0.25, 0.45], [0.25, 0.45]]) mb.cb(p[0], 0.08, p[1], 0.04, 0.16, 0.12, hex("#222"), 0); mb.cb(0, 0.52, -0.05, 0.5, 0.45, 0.75, pc(), 1); if (rk() < 0.6) mb.cb(0, 0.92, -0.05, 0.4, 0.3, 0.55, pc(), 1); });
    const shop = (x0        , x1        , zf        , dep        , s        , y        , name        , sub        , bg        , fg        , kind        ) => {
      const zb = zf - s * dep, zl = Math.min(zf, zb), zh = Math.max(zf, zb), mid = (x0 + x1) / 2, face = s > 0 ? "s" : "n", ry = s > 0 ? Math.PI : 0;
      mb.box(x0, y + 0.004, zl, x1, y + 0.014, zh, hex(kind === "food" || kind === "bar" ? "#6b4a32" : "#ece8e0"), IN + (kind === "food" || kind === "bar" ? 3 : 1));
      w.solid(x0 - 0.25, y, zl, x0, y + 4.4, zh, hex("#2e2f33"), IN + 1); w.solid(x1, y, zl, x1 + 0.25, y + 4.4, zh, hex("#2e2f33"), IN + 1);
      w.solid(x0, y, s > 0 ? zb - 0.25 : zb, x1, y + 4.4, s > 0 ? zb : zb + 0.25, hex(kind === "food" || kind === "bar" ? "#4a3426" : "#f0ede6"), IN + 1);
      mb.box(x0 - 0.25, y + 3.3, s > 0 ? zf - 0.35 : zf, x1 + 0.25, y + 4.4, s > 0 ? zf : zf + 0.35, hex(bg), IN + 1);
      const sw = Math.min(x1 - x0 - 0.8, 7.2); w.panel("r13s_" + name, () => r13Sign(name, sub, bg, fg), mid, y + 3.85, zf + s * 0.012, sw, sw / 8, face);
      for (let x = x0 + 0.8; x < x1 - 0.5; x += 2.0) mb.box(x, y + 3.22, zl + 0.5, x + 0.12, y + 3.26, zh - 0.5, hex("#fff6e0"), 8);
      mb.box(x0, y + 3.26, zl, x1, y + 3.3, zh, hex("#24262a"), IN + 1);
      for (const [p, q] of [[x0, mid - 1.7], [mid + 1.7, x1]]) { w.glass.quad([p, y, zf], [q, y, zf], [q, y + 3.26, zf], [p, y + 3.26, zf], C.glass, IN + 7); w.glass.quad([p, y + 3.26, zf], [q, y + 3.26, zf], [q, y, zf], [p, y, zf], C.glass, IN + 7); w.col(p, zf - 0.05, q, zf + 0.05, y, y + 3); for (let k = 0; k <= 2; k++) { const x = p + (q - p) * k / 2; mb.box(x - 0.04, y, zf - 0.04, x + 0.04, y + 3.26, zf + 0.04, hex("#2e2f33"), IN + 19); } mb.box(p, y, zf - 0.05, q, y + 0.12, zf + 0.05, hex("#2e2f33"), IN + 1); }
      if (kind === "retail") { shelfRun(x0 + 0.2, x1 - 0.2, zb, s, y); gond(x0 + 1.2, mid - 1.0, zb + s * dep * 0.55, y); gond(mid + 1.0, x1 - 1.2, zb + s * dep * 0.55, y);
        for (const [p, q] of [[x0 + 0.6, mid - 2.0], [mid + 2.0, x1 - 0.6]]) { mb.box(p, y, zf - s * 0.9 - 0.3, q, y + 0.5, zf - s * 0.9 + 0.3, hex("#e6e2da"), IN + 1); prods(p, q, y + 0.5, zf - s * 0.9 - 0.25, zf - s * 0.9 + 0.25, 0.3); }
        w.solid(x1 - 2.4, y, Math.min(zf - s * 2.0, zf - s * 2.7), x1 - 0.5, y + 1.0, Math.max(zf - s * 2.0, zf - s * 2.7), hex("#2e2f33"), IN + 1); mb.box(x1 - 1.9, y + 1.0, zf - s * 2.4 - 0.12, x1 - 1.5, y + 1.32, zf - s * 2.4 + 0.12, C.black, IN); R9.s.push([x1 - 1.45, y, zf - s * 3.2, ry, 1]);
      } else if (kind === "food" || kind === "bar") { const cz = zb + s * 2.4; w.solid(x0 + 0.8, y, Math.min(cz, cz + s * 0.9), x1 - 0.8, y + 1.05, Math.max(cz, cz + s * 0.9), hex(kind === "bar" ? "#1f1a17" : "#3a2a20"), IN + 3); mb.box(x0 + 0.7, y + 1.05, Math.min(cz - s * 0.05, cz + s * 0.95), x1 - 0.7, y + 1.1, Math.max(cz - s * 0.05, cz + s * 0.95), hex("#d9d4cc"), IN + 1);
        mb.box(x0 + 1.2, y + 1.1, Math.min(cz + s * 0.1, cz + s * 0.8), mid, y + 1.55, Math.max(cz + s * 0.1, cz + s * 0.8), hex("#d8eef4"), IN + 7); for (let x = x0 + 1.35; x < mid - 0.2; x += 0.32) mb.box(x, y + 1.14, cz + s * 0.35 - 0.1, x + 0.22, y + 1.24 + rk() * 0.08, cz + s * 0.35 + 0.1, hex(["#c08a4a", "#8a5a2c", "#e8d6b0", "#d24a2a", "#6a8a3a"][Math.floor(rk() * 5)]), IN + 1);
        mb.box(mid + 0.6, y + 1.1, cz + s * 0.3 - 0.25, mid + 1.3, y + 1.6, cz + s * 0.3 + 0.25, C.steel, IN + 19); mb.box(mid + 1.6, y + 1.1, cz + s * 0.3 - 0.2, mid + 2.0, y + 1.45, cz + s * 0.3 + 0.2, C.black, IN);
        w.panel("r13m_" + name, () => r13Menu(name, kind === "food"), mid, y + 2.4, zb + s * 0.27, Math.min(x1 - x0 - 1.2, 6), Math.min(x1 - x0 - 1.2, 6) / 4, face);
        if (kind === "bar") for (let x = x0 + 1; x < x1 - 1; x += 0.35) { mb.box(x, y + 1.6, zb + s * 0.3 - 0.08, x + 0.08, y + 1.9 + rk() * 0.12, zb + s * 0.3 + 0.08, hex(["#2f7a3a", "#8a5a2c", "#d8c27a", "#e8e8e8"][Math.floor(rk() * 4)]), IN + 7); }
        for (let k = 0; k < 2; k++) R9.s.push([x0 + 2 + k * (x1 - x0 - 4), y, zb + s * 1.4, ry, 1]);
        for (let x = x0 + 1.8; x < x1 - 1.2; x += 2.6) chairs(x, zf - s * 1.4, y);
      } else { const cz = zb + s * 2.6; w.solid(x0 + 0.8, y, Math.min(cz, cz + s * 0.8), x1 - 0.8, y + 1.1, Math.max(cz, cz + s * 0.8), hex("#e9e7e3"), IN + 1); mb.box(x0 + 0.8, y + 0.1, cz + s * 0.8 - 0.02, x1 - 0.8, y + 1.0, cz + s * 0.8 + 0.02, hex(bg), IN + 1);
        for (let x = x0 + 1.8; x < x1 - 1.2; x += 2.4) { mb.box(x - 0.3, y + 1.1, cz + s * 0.3 - 0.03, x + 0.3, y + 1.5, cz + s * 0.3 + 0.03, C.black, IN); R9.s.push([x, y, zb + s * 1.6, ry, 1]); if (rk() < 0.8) R9.q.push([x, y, cz + s * 1.5, ry + Math.PI, 1]); }
        w.panel("r13r_" + name, () => kind === "bank" ? r13Rates() : r13Menu(name, true), mid, y + 2.3, zb + s * 0.27, 1.8, 1.8, face); }
      for (let i = 0; i < 3; i++) R9.q.push([x0 + 1.5 + rk() * (x1 - x0 - 3), y, zf - s * (1.2 + rk() * 1.2), rk() * 6.28, 1]);
    };
    // ===== Level 1 arrivals hall: services row along the north wall =====
    shop(-79, -69.4, -43, 6.6, 1, 0, "10-11", "Verslun · Convenience store", "#0d6b3a", "#ffd200", "retail");
    shop(-69, -59.4, -43, 6.6, 1, 0, "ELKO", "Raftæki · Electronics", "#0a0a0a", "#8dff3a", "retail");
    shop(-59, -49.4, -43, 6.6, 1, 0, "Bakað", "Bakarí & kaffi · Bakery & coffee", "#5a3a22", "#ffe8c8", "food");
    shop(-49, -39.4, -43, 6.6, 1, 0, "Rammagerðin", "Icelandic design & gifts", "#1d1d1d", "#ffffff", "retail");
    shop(-39, -29.4, -43, 6.6, 1, 0, "Landsbankinn", "Gjaldeyrir · Currency exchange · ATM", "#0a4a8a", "#ffffff", "bank");
    shop(-29, -19.4, -43, 6.6, 1, 0, "Flybus · Airport Direct", "Rútumiðar · Bus tickets to Reykjavík", "#f2c200", "#1a1a1a", "desk");
    // west-hall middle: seating islands, plants, bins, charging, trolley bay, people
    for (const [x, z] of [[-70, -22], [-58, -22], [-46, -22], [-34, -22]]) { seatRow(w, x, 0, z, 6, 0); seatRow(w, x, 0, z + 0.82, 6, Math.PI); charge(x + 3.6, z + 0.4, 0); plant(x - 3.8, z + 0.4, 0); }
    for (const [x, z] of [[-64, -16], [-40, -16], [-52, -28], [-28, -28]]) bin(x, z, 0);
    for (let i = 0; i < 8; i++) trolley(-16 + i * 0.62, -30, 0);
    for (let i = 0; i < 24; i++) { const s = w.seats[w.seats.length - 1 - Math.floor(rk() * 48)]; if (s) R9.q.push([s.x, 0, s.z, s.ry, 1]); }
    for (let i = 0; i < 16; i++) { const x = -72 + rk() * 52, z = -38 + rk() * 26; if (Math.abs(z + 22) < 1.5) continue; R9.q.push([x, 0, z, rk() * 6.28, rk() < 0.6 ? 1 : 0]); if (rk() < 0.4) trolley(x + 0.5, z + 0.8, rk() * 6.28); }
    r9Hang(w, "r13svc", [{ b: "bus", t: "Flybus · Currency exchange", s: "Rútur · Gjaldeyrir · Shops", d: "up" }], -40, 4.3, -36, "z", 5.2, [{ b: "exit", t: "Exit · Útgangur", s: "Taxi · Car rental", d: "up" }]);
    // ===== Level 2 lounge: food court + bar, seating islands, pillar screens =====
    shop(-34, -22.4, -28.5, 7.5, -1, L2, "Jómfrúin", "Smørrebrød · Danish open sandwiches", "#163a3a", "#f4ead2", "food");
    shop(-22, -10.4, -28.5, 7.5, -1, L2, "Elda", "Icelandic kitchen · Íslenskt eldhús", "#1a1a1a", "#ffb15a", "food");
    shop(57.6, 69.2, -28.5, 7.0, -1, L2, "Loksins Bar", "Bar & bistro · Bjór og matur", "#2a1a10", "#ffd23a", "bar");
    for (const z of [-15.2, -11.2]) for (const x of [-30, -22.5, -15]) { seatRow(w, x, L2, z, 7, 0); seatRow(w, x, L2, z + 0.82, 7, Math.PI); }
    for (const x of [-26.3, -18.8]) for (const z of [-14.4, -10.4]) charge(x, z, L2);
    for (const [x, z] of [[-34, -12], [-9.5, -12]]) plant(x, z, L2);
    for (const [x, z] of [[-30, -18.2], [-15, -18.2], [36, -29.4], [64, -19.5]]) bin(x, z, L2);
    for (let i = 0; i < 70; i++) { const s = w.seats[w.seats.length - 1 - Math.floor(rk() * 84)]; if (s && rk() < 0.75) R9.q.push([s.x, L2, s.z, s.ry, 1]); }
    for (const [x, z, f] of [[40, -41.45, "s"], [60, -31.95, "s"], [-17, -41.45, "s"]]                              ) { mb.box(x - 1.3, L2 + 1.9, z, x + 1.3, L2 + 4.3, z + 0.12, hex("#0c0d10"), 1); w.panel("r13pf" + x + "a", () => r13Fids(0), x - 0.62, L2 + 3.1, z + 0.13, 1.1, 2.2, f); w.panel("r13pf" + x + "b", () => r13Fids(1), x + 0.62, L2 + 3.1, z + 0.13, 1.1, 2.2, f); }
    for (const x of [25.5, 33, 49, 67]) { seatRow(w, x, L2, -33.0, 5, 0); seatRow(w, x, L2, -32.18, 5, Math.PI); charge(x + 2.3, -32.6, L2); plant(x - 2.4, -32.6, L2); }
    for (const x of [41, 56]) { w.solid(x - 0.3, L2, -33.3, x + 0.3, L2 + 2.6, -31.9, hex("#14161a"), 1); w.panel("r13tot" + x + "e", () => r13Fids(0), x + 0.31, L2 + 1.6, -32.6, 0.6, 1.2, "e"); w.panel("r13tot" + x + "w", () => r13Fids(1), x - 0.31, L2 + 1.6, -32.6, 0.6, 1.2, "w"); bin(x, -34.2, L2); }
    for (let i = 0; i < 14; i++) { const qx = 28 + rk() * 44; if (qx > 59 && qx < 67) { rk(); rk(); rk(); continue; } R9.q.push([qx, L2, rk() < 0.5 ? -35.4 + rk() * 1.4 : -31.2 + rk() * 1.2, rk() < 0.5 ? Math.PI / 2 : -Math.PI / 2, 0]); }
    r9Hang(w, "r13lng", [{ b: "plane", t: "Gates A1–A16", s: "Hlið A · Passport control", d: "up" }], 37, L2 + 4.4, -33, "x", 5.4, [{ b: "plane", t: "Gates C · D", s: "Hlið C · D · Escalator down", d: "up" }]);
    w.panel("r13infoS", () => r13Sign("Upplýsingar · Information", "Gate info · Departures", "#14214a", "#ffffff"), 51.5, L2 + 1.32, -43.54, 3.6, 0.45, "s");
    w.panel("r13adC", () => r10Ad(), 70.94, L2 + 2.6, -12, 9.6, 4.8, "w");
  }

  // ---------- ÍSLAND Duty Free (Level 2, right after security) — matched to Dominik's photo ----------
  { const DX0 = X0 + 0.2, DX1 = -36, DZ0 = -32, FZ = -6, y = L2, CX = -58; const rd = rnd(5150);
    const box = (x0        , y0        , z0        , x1        , y1        , z1        , c        , m = IN + 1) => mb.box(Math.min(x0, x1), y0, Math.min(z0, z1), Math.max(x0, x1), y1, Math.max(z0, z1), hex(c), m);
    // floors: light grey speckled outside + inside, dark band down the middle of the approach
    w.flat(DX0, DZ0, DX1, 8, y + 0.04, hex("#c3c4c3"), IN + 2, "-");
    mb.quad([CX - 1.6, y + 0.05, 8], [CX + 1.6, y + 0.05, 8], [CX + 1.1, y + 0.05, FZ + 0.6], [CX - 1.1, y + 0.05, FZ + 0.6], hex("#3a3c41"), IN + 2);
    for (let z = FZ; z < 8; z += 1.6) box(DX0, y + 0.045, z - 0.01, DX1, y + 0.05, z + 0.01, "#a9aaa9", IN);
    // facade: grey walls either side of the open front, grey bulkhead above
    const OX0 = CX - 8.5, OX1 = CX + 8.5;
    w.solid(DX0, y, FZ - 0.4, OX0, y + 3.7, FZ, hex("#9a9b9c"), IN + 12); w.solid(OX1, y, FZ - 0.4, DX1, y + 3.7, FZ, hex("#9a9b9c"), IN + 12);
    box(DX0, y + 3.7, FZ - 0.4, DX1, 12, FZ, "#8e8f90", IN + 12); box(DX0, y + 3.6, FZ - 0.5, DX1, y + 3.72, FZ + 0.05, "#cfd0cf", IN + 1);
    // gradient lightbox sign (fully in frame from the approach)
    box(CX - 3.85, y + 4.02, FZ + 0.0, CX + 3.85, y + 5.08, FZ + 0.12, "#0c0d10", 1);
    w.panel("r9dfsign", () => r9DFSign(), CX, y + 4.55, FZ + 0.13, 7.5, 0.94, "s");
    // the front wall of the plaza east side stays closed (walk-through duty free)
    w.glassWall(DX1, FZ, DX1, 8, y, y + 3.6, C.dark, 3);
    // dark open ceiling with track lights inside the store
    mb.quad([DX0, y + 3.9, DZ0], [DX1, y + 3.9, DZ0], [DX1, y + 3.9, FZ - 0.4], [DX0, y + 3.9, FZ - 0.4], hex("#17181b"), IN);
    for (let x = DX0 + 2; x < DX1; x += 3.2) { box(x - 0.04, y + 3.55, DZ0 + 1, x + 0.04, y + 3.62, FZ - 0.6, "#0a0a0b", 1); for (let z = DZ0 + 2; z < FZ - 0.5; z += 2.4) { mb.cb(x, y + 3.45, z, 0.13, 0.2, 0.13, hex("#2a2a2c"), 19); mb.cb(x, y + 3.34, z, 0.1, 0.03, 0.1, hex("#fff3d6"), 8); } }
    for (const z of [-26, -18, -10]) { box(DX0, y + 3.25, z - 0.03, DX1, y + 3.3, z + 0.03, "#fffbea", 8); }
    for (const z of [-22, -14]) mb.tube([DX0, y + 3.75, z], [DX1, y + 3.75, z], 0.22, 8, hex("#5a5e63"), IN + 19);
    // two tall promo pillars + red stepped islands in front
    for (const [px, isl] of [[CX - 3.0, false], [CX + 3.0, true]]                       ) {
      w.solid(px - 0.76, y, FZ + 1.0, px + 0.76, y + 3.05, FZ + 1.3, hex("#24262a"), IN + 1); box(px - 0.8, y + 3.05, FZ + 0.96, px + 0.8, y + 3.12, FZ + 1.34, "#c9ccd0", IN + 19); box(px - 0.8, y, FZ + 0.96, px + 0.8, y + 0.12, FZ + 1.34, "#c9ccd0", IN + 19);
      w.panel("r9pil" + (isl ? "i" : "e"), () => r9DFPillar(isl), px, y + 1.62, FZ + 1.31, 1.4, 2.8, "s"); w.panel("r9pilb" + (isl ? "i" : "e"), () => r9DFPillar(!isl), px, y + 1.62, FZ + 0.99, 1.4, 2.8, "n");
      const sx = isl ? -1 : 1; const cx = px + sx * 0.85; const RED = hex("#d4141f");
      const blk = (x0        , z0        , x1        , z1        , h        ) => { w.solid(x0, y, z0, x1, y + h, z1, RED, IN + 1); box(x0 - 0.012, y + h, z0 - 0.012, x1 + 0.012, y + h + 0.025, z1 + 0.012, "#f6f6f6", IN + 1); box(x0 - 0.006, y, z0 - 0.006, x1 + 0.006, y + 0.07, z1 + 0.006, "#7a0c12", IN + 1); };
      blk(cx - 0.95, FZ + 1.45, cx + 0.95, FZ + 2.25, 0.88); blk(cx - 1.05, FZ + 2.25, cx + 1.05, FZ + 3.2, 0.45); const sbx = px - sx * 0.35; blk(sbx - 0.5, FZ + 1.45, sbx + 0.5, FZ + 2.6, 0.62);
      for (let k = 0; k < 7; k++) for (let r2 = 0; r2 < 2; r2++) { const hh = 0.16 + rd() * 0.14; mb.cb(cx - 0.78 + k * 0.26, y + 0.905 + hh / 2, FZ + 1.62 + r2 * 0.3, 0.2, hh, 0.2, hex(["#1f4f9a", "#ffffff", "#7fb2d6", "#2a2a2a", "#e8e0c8", "#c8102e", "#f2c200"][Math.floor(rd() * 7)]), IN + 1); }
      for (let k = 0; k < 6; k++) { const bx = cx - 0.75 + k * 0.3; mb.cylY(bx, FZ + 2.12, y + 0.905, y + 1.2, 0.045, 8, hex(["#2f5a2a", "#dfe8ee", "#6b3a1a"][k % 3]), IN + 7); mb.cylY(bx, FZ + 2.12, y + 1.2, y + 1.3, 0.018, 6, hex("#1b1b1b"), IN + 1); }
      for (let k = 0; k < 6; k++) mb.withT(mC(mT(cx - 0.82 + k * 0.3, y + 0.62, FZ + 2.55 + (k % 2) * 0.22), mRX(-0.35)), () => mb.cb(0, 0, 0, 0.26, 0.32, 0.08, hex(["#f2c200", "#ffd84a", "#e9b200"][k % 3]), IN + 1));
      for (let k = 0; k < 4; k++) mb.cb(cx - 0.6 + k * 0.4, y + 0.54, FZ + 3.0, 0.24, 0.17, 0.2, hex(["#7fd0e6", "#ffffff", "#c8102e", "#1f4f9a"][k]), IN + 1);
      for (let lv = 0; lv < 3; lv++) for (let k = 0; k < 4 - lv; k++) mb.cb(sbx - 0.33 + k * 0.22 + lv * 0.11, y + 0.69 + lv * 0.12, FZ + 2.05, 0.2, 0.11, 0.42, hex(["#6b2a12", "#7a1f6a", "#1f4f9a", "#c8102e"][(k + lv) % 4]), IN + 1);
      box(cx + sx * 0.55 - 0.18, y + 0.905, FZ + 1.7, cx + sx * 0.55 + 0.18, y + 1.38, FZ + 1.73, "#ffffff", IN + 1); w.panel("r10pct", () => r9Txt("%", "#c8102e", "#ffffff", 128, 128, 90), cx + sx * 0.55, y + 1.14, FZ + 1.735, 0.3, 0.3, "s");
    }
    // inside left: Dior counter wall with lit shelves; inside right: chocolate & confectionery
    box(CX - 8.4, y, FZ - 9, CX - 7.6, y + 3.0, FZ - 0.5, "#f4f2ee"); box(CX - 7.62, y + 2.4, FZ - 9, CX - 7.58, y + 2.95, FZ - 0.5, "#111111", 1);
    w.panel("r9dior", () => r9Txt("DIOR", "#111111", "#ffffff", 512, 128, 92, "400"), CX - 7.57, y + 2.68, FZ - 3.2, 1.8, 0.45, "e");
    for (let sh = 0; sh < 4; sh++) { box(CX - 7.6, y + 0.5 + sh * 0.5, FZ - 8.8, CX - 7.3, y + 0.53 + sh * 0.5, FZ - 0.7, "#fff8e8", 8); for (let z = FZ - 8.6; z < FZ - 0.8; z += 0.25) mb.cb(CX - 7.45, y + 0.62 + sh * 0.5, z, 0.1, 0.18 + rd() * 0.06, 0.1, hex(["#e7c9d6", "#ffffff", "#d8b070", "#1f1f1f", "#c8102e"][Math.floor(rd() * 5)]), IN + 7); }
    w.solid(CX - 7.0, y, FZ - 5, CX - 5.6, y + 0.9, FZ - 2.2, hex("#f7f6f3"), IN + 1); for (let k = 0; k < 8; k++) mb.cb(CX - 6.9 + (k % 2) * 0.7, y + 1.0, FZ - 4.6 + Math.floor(k / 2) * 0.65, 0.14, 0.2, 0.14, hex(["#e7c9d6", "#ffffff", "#1f1f1f"][k % 3]), IN + 7);
    box(CX + 7.6, y, FZ - 10, CX + 8.4, y + 2.9, FZ - 0.5, "#2a2420");
    for (let sh = 0; sh < 5; sh++) { box(CX + 7.3, y + 0.3 + sh * 0.5, FZ - 10, CX + 7.6, y + 0.33 + sh * 0.5, FZ - 0.5, "#d8d2c8", IN + 19); for (let z = FZ - 9.8; z < FZ - 0.7; z += 0.3) mb.cb(CX + 7.45, y + 0.46 + sh * 0.5, z, 0.22, 0.22, 0.24, hex(["#6b2a12", "#c8102e", "#f2c200", "#1f4f9a", "#d9a05b", "#ffffff", "#3e7f3a", "#7a4a22", "#8a1f6a"][Math.floor(rd() * 9)]), IN + 1); }
    box(CX + 7.55, y + 2.9, FZ - 10, CX + 8.4, y + 3.35, FZ - 0.5, "#7a1f12"); w.panel("r9lindt", () => r9Txt("Lindt  ·  Sælgæti / Confectionery", "#7a1f12", "#f2e6cf", 1024, 96, 56), CX + 7.53, y + 3.12, FZ - 5.2, 8.6, 0.42, "w");
    // floor gondolas & tables deeper inside
    for (const gx of [CX - 5.2, CX - 3.0, CX + 3.0, CX + 5.2]) for (const [za, zb] of [[-30, -24], [-21, -14]]) {
      w.solid(gx - 0.4, y, za, gx + 0.4, y + 1.5, zb, hex("#efeeeb"), IN + 1); box(gx - 0.45, y + 1.5, za, gx + 0.45, y + 1.56, zb, "#c9c4bc", IN + 19);
      const liquor = za < -25;
      for (const s of [-1, 1]) for (let sh = 0; sh < 3; sh++) for (let z = za + 0.2; z < zb - 0.15; z += liquor ? 0.2 : 0.28) { const hgt = liquor ? 0.3 + rd() * 0.06 : 0.15 + rd() * 0.1; mb.cb(gx + s * 0.33, y + 0.18 + sh * 0.45 + hgt / 2, z, 0.12, hgt, liquor ? 0.09 : 0.2, hex(liquor ? ["#2f5a2a", "#6b3a1a", "#dfe8ee", "#1b1b1b", "#a8742a"][Math.floor(rd() * 5)] : ["#ffffff", "#e7c9d6", "#1f1f1f", "#c8102e", "#7fb2d6", "#f2c200", "#d6b98c"][Math.floor(rd() * 7)]), IN + (liquor ? 7 : 1)); }
    }
    for (const [x, z] of [[CX - 1.5, -11], [CX + 1.5, -11]]) { w.solid(x - 0.7, y, z - 0.5, x + 0.7, y + 0.8, z + 0.5, hex("#d4141f"), IN + 1); for (let k = 0; k < 6; k++) mb.cb(x - 0.5 + (k % 3) * 0.5, y + 0.9, z - 0.25 + Math.floor(k / 3) * 0.5, 0.25, 0.2, 0.25, hex(["#f2c200", "#ffffff", "#1f4f9a"][k % 3]), IN + 1); }
    // wider store beyond the facade (both sides): more shelving, liquor wall at the back
    for (const gx of [-77, -73, -43, -39]) { w.solid(gx - 0.4, y, -30, gx + 0.4, y + 1.6, -9, hex("#efeeeb"), IN + 1); for (const s of [-1, 1]) for (let sh = 0; sh < 3; sh++) for (let z = -29.8; z < -9.2; z += 0.3) mb.cb(gx + s * 0.33, y + 0.3 + sh * 0.45, z, 0.12, 0.2, 0.2, hex(["#ffffff", "#e7c9d6", "#1f1f1f", "#c8102e", "#7fb2d6", "#f2c200", "#2f5a2a"][Math.floor(rd() * 7)]), IN + 1); }
    w.solid(DX0 + 4, y, DZ0, DX1 - 2, y + 3.0, DZ0 + 0.7, hex("#2b2d31"), IN + 1);
    for (let x = DX0 + 4.3; x < DX1 - 2.3; x += 0.2) for (let sh = 0; sh < 4; sh++) mb.cb(x, y + 0.32 + sh * 0.66, DZ0 + 0.85, 0.11, 0.3 + rd() * 0.06, 0.11, hex(["#2f5a2a", "#6b3a1a", "#dfe8ee", "#a8742a", "#1b3f94"][Math.floor(rd() * 5)]), IN + 7);
    for (let sh = 0; sh < 4; sh++) box(DX0 + 4, y + 0.14 + sh * 0.66, DZ0 + 0.7, DX1 - 2, y + 0.17 + sh * 0.66, DZ0 + 1.0, "#fffbea", 8);
    // the dark hanging "Öll hlið / All gates  ACD" sign from the photo
    box(CX - 1.5, y + 2.72, -13.06, CX + 1.5, y + 3.18, -12.94, "#101113", 1); mb.cb(CX, y + 3.5, -13, 0.04, 0.6, 0.04, C.steel, 19);
    w.panel("r9allg", () => r9AllGates(), CX, y + 2.9, -12.93, 4.4, 0.64, "s"); w.panel("r9allg", () => r9AllGates(), CX, y + 2.9, -13.07, 4.4, 0.64, "n");
    for (let i = 0; i < 70; i++) { const a = rd() * 6.28, rr = Math.sqrt(rd()) * 2.6; mb.cb(CX + Math.cos(a) * rr * 1.7, y + 3.25 + rd() * 0.45, -21 + Math.sin(a) * rr, 0.5 + rd() * 0.9, 0.12 + rd() * 0.28, 0.5 + rd() * 0.9, hex(["#5d6168", "#4a4e55", "#6c7078", "#7a7e85"][i % 4]), IN + 1); }
    r9Hang(w, "dfexit", [{ b: "A,C,D", t: "Öll hlið · All gates", s: "Exit duty free", d: "+x" }], -38.5, y + 2.9, -19, "x", 3.4, null, y + 3.9);
    // east side: exit to the lounge (z -28..-10)
    w.glassWall(DX1, -9.6, DX1, FZ, y, y + 3.6, C.dark, 3); w.glassWall(DX1, DZ0, DX1, -28, y, y + 3.6, C.dark, 3);
    box(DX1 - 0.3, y + 3.6, DZ0, DX1 + 0.3, 12, FZ, "#1d1f22", IN);
    // west side: Dior boutique (a real shop with a shutter)
    buildShop(w, "Dior", "dior", DX0, -24, DX0 + 6, -10, "e", y, "DIOR|#ffffff|#111111");
    R9.s.push([CX - 6.3, y, -3.8, -Math.PI / 2, 2], [CX + 6.6, y, -6, Math.PI / 2, 2], [CX, y, -26, 0, 2]);
    for (let i = 0; i < 30; i++) { const x = -77 + rd() * 38, z = -30 + rd() * 22; if (Math.abs(x - CX) < 1.6) continue; R9.q.push([x, y, z, rd() * 6.28, rd() < 0.5 ? 1 : 0]); }
  }

}


const RW1 = { x: 900, zN: -327, zS: 2727 }; // 01/19 (3054 m)
const RW2 = { z: 1200, xW: -632, xE: 2433 }; // 10/28 (3065 m)

// ---------- v16: arrivals entrance + bus drop-off, customs guide lines, pier arrivals signs, apron ground equipment, more detail ----------

// ---------- v17: Saga lounge detail, Fast Track lane, walk-through airliner cabin, baggage belt loader, tail art ----------
const CAB17 = { x: -1800, y: -60, z: 1600 };
function drawTail17(al, sb) {
  const S2 = 256; const [cv, c] = cnv(S2, S2); c.clearRect(0, 0, S2, S2); c.save(); if (sb) { c.translate(S2, 0); c.scale(-1, 1); }
  c.beginPath(); c.moveTo(0, S2); c.lineTo(0.895 * S2, S2); c.lineTo(S2, 0); c.lineTo(0.632 * S2, 0); c.closePath(); c.clip();
  const T = (txt, x, y, size, col) => { c.save(); c.translate(x, y); if (sb) c.scale(-1, 1); c.fillStyle = col; font(c, size, 900); c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, 0, 0); c.restore(); };
  if (al === "British Airways") {
    c.fillStyle = "#f4f6fa"; c.fillRect(0, 0, S2, S2);
    c.fillStyle = "#1a2a5e"; c.beginPath(); c.moveTo(0.5 * S2, 0); c.lineTo(S2, 0); c.lineTo(S2, 0.62 * S2); c.bezierCurveTo(0.86 * S2, 0.5 * S2, 0.72 * S2, 0.22 * S2, 0.5 * S2, 0); c.fill();
    c.fillStyle = "#c8102e"; c.beginPath(); c.moveTo(0.18 * S2, S2); c.bezierCurveTo(0.42 * S2, 0.62 * S2, 0.6 * S2, 0.42 * S2, S2, 0.66 * S2); c.lineTo(S2, 0.8 * S2); c.bezierCurveTo(0.62 * S2, 0.58 * S2, 0.46 * S2, 0.78 * S2, 0.34 * S2, S2); c.fill();
    c.fillStyle = "#1a2a5e"; c.beginPath(); c.moveTo(0.5 * S2, S2); c.bezierCurveTo(0.62 * S2, 0.86 * S2, 0.78 * S2, 0.82 * S2, S2, 0.9 * S2); c.lineTo(S2, S2); c.fill();
    c.strokeStyle = "#c8102e"; c.lineWidth = 6; c.beginPath(); c.moveTo(0.06 * S2, 0.74 * S2); c.bezierCurveTo(0.3 * S2, 0.4 * S2, 0.55 * S2, 0.22 * S2, 0.78 * S2, 0.3 * S2); c.stroke();
  } else if (al === "SAS") {
    const g = c.createLinearGradient(0, 0, 0, S2); g.addColorStop(0, "#0b1c5c"); g.addColorStop(1, "#16307a"); c.fillStyle = g; c.fillRect(0, 0, S2, S2); T("SAS", 0.62 * S2, 0.56 * S2, 78, "#ffffff");
  } else if (al === "Delta") {
    c.fillStyle = "#0a2b5c"; c.fillRect(0, 0, S2, S2);
    c.fillStyle = "#e01933"; c.beginPath(); c.moveTo(0.66 * S2, 0.2 * S2); c.lineTo(0.42 * S2, 0.8 * S2); c.lineTo(0.66 * S2, 0.8 * S2); c.fill(); c.fillStyle = "#98101f"; c.beginPath(); c.moveTo(0.66 * S2, 0.2 * S2); c.lineTo(0.66 * S2, 0.8 * S2); c.lineTo(0.92 * S2, 0.8 * S2); c.fill();
  } else if (al === "Lufthansa") {
    c.fillStyle = "#0a1d3d"; c.fillRect(0, 0, S2, S2); const cx = 0.64 * S2, cy = 0.5 * S2, r = 0.24 * S2;
    c.fillStyle = "#f9b000"; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill(); c.strokeStyle = "#0a1d3d"; c.lineWidth = 7; c.beginPath(); c.arc(cx, cy, r - 7, 0, 7); c.stroke();
    c.lineCap = "round"; c.lineWidth = 8; c.beginPath(); c.moveTo(cx - r * 0.55, cy + r * 0.05); c.quadraticCurveTo(cx - r * 0.1, cy - r * 0.1, cx + r * 0.35, cy + r * 0.25); c.stroke();
    c.beginPath(); c.moveTo(cx - r * 0.15, cy); c.lineTo(cx + r * 0.1, cy - r * 0.55); c.lineTo(cx + r * 0.45, cy - r * 0.35); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(cx - r * 0.55, cy + r * 0.05); c.lineTo(cx - r * 0.7, cy - r * 0.15); c.stroke(); c.beginPath(); c.moveTo(cx + r * 0.05, cy + r * 0.12); c.lineTo(cx - r * 0.05, cy + r * 0.6); c.moveTo(cx + r * 0.2, cy + r * 0.18); c.lineTo(cx + r * 0.2, cy + r * 0.62); c.stroke();
  } else if (al === "PLAY") {
    c.fillStyle = "#f0145a"; c.fillRect(0, 0, S2, S2); T("PLAY", 0.62 * S2, 0.58 * S2, 56, "#ffffff");
  }
  c.restore(); return cv;
}
function lv17(c, al, sb, W, H, X) {
  if (al === "British Airways" || al === "Delta") { c.fillStyle = al === "Delta" ? "#0a2b5c" : "#1a2a5e"; c.fillRect(0, H - 14, W, 14); }
  if (al === "British Airways") { c.fillStyle = "#c8102e"; c.fillRect(0, H - 18, W, 3); c.save(); c.translate(X(0.6), 100); if (sb) c.scale(-1, 1); c.beginPath(); c.moveTo(-38, 4); c.quadraticCurveTo(0, -20, 44, -10); c.quadraticCurveTo(4, -11, -38, 4); c.fill(); c.restore(); }
  if (al === "Delta") { c.save(); c.translate(X(0.54), 88); if (sb) c.scale(-1, 1); c.fillStyle = "#e01933"; c.beginPath(); c.moveTo(0, -18); c.lineTo(-16, 14); c.lineTo(0, 14); c.fill(); c.fillStyle = "#98101f"; c.beginPath(); c.moveTo(0, -18); c.lineTo(0, 14); c.lineTo(16, 14); c.fill(); c.restore(); }
  if (al === "SAS") { c.save(); c.translate(X(0.56), 100); if (sb) c.scale(-1, 1); c.fillStyle = "#0b1c5c"; font(c, 28, 700); c.textAlign = "center"; c.fillText("Scandinavian", 0, 0); c.restore(); }
}
function v17Win() { const [cv, c] = cnv(64, 128); const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#5f9bd6"); g.addColorStop(0.65, "#bcd9f2"); g.addColorStop(0.66, "#e9eef3"); g.addColorStop(1, "#8c96a0"); c.fillStyle = "#e9e5dc"; c.fillRect(0, 0, 64, 128); c.save(); c.beginPath(); c.ellipse(32, 64, 24, 50, 0, 0, 7); c.clip(); c.fillStyle = g; c.fillRect(0, 0, 64, 128); c.fillStyle = "rgba(255,255,255,0.85)"; c.beginPath(); c.ellipse(24, 76, 16, 5, 0, 0, 7); c.ellipse(40, 80, 12, 4, 0, 0, 7); c.fill(); c.fillStyle = "rgba(120,128,138,0.9)"; c.fillRect(0, 14, 64, 14); c.restore(); c.strokeStyle = "#c9c3b6"; c.lineWidth = 4; c.beginPath(); c.ellipse(32, 64, 25, 51, 0, 0, 7); c.stroke(); return cv; }
function v17Cockpit() {
  const [cv, c] = cnv(1024, 512); c.fillStyle = "#0b0c0e"; c.fillRect(0, 0, 1024, 512);
  const pfd = (x) => { c.save(); c.beginPath(); c.rect(x, 13, 192, 230); c.clip(); c.fillStyle = "#06080a"; c.fillRect(x, 13, 192, 230);
    c.save(); c.beginPath(); c.rect(x + 34, 40, 124, 150); c.clip(); c.translate(x + 96, 115); c.rotate(-0.06); c.fillStyle = "#2c7fe0"; c.fillRect(-140, -140, 280, 140); c.fillStyle = "#8a5428"; c.fillRect(-140, 0, 280, 140); c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.moveTo(-140, 0); c.lineTo(140, 0); c.stroke(); for (let i = -3; i <= 3; i++) { if (!i) continue; const L = i % 2 ? 14 : 26; c.beginPath(); c.moveTo(-L, i * 18); c.lineTo(L, i * 18); c.stroke(); } c.restore();
    c.fillStyle = "#ffd23a"; c.fillRect(x + 62, 113, 22, 5); c.fillRect(x + 108, 113, 22, 5); c.fillRect(x + 93, 112, 6, 7);
    c.fillStyle = "#3a3f48"; c.fillRect(x + 4, 40, 28, 150); c.fillRect(x + 160, 40, 28, 150); c.fillStyle = "#fff"; font(c, 13, 700); c.textAlign = "center"; for (let i = 0; i < 6; i++) { c.fillText(String(120 + i * 10), x + 18, 186 - i * 28); c.fillText(String(4500 + i * 100), x + 174, 186 - i * 28); }
    c.fillStyle = "#000"; c.fillRect(x + 2, 104, 34, 22); c.fillRect(x + 156, 104, 36, 22); c.strokeStyle = "#fff"; c.strokeRect(x + 2, 104, 34, 22); c.strokeRect(x + 156, 104, 36, 22); c.fillStyle = "#fff"; font(c, 15, 800); c.fillText("142", x + 19, 121); c.fillText("4900", x + 174, 121);
    c.fillStyle = "#2ee07a"; font(c, 12, 700); c.fillText("SPD   LNAV   VNAV", x + 96, 30); c.fillStyle = "#fff"; c.fillText("190", x + 96, 214); c.strokeStyle = "#fff"; c.beginPath(); c.arc(x + 96, 300, 92, -2.1, -1.04); c.stroke(); c.fillStyle = "#e040fb"; c.fillText("FD", x + 20, 232); c.restore(); };
  const nd = (x) => { c.save(); c.beginPath(); c.rect(x, 13, 192, 230); c.clip(); c.fillStyle = "#020304"; c.fillRect(x, 13, 192, 230); const cx = x + 96, cy = 215; c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, 160, -2.6, -0.54); c.stroke(); c.fillStyle = "#fff"; font(c, 12, 700); c.textAlign = "center"; for (let i = -4; i <= 4; i++) { const a = -Math.PI / 2 + i * 0.25; c.beginPath(); c.moveTo(cx + Math.cos(a) * 160, cy + Math.sin(a) * 160); c.lineTo(cx + Math.cos(a) * 150, cy + Math.sin(a) * 150); c.stroke(); if (i % 2 === 0) c.fillText(String(((19 + i) % 36 + 36) % 36 || 36).padStart(2, "0"), cx + Math.cos(a) * 138, cy + Math.sin(a) * 138 + 4); }
    c.strokeStyle = "#2ee07a"; c.setLineDash([4, 5]); c.beginPath(); c.arc(cx, cy, 80, -2.6, -0.54); c.stroke(); c.setLineDash([]); c.strokeStyle = "#e040fb"; c.lineWidth = 3; c.beginPath(); c.moveTo(cx, cy - 8); c.lineTo(cx + 20, cy - 110); c.lineTo(cx - 30, cy - 175); c.stroke(); c.fillStyle = "#e040fb"; font(c, 11, 700); c.fillText("KEF", cx + 34, cy - 110); c.fillText("REYKJ", cx - 50, cy - 170);
    c.fillStyle = "#2ee0e0"; c.fillText("GS 142  TAS 140", x + 52, 30); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(cx, cy - 14); c.lineTo(cx - 9, cy + 6); c.lineTo(cx + 9, cy + 6); c.closePath(); c.fill(); c.restore(); };
  const eicas = (x) => { c.save(); c.beginPath(); c.rect(x, 13, 192, 230); c.clip(); c.fillStyle = "#030405"; c.fillRect(x, 13, 192, 230); for (const [k, gx] of [[0, x + 50], [1, x + 142]]) { c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.arc(gx, 75, 34, Math.PI * 0.8, Math.PI * 2.2); c.stroke(); c.strokeStyle = "#2ee07a"; c.lineWidth = 3; c.beginPath(); c.moveTo(gx, 75); c.lineTo(gx + Math.cos(Math.PI * 1.45 + k * 0.05) * 30, 75 + Math.sin(Math.PI * 1.45 + k * 0.05) * 30); c.stroke(); c.fillStyle = "#fff"; font(c, 13, 800); c.textAlign = "center"; c.fillText(k ? "84.6" : "84.1", gx, 125); c.strokeStyle = "#ffb000"; c.lineWidth = 2; c.beginPath(); c.arc(gx, 170, 26, Math.PI * 0.8, Math.PI * 2.2); c.stroke(); c.fillText(k ? "612" : "608", gx, 210); }
    c.fillStyle = "#2ee0e0"; font(c, 11, 700); c.textAlign = "center"; c.fillText("N1", x + 96, 80); c.fillText("EGT", x + 96, 175); c.fillStyle = "#2ee07a"; c.fillText("FUEL 8.4", x + 96, 236); c.restore(); };
  pfd(12); nd(214); eicas(416); nd(618); pfd(820);
  // MCP / glare shield strip (rows 300-364)
  c.fillStyle = "#2a2d33"; c.fillRect(0, 300, 1024, 64); for (let i = 0; i < 14; i++) { c.fillStyle = "#4a4f58"; c.fillRect(30 + i * 70, 340, 40, 16); }
  c.fillStyle = "#000"; for (const [t, x] of [["250", 80], ["190", 330], ["7000", 600], ["+1500", 860]]) { c.fillRect(x - 50, 306, 100, 30); } c.fillStyle = "#ffb000"; font(c, 26, 800); c.textAlign = "center"; for (const [t, x] of [["250", 80], ["190", 330], ["7000", 600], ["+1500", 860]]) c.fillText(t, x, 331);
  // windshield view (rows 384-512)
  const g = c.createLinearGradient(0, 384, 0, 512); g.addColorStop(0, "#4f8fd0"); g.addColorStop(0.55, "#bcd8ef"); g.addColorStop(0.56, "#9aa3ab"); g.addColorStop(1, "#4b4e52"); c.fillStyle = g; c.fillRect(0, 384, 1024, 128);
  c.fillStyle = "#e9eef3"; c.beginPath(); c.moveTo(0, 456); for (let x = 0; x <= 1024; x += 32) c.lineTo(x, 452 - Math.abs(Math.sin(x * 0.011)) * 14 - Math.abs(Math.sin(x * 0.037)) * 6); c.lineTo(1024, 456); c.fill();
  c.fillStyle = "#3d4044"; c.beginPath(); c.moveTo(470, 456); c.lineTo(554, 456); c.lineTo(760, 512); c.lineTo(264, 512); c.fill(); c.strokeStyle = "#f2f2f2"; c.lineWidth = 3; c.setLineDash([12, 10]); c.beginPath(); c.moveTo(512, 458); c.lineTo(512, 512); c.stroke(); c.setLineDash([]); c.strokeStyle = "#ffd23a"; c.lineWidth = 2; c.beginPath(); c.moveTo(380, 512); c.quadraticCurveTo(470, 470, 505, 458); c.stroke();
  return cv;
}
function buildV17(w) {
  const mb = w.mb; const oak = hex("#9a6b42"), loak = hex("#c4925c"), dk = hex("#26282c");
  const plant = (x, y, z) => { mb.cylY(x, z, y, y + 0.55, 0.35, 10, hex("#3a332c"), IN + 12); for (let i = 0; i < 9; i++) { const a = i * 0.7; mb.cb(x + Math.cos(a) * 0.18, y + 0.9 + (i % 3) * 0.22, z + Math.sin(a) * 0.18, 0.28, 0.6, 0.28, hex(["#3e6b4a", "#4f7d3a", "#2f5a36"][i % 3]), IN + 1); } w.col(x - 0.35, z - 0.35, x + 0.35, z + 0.35, y, y + 1.2); };
  // ===== Icelandair Saga Lounge (x -80..-48, z -50..-32, Level 2) =====
  const Y = L2 + 0.02;
  mb.box(-79.7, Y, -32.32, -50.3, Y + 3.9, -32.12, oak, IN + 12);
  for (let x = -79.5; x < -50.5; x += 0.32) mb.box(x, Y, -32.42, x + 0.13, Y + 3.9, -32.32, loak, IN + 12);
  mb.box(-79.98, Y, -49.6, -79.62, Y + 5.6, -32.3, hex("#34302d"), IN + 12);
  for (let i = 0; i < 26; i++) { const z = -49.3 + (i % 13) * 1.32, y = Y + 0.3 + Math.floor(i / 13) * 2.6 + (i % 3) * 0.4; mb.box(-79.64, y, z, -79.58, y + 0.5 + (i % 2) * 0.3, z + 0.9, hex(i % 2 ? "#2a2725" : "#3d3834"), IN + 12); }
  w.solid(-79.62, Y, -44.4, -78.4, Y + 0.32, -38.6, hex("#4a4542"), IN + 12);
  mb.box(-79.62, Y + 0.32, -43.2, -79.5, Y + 1.3, -39.8, hex("#0c0b0a"), IN); mb.box(-79.5, Y + 0.33, -43.0, -79.0, Y + 0.42, -40.0, hex("#ff7a1a"), 8);
  for (let i = 0; i < 3; i++) mb.box(-79.45 + i * 0.12, Y + 0.42, -42.6 + i * 0.4, -79.25 + i * 0.12, Y + 0.56, -40.6 + i * 0.25, hex("#3b2a1c"), IN);
  mb.box(-79.62, Y + 1.5, -44.4, -79.05, Y + 1.66, -38.6, oak, IN + 12); mb.box(-79.62, Y + 1.3, -43.4, -79.45, Y + 1.5, -39.6, hex("#1e1c1a"), IN);
  w.panel("saga17in", () => r9Txt("Saga Lounge", "#2a1d14", "#f2d9a6", 1024, 256, 120, "800", "Icelandair · Velkomin · Welcome"), -79.55, Y + 2.75, -41.5, 4.4, 1.1, "e");
  w.panel("saga17buf", () => r9Txt("Saga Buffet · Hlaðborð", "#2a1d14", "#f2d9a6", 1024, 192, 88, "800", "Skyr · smoked salmon · rye bread · coffee"), -69, Y + 2.7, -32.47, 6.4, 1.2, "n");
  w.solid(-76, Y, -33.6, -62, Y + 0.95, -32.6, oak, IN + 12); mb.box(-76.1, Y + 0.95, -33.7, -61.9, Y + 1.0, -32.5, hex("#ece6da"), IN + 1);
  const foods = ["#f29a7a", "#e8e2d0", "#7a4a2a", "#6fa04a", "#f2d24a", "#c8102e", "#fafafa", "#9a5a3a", "#e8a050", "#4a7a3a"];
  for (let i = 0; i < 10; i++) { const x = -75.4 + i * 1.32; mb.box(x, Y + 1.0, -33.4, x + 0.9, Y + 1.04, -32.8, hex("#cfd3d7"), IN + 19); mb.box(x + 0.08, Y + 1.04, -33.32, x + 0.82, Y + 1.12, -32.88, hex(foods[i]), IN + 1); }
  w.glass.box(-76, Y + 1.36, -33.8, -62, Y + 1.39, -33.1, C.glass, IN + 7); for (const x of [-75.8, -69, -62.2]) mb.box(x - 0.03, Y + 1.0, -33.2, x + 0.03, Y + 1.38, -33.14, hex("#c0c4c8"), IN + 19);
  w.solid(-61.6, Y + 1.0, -33.4, -60.8, Y + 1.62, -32.7, hex("#b8bcc0"), IN + 19); mb.box(-61.3, Y + 1.45, -33.42, -61.15, Y + 1.52, -33.4, hex("#ff3030"), 8); mb.box(-61.05, Y + 1.45, -33.42, -60.9, Y + 1.52, -33.4, hex("#30ff70"), 8);
  w.solid(-60.2, Y, -33.0, -57.9, Y + 2.1, -32.45, hex("#9aa0a6"), IN + 19); mb.box(-60.05, Y + 0.15, -33.03, -58.05, Y + 1.95, -33.0, hex("#cfeaff"), 8);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) mb.box(-59.9 + i * 0.21, Y + 0.25 + r * 0.44, -33.06, -59.8 + i * 0.21, Y + 0.55 + r * 0.44, -33.03, hex(["#2e7d32", "#c62828", "#f9a825", "#1565c0", "#6d4c41"][(i + r) % 5]), 8);
  w.solid(-54.6, Y, -35.3, -50.9, Y + 1.05, -34.5, oak, IN + 12); mb.box(-54.7, Y + 1.05, -35.4, -50.8, Y + 1.1, -34.4, hex("#ece6da"), IN + 1);
  w.panel("saga17desk", () => r9Txt("Saga", "#10306e", "#f2b705", 512, 160, 96, "800"), -52.75, Y + 0.6, -35.32, 1.6, 0.5, "n");
  mb.box(-75, Y + 0.004, -44.6, -55, Y + 0.014, -35.2, hex("#3d4a5e"), IN); mb.box(-74.6, Y + 0.006, -44.2, -55.4, Y + 0.016, -35.6, hex("#4f5f78"), IN);
  const chair = (cx, cz, ry, col) => { mb.withT(mC(mT(cx, Y, cz), mRY(ry)), () => { const c2 = [col[0] * 0.8, col[1] * 0.8, col[2] * 0.8]; mb.cb(0, 0.24, 0, 0.84, 0.3, 0.84, col, IN + 1); mb.cb(0, 0.43, 0.02, 0.7, 0.1, 0.72, c2, IN + 1); mb.cb(0, 0.74, 0.36, 0.84, 0.72, 0.14, col, IN + 1); for (const s of [-1, 1]) mb.cb(s * 0.38, 0.52, 0.03, 0.1, 0.3, 0.78, col, IN + 1); for (const s of [-1, 1]) for (const t of [-1, 1]) mb.cb(s * 0.34, 0.05, t * 0.34, 0.05, 0.1, 0.05, dk, IN); }); w.col(cx - 0.45, cz - 0.45, cx + 0.45, cz + 0.45, Y, Y + 1.1); };
  const cols4 = [hex("#8a8f96"), hex("#2e4a7a"), hex("#c9962e"), hex("#5b6e46"), hex("#7a3b3b")];
  w.saga17 = [];
  const tables = [[-72, -40.5], [-65.5, -40.5], [-59, -40.5], [-69, -36.2], [-62.5, -36.2], [-56, -37.5]];
  tables.forEach(([tx, tz], ti) => { mb.cylY(tx, tz, Y, Y + 0.42, 0.08, 8, dk, IN); mb.cylY(tx, tz, Y + 0.42, Y + 0.47, 0.5, 16, loak, IN + 12); w.col(tx - 0.45, tz - 0.45, tx + 0.45, tz + 0.45, Y, Y + 0.5);
    for (let k = 0; k < 3; k++) { const a = ti * 0.7 + k * 2.094; const cx = tx + Math.cos(a) * 1.25, cz = tz + Math.sin(a) * 1.25; const ry = Math.atan2(cx - tx, cz - tz); chair(cx, cz, ry, cols4[(ti + k) % 5]); w.saga17.push([cx, cz, ry]); }
    mb.box(tx - 0.01, Y + 2.3, tz - 0.01, tx + 0.01, Y + 4.2, tz + 0.01, dk, IN); mb.cylY(tx, tz, Y + 2.0, Y + 2.3, 0.28, 12, hex("#c9a15a"), IN + 1); mb.box(tx - 0.12, Y + 1.94, tz - 0.12, tx + 0.12, Y + 2.0, tz + 0.12, hex("#ffe2a8"), 8);
    mb.box(tx - 0.12, Y + 0.47, tz - 0.08, tx + 0.02, Y + 0.56, tz + 0.06, hex("#f4f4f4"), IN + 1); });
  for (const [x, z] of [[-78.6, -33.4], [-77.6, -47.6], [-50.8, -47.6], [-56.2, -33.3]]) plant(x, Y, z);
  mb.box(-50.32, Y, -31.98, -50.05, Y + 3.25, -31.78, oak, IN + 12); mb.box(-47.95, Y, -31.98, -47.68, Y + 3.25, -31.78, oak, IN + 12); mb.box(-50.32, Y + 3.0, -31.98, -47.68, Y + 3.3, -31.78, oak, IN + 12);
  w.panel("saga17door", () => r9Txt("Saga Lounge ✦", "#10306e", "#f2b705", 1024, 256, 120, "800", "Icelandair · Saga Club & Saga Premium"), -49, Y + 3.95, -31.76, 3.2, 0.8, "s");
  // ===== Fast Track security lane (x -39.4..-34.2, Level 2) =====
  { const lx = -37.6, pur = hex("#5b2a86"), gold = hex("#f2b705");
    mb.box(-39.2, Y + 0.002, 9, -36.0, Y + 0.012, 39.5, pur, IN); for (let z = 10; z < 39; z += 2.2) mb.box(-39.1, Y + 0.014, z, -36.1, Y + 0.018, z + 0.12, gold, IN + 1);
    w.solid(-39.5, Y, 10, -39.25, Y + 1.0, 33, hex("#b9bdc1"), IN + 19); mb.box(-39.55, Y + 0.95, 10, -39.2, Y + 1.02, 33, pur, IN + 1);
    for (const sx of [-1.45, 1.45]) { w.mb.cb(lx + sx, Y + 0.55, 31, 0.3, 1.1, 1.6, hex("#d9dde2"), IN + 19); w.col(lx + sx - 0.15, 30.2, lx + sx + 0.15, 31.8, Y, Y + 1.2); mb.box(lx + sx - 0.16, Y + 1.1, 30.3, lx + sx + 0.16, Y + 1.16, 31.7, pur, 8); }
    const gc = { x0: lx - 1.3, z0: 30.9, x1: lx + 1.3, z1: 31.1, y0: Y, y1: Y + 1.2 }; gc.secGate = true; w.cols.push(gc); mb.box(lx - 1.3, Y + 0.5, 30.97, lx + 1.3, Y + 1.0, 31.03, hex("#d4b8ff"), IN + 7);
    for (const sx of [-1.1, 1.1]) w.solid(lx + sx - 0.15, Y, 20.4, lx + sx + 0.15, Y + 2.3, 21.6, hex("#dfe3e6"), IN + 19); mb.box(lx - 1.25, Y + 2.3, 20.4, lx + 1.25, Y + 2.55, 21.6, pur, IN + 1); mb.cb(lx, Y + 2.45, 21.0, 0.5, 0.05, 0.3, hex("#30ff70"), 8);
    w.solid(-35.7, Y, 12, -34.9, Y + 0.85, 30, hex("#c9ccd0"), IN + 18); w.solid(-35.9, Y, 19, -34.4, Y + 1.9, 23, hex("#e9ebed"), IN + 1); mb.box(-35.92, Y + 0.85, 19.1, -35.9, Y + 1.5, 22.9, hex("#111"), IN);
    for (let k = 0; k < 4; k++) mb.box(-35.6, Y + 0.86, 24 + k * 1.3, -35.0, Y + 0.95, 24.9 + k * 1.3, hex("#6d7278"), IN);
    w.addInter(lx, L2, 21, 1.6, "security", "laneFT", () => "⚡ Fast Track · walk through the scanner", () => { });
    for (const x of [-39.3, -34.45]) mb.box(x - 0.1, Y, 34.4, x + 0.1, Y + 3.5, 34.6, hex("#3a3d42"), IN + 19); mb.box(-39.4, Y + 3.3, 34.4, -34.35, Y + 3.5, 34.6, hex("#3a3d42"), IN + 19);
    w.panel("ft17", () => r9Txt("⚡ FAST TRACK", "#4b1f73", "#ffd23a", 1024, 256, 132, "900", "Hraðleið · Saga Premium · Saga Club · families"), -36.85, Y + 2.75, 34.66, 4.6, 1.15, "s");
    w.panel("ft17b", () => r9Txt("⚡ FAST TRACK", "#4b1f73", "#ffd23a", 1024, 256, 132, "900", "Hraðleið · Priority security"), -36.85, Y + 2.75, 34.34, 4.6, 1.15, "n");
    for (let i = 0; i < 6; i++) { const z = 34 + i * 1.0; mb.cylY(-39.0, z, Y, Y + 0.95, 0.04, 6, hex("#c0c4c8"), IN + 19); mb.cylY(-36.2, z, Y, Y + 0.95, 0.04, 6, hex("#c0c4c8"), IN + 19); } mb.box(-39.02, Y + 0.85, 34, -38.98, Y + 0.92, 39, pur, IN + 1); mb.box(-36.22, Y + 0.85, 34, -36.18, Y + 0.92, 39, pur, IN + 1); }
  // ===== Komur arrivals door opening + bus drop-off floor =====
  for (let i = w.cols.length - 1; i >= 0; i--) { const c = w.cols[i]; if (c.y0 < 1 && c.z0 < -49.9 && c.z1 > -50.6 && c.x0 < 49.4 && c.x1 > 56.2) { w.cols.splice(i, 1); w.cols.push(Object.assign({}, c, { x1: 49.4 })); w.cols.push(Object.assign({}, c, { x0: 56.2 })); } }
  w.floors.push({ x0: 49.5, z0: -60.5, x1: 60.5, z1: -49.9, y0: 0.05, y1: 0.05, ax: 0, name: "Arrivals · Komur bus drop-off" });
  // ===== baggage belt loader at the Icelandair remote stand (aft hold, starboard) =====
  { const A = [251.9, 2.55, -142], B2 = [259.6, 0.75, -142]; const rub = hex("#1c1d20"), wt = hex("#e6e2d6");
    mb.quad([A[0], A[1], -142.45], [B2[0], B2[1], -142.45], [B2[0], B2[1], -141.55], [A[0], A[1], -141.55], rub, 0);
    for (const s of [-0.5, 0.5]) mb.tube([A[0], A[1] + 0.12, -142 + s], [B2[0], B2[1] + 0.12, -142 + s], 0.045, 6, hex("#d0d4d8"), 19);
    mb.quad([A[0], A[1] - 0.15, -142.5], [B2[0], B2[1] - 0.15, -142.5], [B2[0], B2[1], -142.5], [A[0], A[1], -142.5], wt, 1); mb.quad([A[0], A[1], -141.5], [B2[0], B2[1], -141.5], [B2[0], B2[1] - 0.15, -141.5], [A[0], A[1] - 0.15, -141.5], wt, 1);
    mb.box(254, 0.35, -143, 260.6, 0.9, -141, wt, 1); for (const x of [255.5, 258]) mb.tube([x, 0.9, -142], [x, A[1] + (B2[1] - A[1]) * (x - A[0]) / (B2[0] - A[0]) - 0.15, -142], 0.08, 6, hex("#9aa0a6"), 19);
    mb.box(259.8, 0.9, -143, 261.2, 2.2, -141.6, wt, 1); mb.box(259.85, 1.4, -143.02, 261.15, 2.1, -142.98, hex("#26323f"), 1); mb.cb(260.5, 2.3, -142.3, 0.3, 0.12, 0.3, hex("#ff9a00"), 8);
    for (const x of [254.8, 259.6]) for (const z of [-143.05, -140.95]) mb.cb(x, 0.38, z, 0.7, 0.76, 0.3, dk, 0);
    mb.box(251.5, 2.15, -142.75, 251.78, 3.1, -141.25, hex("#14161a"), 0); mb.box(251.55, 3.1, -142.8, 251.75, 3.16, -141.2, hex("#9aa0a6"), 19);
    for (let k = 0; k < 3; k++) buildVehicle(mb, "cart", mT(264.5, 0, -136 + k * 3.6)); buildVehicle(mb, "tug", mC(mT(264.5, 0, -139.8), mRY(0))); }
  // ===== walk-through airliner interior (hidden underground set, reached via Walk Inside Plane) =====
  { const X0 = CAB17.x, Y0 = CAB17.y, Z0 = CAB17.z;
    const B = (x0, y0, z0, x1, y1, z1, col, mat) => mb.box(X0 + x0, Y0 + y0, Z0 + z0, X0 + x1, Y0 + y1, Z0 + z1, col, mat);
    const Bc = (x0, y0, z0, x1, y1, z1, col, mat) => { B(x0, y0, z0, x1, y1, z1, col, mat); w.col(X0 + x0, Z0 + z0, X0 + x1, Z0 + z1, Y0 + y0, Y0 + y1); };
    const Cl = (x0, z0, x1, z1, y0, y1) => w.col(X0 + x0, Z0 + z0, X0 + x1, Z0 + z1, Y0 + y0, Y0 + y1);
    const cream = hex("#ebe7de"), bin = hex("#f2f0ea"), carpet = hex("#22356e"), seatC = hex("#2b3446"), saga = hex("#9aa3ad"), head = hex("#1b3f94"), steel = hex("#c3c8cd"), warm = hex("#fff1d6");
    w.flat(X0 - 1.8, Z0 + 1.5, X0 + 1.8, Z0 + 33.2, Y0, carpet, IN, "Icelandair 737 MAX · cabin"); B(-0.34, 0.001, 4.5, 0.34, 0.006, 33.2, hex("#2d4590"), IN);
    w.flat(X0 - 1.8, Z0 + 33.2, X0 + 1.8, Z0 + 37.6, Y0, hex("#8c9096"), IN, "Rear galley");
    w.flat(X0 - 1.55, Z0 - 2.8, X0 + 1.55, Z0 + 1.5, Y0, hex("#3a3d44"), IN, "Flight deck · cockpit");
    for (const s of [-1, 1]) { B(s < 0 ? -2.0 : 1.8, -0.2, 1.45, s < 0 ? -1.8 : 2.0, 2.45, 37.7, cream, IN + 1); Cl(s < 0 ? -2.0 : 1.76, 1.45, s < 0 ? -1.76 : 2.0, 37.7, 0, 2.4); }
    B(-2.0, 2.25, 1.45, 2.0, 2.45, 37.7, cream, IN + 1); B(-2.0, -0.2, 37.6, 2.0, 2.45, 37.8, cream, IN + 1); Cl(-2, 37.55, 2, 37.8, 0, 2.4); B(-2.0, -0.25, -3.5, 2.0, -0.01, 37.8, hex("#333"), IN);
    for (let z = 4.9; z < 33.0; z += 0.8) for (const s of [-1, 1]) { B(s < 0 ? -1.8 : 1.765, 0.93, z - 0.24, s < 0 ? -1.765 : 1.8, 1.52, z + 0.24, hex("#f6f4ef"), IN + 1); w.panel("win17", v17Win, X0 + s * 1.76, Y0 + 1.22, Z0 + z, 0.3, 0.46, s < 0 ? "e" : "w"); }
    for (const s of [-1, 1]) { const xa = s < 0 ? -1.8 : 1.04, xb = s < 0 ? -1.04 : 1.8; B(xa, 1.62, 4.6, xb, 2.06, 33.1, bin, IN + 1); B(xa, 2.06, 4.6, xb, 2.25, 33.1, cream, IN + 1); B(s < 0 ? -1.06 : 0.98, 1.57, 4.6, s < 0 ? -0.98 : 1.06, 1.62, 33.1, warm, 8);
      for (let z = 4.6; z < 33; z += 1.6) B(s < 0 ? -1.05 : 1.03, 1.65, z, s < 0 ? -1.03 : 1.05, 2.04, z + 0.03, hex("#c9c6bf"), IN);
      for (let z = 5.0, i = 0; z < 33; z += 2.0, i++) B(s < 0 ? -1.02 : 0.96, 2.17, z, s < 0 ? -0.96 : 1.02, 2.25, z + 2.0, hex(i % 2 ? "#7a3bd6" : "#1fd6a0"), 8);
      for (let z = 5.2; z < 33; z += 0.8) B(s < 0 ? -1.6 : 1.3, 1.565, z, s < 0 ? -1.3 : 1.6, 1.575, z + 0.12, hex("#fafafa"), 8); }
    const seat = (sx, sz, wide, col) => { const hw = wide ? 0.27 : 0.215; B(sx - hw, 0.4, sz - 0.24, sx + hw, 0.52, sz + 0.2, col, IN + 1); B(sx - hw, 0.5, sz + 0.18, sx + hw, 1.16, sz + 0.3, col, IN + 1); B(sx - hw + 0.02, 0.96, sz + 0.155, sx + hw - 0.02, 1.15, sz + 0.185, wide ? hex("#f2f2f2") : head, IN + 1); B(sx - 0.1, 0.84, sz + 0.3, sx + 0.1, 0.98, sz + 0.312, hex("#2d5aa8"), 8); B(sx - hw - 0.03, 0.55, sz - 0.18, sx - hw + 0.01, 0.62, sz + 0.2, dk, IN); };
    const leg = (x0, x1, sz) => { B(x0, 0.0, sz - 0.05, x0 + 0.05, 0.4, sz + 0.05, dk, IN); B(x1 - 0.05, 0.0, sz - 0.05, x1, 0.4, sz + 0.05, dk, IN); };
    w.cab17 = [];
    for (let r = 0; r < 3; r++) { const z = 5.3 + r * 1.0; for (const sx of [-1.25, -0.66, 0.66, 1.25]) { seat(sx, z, true, saga); w.cab17.push([sx, z]); } leg(-1.5, -0.4, z); leg(0.4, 1.5, z); }
    for (let r = 0; r < 30; r++) { const z = 8.9 + r * 0.8; for (const sx of [-1.43, -0.97, -0.51, 0.51, 0.97, 1.43]) { seat(sx, z, false, seatC); w.cab17.push([sx, z]); } leg(-1.62, -0.3, z); leg(0.3, 1.62, z); }
    Cl(-1.8, 4.9, -0.37, 7.9, 0, 1.2); Cl(0.37, 4.9, 1.8, 7.9, 0, 1.2); Cl(-1.8, 8.5, -0.37, 32.5, 0, 1.2); Cl(0.37, 8.5, 1.8, 32.5, 0, 1.2);
    for (const s of [-1, 1]) { Bc(s < 0 ? -1.8 : 0.42, 0, 4.38, s < 0 ? -0.42 : 1.8, 2.25, 4.5, hex("#d9d4c8"), IN + 1); B(s < 0 ? -1.8 : 0.42, 0, 8.25, s < 0 ? -1.55 : 0.6, 2.25, 8.32, hex("#3b4f8a"), IN + 1); }
    w.panel("welc17", () => r9Txt("Velkomin um borð", "#10306e", "#ffffff", 1024, 384, 104, "800", "Welcome aboard Icelandair ✈ Hekla Aurora"), X0 - 1.1, Y0 + 1.55, Z0 + 4.51, 1.25, 0.47, "s");
    w.panel("welc17b", () => r9Txt("Saga Premium", "#10306e", "#f2b705", 1024, 384, 120, "800", "Rows 1–3 · Economy rows 4–33 behind"), X0 + 1.1, Y0 + 1.55, Z0 + 4.51, 1.25, 0.47, "s");
    B(-1.81, 0.05, 2.2, -1.74, 1.95, 3.3, hex("#dcdcd8"), IN + 19); B(-1.745, 0.95, 2.6, -1.73, 1.05, 2.9, hex("#9aa0a6"), IN + 19); w.panel("win17", v17Win, X0 - 1.73, Y0 + 1.45, Z0 + 2.75, 0.22, 0.3, "e"); B(-1.75, 2.0, 2.45, -1.72, 2.16, 3.05, hex("#20e070"), 8);
    B(1.74, 0.05, 2.2, 1.81, 1.95, 3.3, hex("#dcdcd8"), IN + 19); B(1.72, 2.0, 2.45, 1.75, 2.16, 3.05, hex("#20e070"), 8);
    Bc(0.6, 0, 3.4, 1.8, 1.0, 4.35, steel, IN + 19); B(0.62, 1.4, 3.4, 1.8, 2.2, 4.35, hex("#dfe2e5"), IN + 1); B(0.95, 1.0, 3.6, 1.35, 1.35, 3.95, hex("#2a2d33"), IN + 19); B(1.0, 1.25, 3.58, 1.06, 1.29, 3.6, hex("#ff3030"), 8);
    for (const s of [-1, 1]) { const xa = s < 0 ? -1.8 : 0.72, xb = s < 0 ? -0.72 : 1.8; Bc(xa, 0, 33.3, xb, 1.02, 37.55, steel, IN + 19); B(xa, 1.45, 33.3, xb, 2.2, 37.55, hex("#dfe2e5"), IN + 1);
      for (let k = 0; k < 4; k++) { const z = 33.5 + k * 1.0; B(s < 0 ? -0.74 : 0.72, 0.08, z, s < 0 ? -0.72 : 0.74, 0.95, z + 0.9, hex("#b0b5ba"), IN + 19); B(s < 0 ? -0.75 : 0.71, 0.45, z + 0.4, s < 0 ? -0.73 : 0.73, 0.55, z + 0.5, hex("#555a60"), IN); }
      for (let k = 0; k < 2; k++) { const z = 33.7 + k * 1.6; B(s < 0 ? -1.2 : 0.8, 1.02, z, s < 0 ? -0.8 : 1.2, 1.4, z + 0.5, hex("#2a2d33"), IN + 19); B(s < 0 ? -0.83 : 0.8, 1.3, z + 0.1, s < 0 ? -0.8 : 0.83, 1.34, z + 0.16, hex(k ? "#30ff70" : "#ff3030"), 8); } }
    Bc(0.24, 0.04, 34.6, 0.66, 1.03, 35.5, hex("#c9ced3"), IN + 19); B(0.235, 0.6, 34.6, 0.665, 0.72, 35.5, head, IN + 1);
    for (const s of [-1, 1]) { B(s < 0 ? -0.7 : 0.05, 0.02, 37.5, s < 0 ? -0.05 : 0.7, 2.0, 37.56, hex("#d2d4d6"), IN + 19); B(s < 0 ? -0.5 : 0.25, 1.75, 37.48, s < 0 ? -0.25 : 0.5, 1.85, 37.5, hex(s < 0 ? "#30ff70" : "#ff3030"), 8); }
    w.panel("wc17", () => r9Txt("WC · Salerni", "#1b1d22", "#ffffff", 512, 128, 64, "800"), X0, Y0 + 2.08, Z0 + 37.47, 0.9, 0.22, "n");
    for (const s of [-1, 1]) Bc(s < 0 ? -1.8 : 0.45, 0, 1.45, s < 0 ? -0.45 : 1.8, 2.25, 1.55, hex("#d9d4c8"), IN + 1); B(-0.45, 1.98, 1.45, 0.45, 2.25, 1.55, hex("#d9d4c8"), IN + 1); B(0.45, 0.02, 0.55, 0.51, 1.98, 1.45, hex("#c7c9cc"), IN + 19);
    for (const s of [-1, 1]) { B(s < 0 ? -1.75 : 1.55, -0.1, -0.6, s < 0 ? -1.55 : 1.75, 2.35, 1.45, hex("#5a5e66"), IN + 1); Cl(s < 0 ? -1.8 : 1.5, -3, s < 0 ? -1.5 : 1.8, 1.45, 0, 2.4);
      mb.quad([X0 + s * 1.55, Y0 - 0.1, Z0 - 0.6], [X0 + s * 1.15, Y0 - 0.1, Z0 - 2.95], [X0 + s * 1.15, Y0 + 2.35, Z0 - 2.95], [X0 + s * 1.55, Y0 + 2.35, Z0 - 0.6], hex("#5a5e66"), IN + 1); Cl(s < 0 ? -1.6 : 1.2, -3, s < 0 ? -1.2 : 1.6, -0.6, 0, 2.4); }
    B(-1.75, 2.2, -3.4, 1.75, 2.4, 1.45, hex("#4a4e55"), IN + 1); B(-1.3, 0.5, -3.45, 1.3, 2.3, -3.2, dk, IN); Cl(-1.6, -3.5, 1.6, -2.75, 0, 2.4);
    B(-0.62, 2.04, -2.65, 0.62, 2.2, -0.85, hex("#3c4047"), IN + 1); { const rr = rnd(1717); for (let i = 0; i < 64; i++) { const x = -0.56 + rr() * 1.12, z = -2.6 + rr() * 1.7; B(x, 2.025, z, x + 0.03, 2.04, z + 0.02, hex(["#ffffff", "#ffb000", "#30ff70", "#ffffff", "#40c8ff"][i % 5]), 8); } }
    Bc(-1.28, 0.5, -2.78, 1.28, 1.5, -2.56, hex("#2c2f35"), IN + 1);
    w.panel("ck17", v17Cockpit, X0, Y0 + 1.06, Z0 - 2.552, 2.3, 0.575, "s", false, [1, 1, 1], [0, 0.5, 1, 1]);
    B(-1.32, 1.5, -2.9, 1.32, 1.62, -2.3, hex("#1c1e22"), IN); w.panel("ck17", v17Cockpit, X0, Y0 + 1.56, Z0 - 2.295, 1.6, 0.1, "s", false, [1, 1, 1], [0, 0.29, 1, 0.414]);
    { const e = w.addTex("ck17", v17Cockpit, false); e.mb.quad([X0 - 1.12, Y0 + 1.62, Z0 - 2.88], [X0 + 1.12, Y0 + 1.62, Z0 - 2.88], [X0 + 1.02, Y0 + 2.18, Z0 - 3.18], [X0 - 1.02, Y0 + 2.18, Z0 - 3.18], [1, 1, 1], 9, [0, 0, 1, 0.25]);
      for (const s of [-1, 1]) e.mb.quad([X0 + s * 1.17, Y0 + 1.25, Z0 - 2.6], [X0 + s * 1.45, Y0 + 1.25, Z0 - 1.2], [X0 + s * 1.45, Y0 + 1.95, Z0 - 1.2], [X0 + s * 1.17, Y0 + 1.95, Z0 - 2.6], [1, 1, 1], 9, s < 0 ? [0, 0, 0.22, 0.25] : [0.78, 0, 1, 0.25]); }
    for (const x of [-1.12, -0.04, 1.08]) B(x, 1.6, -3.2, x + 0.08, 2.2, -2.86, dk, IN); for (const s of [-1, 1]) B(s * 1.2 - 0.04, 1.2, -2.7, s * 1.2 + 0.04, 2.0, -2.5, dk, IN);
    Bc(-0.26, 0, -2.45, 0.26, 0.82, -0.9, hex("#2c2f35"), IN + 1); for (const x of [-0.1, 0.06]) { B(x, 0.82, -1.95, x + 0.05, 1.02, -1.85, hex("#c3c8cd"), IN + 19); B(x - 0.02, 1.0, -1.97, x + 0.07, 1.06, -1.83, hex("#111"), IN); } for (let i = 0; i < 14; i++) B(-0.2 + (i % 7) * 0.06, 0.821, -1.6 + Math.floor(i / 7) * 0.3, -0.17 + (i % 7) * 0.06, 0.83, -1.55 + Math.floor(i / 7) * 0.3, hex(i % 3 ? "#30ff70" : "#ffb000"), 8);
    for (const sx of [-0.62, 0.62]) { Bc(sx - 0.3, 0, -1.25, sx + 0.3, 0.5, -0.62, hex("#26282c"), IN); B(sx - 0.28, 0.5, -1.22, sx + 0.28, 0.6, -0.65, hex("#d8cfc0"), IN + 1); Bc(sx - 0.3, 0.5, -0.66, sx + 0.3, 1.38, -0.5, hex("#d8cfc0"), IN + 1); B(sx - 0.18, 1.38, -0.62, sx + 0.18, 1.55, -0.52, hex("#26282c"), IN + 1);
      B(sx - 0.05, 0, -1.85, sx + 0.05, 0.8, -1.75, dk, IN); B(sx - 0.2, 0.8, -1.84, sx + 0.2, 0.87, -1.74, dk, IN); B(sx - 0.2, 0.87, -1.84, sx - 0.15, 1.0, -1.74, dk, IN); B(sx + 0.15, 0.87, -1.84, sx + 0.2, 1.0, -1.74, dk, IN); }
  }
  // ===== step-aboard points at every jet bridge =====
  for (const g of w.gates) { if (g.kind !== "bridge") continue; const id = g.id; w.addInter(g.door[0], g.door[1], g.door[2], 2.6, "board17", "board" + id, () => "✈️ Step aboard · walk inside the plane (" + id + ")", () => { const k = (window).__kef; if (k && k.V17) k.V17.walkPlane(id); }); }
  w.areas.push({ name: "On board · Icelandair 737 MAX", x0: CAB17.x - 2.2, z0: CAB17.z - 3.2, x1: CAB17.x + 2.2, z1: CAB17.z + 38, y: 0 });
}


// ===================== v18: brighter Arrivals, Arrivals Duty Free, customs channels, car rental, Kaffitár, Flybus curb =====================
function buildV18(w) {
  const mb = w.mb; const dk = hex("#1c1d20"), steel = hex("#a9aeb4"), basalt = hex("#3a3b3e"), warm = hex("#fff1d6"), wood = hex("#a77b50");
  const txt = (id, t, bg, fg, x, y, z, wd, ht, face, sub, fs) => w.panel(id, () => r9Txt(t, bg, fg, 1024, 192, fs || 100, "800", sub || ""), x, y, z, wd, ht, face);
  // warm ceiling light panels across baggage reclaim + arrivals hall
  for (let x = 26; x <= 78; x += 8) for (let z = -46; z <= 36; z += 7) { if (z > -14 && z < -10) continue; mb.box(x - 1.3, L1C - 0.07, z - 0.28, x + 1.3, L1C - 0.03, z + 0.28, warm, IN + 8); }
  // basalt-clad timber pillars with glowing capitals
  for (const x of [28, 48, 70]) for (const z of [-44, -32, -20]) { if (x === 48 && z === -20) continue; mb.box(x - 0.72, 0, z - 0.72, x + 0.72, 1.15, z + 0.72, basalt, IN + 12); mb.box(x - 0.68, L1C - 0.62, z - 0.68, x + 0.68, L1C - 0.52, z + 0.68, warm, IN + 8); }
  // bigger rounded carousels + overhead belt monitors
  for (const [bx, num, fl] of [[36, "3", "FI 614 · New York JFK"], [60, "4", "FI 205 · Copenhagen"]]) {
    for (const z of [-44, -22]) { mb.cylY(bx, z, 0, 0.5, 2.2, 28, hex("#55585c"), IN + 19); mb.cylY(bx, z, 0.5, 0.62, 2.5, 28, hex("#2a2b2d"), IN + 18); mb.cylY(bx, z, 0.62, 1.3, 0.6, 16, hex("#8d9196"), IN + 19); }
    mb.cb(bx, 4.35, -33, 3.6, 1.15, 0.14, dk, IN + 1); mb.cb(bx, 5.0, -33, 0.08, 0.95, 0.08, steel, IN + 19);
    txt("v18mon" + num, "Belt " + num + " · " + fl, "#0b1b3a", "#ffd23a", bx, 4.35, -32.92, 3.4, 1.05, "s", "Bags arriving now · Töskur að koma", 84);
    txt("v18monb" + num, "Belt " + num + " · " + fl, "#0b1b3a", "#ffd23a", bx, 4.35, -33.08, 3.4, 1.05, "n", "Bags arriving now · Töskur að koma", 84);
  }
  // ---- Arrivals Duty Free inside baggage reclaim (east side) ----
  { const rd = rnd(1818); const PC = ["#c8102e", "#1f4f9a", "#f2c200", "#2f7a3a", "#e0218a", "#ffffff", "#6b3a1e", "#111111", "#7fb2d6", "#d9a441"];
    mb.box(72.4, 0.02, -47, 79.6, 0.045, -25, hex("#d8c7a8"), IN + 3);
    mb.box(72.2, 3.55, -47, 72.45, 3.75, -25, hex("#c8102e"), IN + 8);
    mb.box(72.2, 3.6, -40.6, 72.35, 5.3, -31.4, dk, IN + 1);
    txt("v18df", "Arrivals Duty Free", "#c8102e", "#ffffff", 72.15, 4.45, -36, 9, 1.65, "w", "Fríhöfnin · Komuverslun · Tax-free on arrival", 110);
    const shelf = (x0, x1, z0, z1, faces) => { w.solid(x0, 0, z0, x1, 1.75, z1, hex("#3b2a1e"), IN + 3); mb.box(x0 - 0.02, 1.75, z0, x1 + 0.02, 1.82, z1, warm, IN + 8);
      for (const y of [0.45, 0.9, 1.35]) { mb.box(x0 - 0.12, y - 0.04, z0, x1 + 0.12, y, z1, warm, IN + 8); for (const fx of faces) for (let z = z0 + 0.3; z < z1 - 0.2; z += 0.42) { const c = hex(PC[Math.floor(rd() * PC.length)]); const hh = 0.18 + rd() * 0.2; mb.cb(fx, y + hh / 2, z, 0.2, hh, 0.26, c, IN + 1); } } };
    shelf(79.0, 79.7, -46, -26, [78.9]); shelf(75.4, 76.4, -44, -30, [75.3, 76.5]);
    for (const z of [-28.8, -26.4]) { w.solid(72.9, 0, z, 74.3, 1.05, z + 1.7, hex("#f0ece4"), IN + 1); mb.cb(73.6, 1.3, z + 0.85, 0.06, 0.32, 0.45, dk, IN + 1); mb.box(72.9, 1.05, z, 74.3, 1.08, z + 1.7, hex("#c8102e"), IN + 1); }
    txt("v18dfs", "Sælgæti · Snyrtivörur · Áfengi", "#141619", "#ffffff", 79.5, 2.6, -36, 6, 0.9, "w", "Chocolate · Cosmetics · Wine & spirits", 90); }
  // ---- customs red & green channels with glowing overhead signs + booths ----
  for (const [x, id, t, bg, sub] of [[48, "v18cg", "● Nothing to declare", "#14833f", "Customs · Tollur · Ekkert að tollskylda"], [33, "v18cr", "● Goods to declare", "#b3121f", "Customs · Tollur · Tollskyldur varningur"]]) {
    mb.cb(x, 3.75, -14.2, 6.4, 1.0, 0.25, hex(bg), IN + 8); txt(id, t, bg, "#ffffff", x, 3.75, -14.36, 6.2, 0.95, "n", sub, 96);
    for (const s of [-2.6, 2.6]) mb.cb(x + s, 4.75, -14.2, 0.06, 1.0, 0.06, steel, IN + 19); }
  w.solid(31.4, 0, -17.2, 34.6, 0.95, -15.8, steel, IN + 19);
  for (const [x0, x1] of [[36.6, 39.4], [55, 58]]) { w.solid(x0, 0, -17.6, x1, 1.15, -15.4, hex("#2a3550"), IN + 1); mb.box(x0, 1.15, -17.6, x1, 2.2, -17.5, hex("#9fd0ea"), IN + 7); mb.box(x0, 2.2, -17.7, x1, 2.45, -15.3, hex("#1c2a6e"), IN + 1); }
  txt("v18cb", "Tollgæsla · Customs", "#1c2a6e", "#ffffff", 38, 2.9, -17.75, 2.8, 0.5, "n", "", 120);
  // ---- arrivals hall: car rental desks ----
  [["Blue Car Rental", "#1d5bd8", "#ffffff", "Bílaleiga · 4x4 & campers"], ["Avis", "#d4002a", "#ffffff", "Bílaleiga · Car rental"], ["Hertz", "#ffcc00", "#111111", "Bílaleiga · Car rental"]].forEach(([nm, bg, fg, sub], i) => { const x = 58.5 + i * 7.5;
    w.solid(x - 3.2, 0, 9.6, x + 3.2, 1.08, 10.7, hex(bg), IN + 1); mb.box(x - 3.3, 1.08, 9.5, x + 3.3, 1.14, 10.8, hex("#efede8"), IN + 19); mb.box(x - 3.3, 0, 11.4, x + 3.3, 3.6, 11.7, hex("#2a2c30"), IN + 1);
    txt("v18car" + i, nm, bg, fg, x, 2.75, 11.38, 6.2, 1.25, "n", sub, 110); for (const s of [-1.5, 1.5]) mb.cb(x + s, 1.36, 10.25, 0.5, 0.32, 0.04, dk, IN + 1); });
  mb.cb(66, 4.55, 8.67, 7.2, 1.3, 0.1, dk, IN + 1); txt("v18carh", "Car Rental · Bílaleiga", "#141619", "#ffffff", 66, 4.55, 8.6, 7, 1.2, "n", "Blue Car Rental · Avis · Hertz · shuttle to the lots", 96);
  // ---- Kaffitár café ----
  mb.box(61.5, 0, -11.7, 72.5, 3.4, -11.5, hex("#3b2a1e"), IN + 3);
  txt("v18kaffi", "Kaffitár · Café", "#3b2a1e", "#f6e7c8", 67, 2.6, -11.45, 7, 1.3, "s", "Kaffi · Kanilsnúðar · Pönnukökur · Coffee & pastries", 110);
  w.solid(62.5, 0, -9.4, 71.5, 1.05, -8.4, hex("#6b4a2e"), IN + 3); mb.box(62.4, 1.05, -9.5, 71.6, 1.11, -8.3, hex("#e8e4dc"), IN + 19); mb.box(65, 1.11, -9.3, 68, 1.5, -8.5, hex("#bfe3f0"), IN + 7);
  for (let i = 0; i < 6; i++) mb.cb(65.4 + i * 0.5, 1.2, -8.9, 0.32, 0.1, 0.32, hex(["#c98a4a", "#e8c07a", "#8a4a2a"][i % 3]), IN + 1);
  mb.cb(63.5, 1.4, -10.6, 1.2, 0.6, 0.6, steel, IN + 19); mb.cb(70.5, 1.3, -10.7, 1.4, 0.4, 0.5, hex("#c8102e"), IN + 1);
  for (const x of [64, 67, 70]) { mb.cylY(x, -8.9, 3.2, 3.5, 0.25, 12, warm, IN + 8); mb.cb(x, 4.5, -8.9, 0.03, 2.0, 0.03, dk, IN + 1); }
  for (const [x, z] of [[63, -5.6], [66.5, -5], [70, -5.6], [73.5, -5]]) { mb.cylY(x, z, 0, 0.74, 0.06, 8, steel, IN + 19); mb.cylY(x, z, 0.74, 0.78, 0.5, 16, wood, IN + 3);
    for (const s of [-1, 1]) { mb.cb(x + s * 0.75, 0.45, z, 0.42, 0.06, 0.42, hex("#2a2c30"), IN + 1); mb.cb(x + s * 0.95, 0.72, z, 0.06, 0.5, 0.42, hex("#2a2c30"), IN + 1); } }
  // ---- wide exit to the Flybus curb ----
  mb.cb(49, 4.6, 39.55, 7.2, 1.3, 0.1, dk, IN + 1); txt("v18exit", "Exit · Útgangur → Flybus · Taxi", "#13204a", "#ffffff", 49, 4.6, 39.48, 7, 1.2, "n", "Rútur · Leigubílar · Bílaleiga shuttles", 96);
  mb.cb(49, 1.6, 45.3, 0.12, 3.2, 0.12, steel, 19); mb.cb(49, 3.3, 45.3, 5.4, 1.1, 0.12, dk, 1); txt("v18fbs", "Flybus · Airport Direct", "#0b3d91", "#ffffff", 49, 3.3, 45.22, 5.2, 1.0, "n", "Reykjavík BSÍ · 45 min", 100);
  // ---- Komur bus drop-off: lit canopy & benches ----
  for (const z of [-58, -54]) mb.box(50, 3.93, z - 0.15, 60, 3.99, z + 0.15, warm, 8);
  for (const z of [-58.5, -53.5]) { mb.box(58.4, 0.42, z - 0.9, 58.9, 0.5, z + 0.9, wood, 3); mb.box(58.8, 0.5, z - 0.9, 58.9, 0.95, z + 0.9, wood, 3); }
}
function buildV16(w) {
  const mb = w.mb; const dkf = hex("#2a2c30"), gl7 = hex("#9fd0ea"), steel = hex("#a9aeb4");
  const plant = (x, y, z) => { mb.cylY(x, z, y, y + 0.6, 0.4, 10, hex("#2f3236"), IN + 1); for (let i = 0; i < 9; i++) { const a = i * 0.7; mb.cb(x + Math.cos(a) * 0.2, y + 0.95 + (i % 3) * 0.2, z + Math.sin(a) * 0.2, 0.3, 0.6, 0.3, hex(["#3e6b4a", "#4f7d3a", "#2f5a36"][i % 3]), IN + 1); } w.col(x - 0.4, z - 0.4, x + 0.4, z + 0.4, y, y + 1.2); };
  // Arrivals entrance doors on the airside (north) wall of baggage reclaim
  mb.box(49.1, 0, -49.96, 56.5, 3.55, -49.82, dkf, IN); mb.box(49.4, 0.04, -49.84, 52.7, 3.2, -49.76, gl7, IN + 7); mb.box(52.9, 0.04, -49.84, 56.2, 3.2, -49.76, gl7, IN + 7); mb.box(52.72, 0.04, -49.86, 52.88, 3.2, -49.74, dkf, IN);
  mb.box(49.4, 3.25, -49.8, 56.2, 3.4, -49.72, hex("#3ddc84"), 8);
  w.panel("v16arr", () => r9Txt("Arrivals · Komur", "#13204a", "#ffffff", 1024, 256, 118, "800", "From gates & buses · Frá hliðum og rútum"), 52.8, 4.2, -49.7, 6.4, 1.6, "s");
  w.panel("v16recl", () => r9Txt("↓ Baggage Reclaim · Farangursafhending", "#141619", "#ffd23a", 1024, 192, 84, "800", "Belts 1–6 · then Customs · Tollur →"), 53.4, 4.35, -41, 6.8, 1.25, "s");
  w.panel("v16recl2", () => r9Txt("Customs · Tollur  ↓", "#141619", "#ffffff", 1024, 192, 96, "800", "Green: nothing to declare · Red: goods to declare"), 50, 4.35, -24, 6.8, 1.25, "s");
  mb.box(53.4 - 3.5, 4.98, -41.05, 53.4 + 3.5, 5.25, -40.95, dkf, IN); mb.box(50 - 3.5, 4.98, -24.05, 50 + 3.5, 5.25, -23.95, dkf, IN);
  plant(50.6, 0, -48.6); plant(59.4, 0, -48.6);
  // green / red channel guide lines on the floor
  const gl = hex("#1c9a4a"), rd = hex("#c8102e");
  mb.box(54.6, 0.012, -48.5, 55.2, 0.03, -36, gl, IN + 1); mb.box(53.4, 0.012, -36, 54.0, 0.03, -18, gl, IN + 1); mb.box(47.7, 0.012, -18, 54.0, 0.03, -17.4, gl, IN + 1); mb.box(47.7, 0.012, -17.4, 48.3, 0.03, -12.4, gl, IN + 1);
  mb.box(44.2, 0.012, -14.5, 51.8, 0.03, -12.4, gl, IN + 1); mb.box(30, 0.012, -14.5, 36, 0.03, -12.4, rd, IN + 1);
  // trolleys by the entrance
  for (let i = 0; i < 5; i++) r8Trolley(w, 61.5 + i * 0.75, -47.6, 0, 0);
  // outside: bus drop-off canopy + entrance sign facing the apron
  mb.box(49.5, 4.0, -60.5, 60.5, 4.25, -50.1, hex("#d9dcdf"), 1); for (const x of [50, 60]) for (const z of [-60, -55]) mb.cylY(x, z, 0, 4.0, 0.14, 8, steel, 19);
  mb.box(49.5, 0.02, -60.5, 60.5, 0.05, -50.1, hex("#8a8f96"), 1); for (let i = 0; i < 6; i++) mb.box(50.5 + i * 1.8, 0.05, -59.5, 51.3 + i * 1.8, 0.07, -57.5, hex("#f2f2f2"), 1);
  w.panel("v16arrout", () => r9Txt("Arrivals Entrance · Komur", "#13204a", "#ffffff", 1024, 256, 110, "800", "Bus drop-off · Rútustæði"), 55, 4.9, -50.25, 7.5, 1.8, "n");
  mb.box(51.5, 0, -50.3, 58.5, 3.6, -50.12, gl7, 7);
  // pier: arrivals corridor signs (to Level 1 baggage reclaim)
  for (const z of [-95, -140]) { w.panel("v16pier" + z, () => r9Txt("Arrivals · Komur ↓", "#ffd23a", "#141619", 1024, 192, 100, "800", "Baggage reclaim · Farangur · Level 1"), -40, L2 + 3.3, z, 6, 1.12, "s"); w.panel("v16pierb" + z, () => r9Txt("Arrivals · Komur ↓", "#ffd23a", "#141619", 1024, 192, 100, "800", "Baggage reclaim · Farangur · Level 1"), -40, L2 + 3.3, z - 0.06, 6, 1.12, "n"); }
  // apron ground equipment at remote stands: belt loaders, tugs, carts with ULD containers, GPUs, cones
  for (const [x, z] of [[200, -150], [250, -150], [150, -220], [210, -230], [-150, -260], [-220, -110]]) {
    buildVehicle(mb, "belt", mC(mT(x + 4.4, 0, z - 9), mRY(-0.25))); buildVehicle(mb, "tug", mC(mT(x + 11, 0, z - 14), mRY(0.3)));
    for (let k = 0; k < 3; k++) { const cx = x + 12 + k * 0.3, cz = z - 7 + k * 3.6; buildVehicle(mb, "cart", mC(mT(cx, 0, cz), mRY(0.08))); }
    for (let k = 0; k < 4; k++) mb.box(x - 14 + k * 1.9, 0, z + 14, x - 12.4 + k * 1.9, 1.6, z + 15.6, hex(k % 2 ? "#b9bec4" : "#9aa0a7"), 19);
    mb.cb(x - 6, 0.7, z - 18, 1.4, 1.2, 2.4, hex("#f5c518"), 1);
  }
  // more life by the bridge gates & lounge windows: extra cones and a row of baggage carts along the service road
  for (let i = 0; i < 10; i++) buildVehicle(mb, "cart", mC(mT(-20 + i * 9, 0, -62), mRY(Math.PI / 2)));
}
function terrainH(x        , z        )         {
  const c1 = z - (-2300 + 260 * Math.sin(x / 700) + 140 * Math.sin(x / 230 + 1));
  const c2 = x - (-2900 + 300 * Math.sin(z / 800) + 120 * Math.sin(z / 260));
  const c3 = Math.max(2950 + 260 * Math.sin(z / 500) - x, z + 300);
  const coast = Math.min(c1, c2, c3);
  let h = coast < 0 ? -8 + coast * 0.01 : Math.min(coast / 60, 1) * (1.2 + 4 * fbm2(x / 700, z / 700)) - 0.4;
  const ax = Math.max(0, -1700 - x, x - 3300), az = Math.max(0, -1300 - z, z - 3400); const ad = Math.hypot(ax, az);
  const flat = Math.min(1, ad / 400); h = h * flat + -0.9 * (1 - flat);
  const far = Math.max(0, Math.hypot(x - 1500, z - 9000) - 2500); h += Math.min(1, far / 3000) * 0; 
  const south = Math.max(0, z - 5200); h += Math.min(1, south / 4000) * 330 * Math.pow(fbm2(x / 1800 + 4, z / 1800), 1.6) * 1.5;
  const cr = Math.hypot(x + 3000, z - 6500); if (cr < 900) h += (1 - cr / 900) * 140 - (cr < 220 ? (1 - cr / 220) * 60 : 0);
  return h;
}
function buildOutside(w       , rng              ) {
  const mb = w.mb;
  // sea
  mb.quad([-40000, -1.2, 40000], [40000, -1.2, 40000], [40000, -1.2, -40000], [-40000, -1.2, -40000], [1, 1, 1], 6);
  // terrain grid
  const S = 200, NX = 130, NZ = 130, OX = -13000, OZ = -12000;
  const H           = []; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) H.push(terrainH(OX + i * S, OZ + j * S));
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const x0 = OX + i * S, z0 = OZ + j * S, x1 = x0 + S, z1 = z0 + S; const h00 = H[j * (NX + 1) + i], h10 = H[j * (NX + 1) + i + 1], h01 = H[(j + 1) * (NX + 1) + i], h11 = H[(j + 1) * (NX + 1) + i + 1];
    if (h00 < -1.5 && h10 < -1.5 && h01 < -1.5 && h11 < -1.5) continue;
    mb.quad([x0, h01, z1], [x1, h11, z1], [x1, h10, z0], [x0, h00, z0], [1, 1, 1], 5);
  }
  // near-airport detailed lava/moss ground (flat) to avoid seams
  mb.quad([-1600, -0.25, 3300], [3200, -0.25, 3300], [3200, -0.25, -1200], [-1600, -0.25, -1200], [1, 1, 1], 5);
  // apron + taxiways
  const asp = (x0        , z0        , x1        , z1        , y = 0.0) => mb.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], C.asph, 4);
  asp(-290, -300, 310, -50); asp(80, -50, 310, 10); asp(-290, -50, -80, -10);
  asp(280, -292, RW1.x + 10, -268, 0.01); asp(RW1.x - 122, -292, RW1.x - 98, RW1.zS, 0.01); asp(RW2.xW, RW2.z - 122, RW1.x - 98, RW2.z - 98, 0.01);
  for (let z = -200; z < RW1.zS; z += 600) asp(RW1.x - 110, z, RW1.x - 30, z + 23, 0.02);
  // de-icing pad
  asp(320, -340, 420, -300, 0.01);
  // taxi centre lines (yellow)
  const yl = hex("#d9a61a"); const line = (ax        , az        , bx        , bz        , y = 0.03) => { const dx = bx - ax, dz = bz - az; const L = Math.hypot(dx, dz) || 1; const nx = -dz / L * 0.15, nz = dx / L * 0.15; mb.quad([ax - nx, y, az - nz], [bx - nx, y, bz - nz], [bx + nx, y, bz + nz], [ax + nx, y, az + nz], yl, 0); };
  line(-280, -280, 300, -280); line(300, -280, RW1.x, -280); line(RW1.x - 110, -280, RW1.x - 110, RW1.zS); line(RW2.xW, RW2.z - 110, RW1.x - 110, RW2.z - 110); line(300, -280, 300, 0);
  line(-270, -280, -270, -60);
  // runways
  const rw = (a    , b    , c    , d    , L        ) => { mb.tri(a, b, c, [1, 1, 1], 11, [0, -30], [0, 30], [L, 30]); mb.tri(a, c, d, [1, 1, 1], 11, [0, -30], [L, 30], [L, -30]); };
  rw([RW1.x - 30, 0.06, RW1.zS], [RW1.x + 30, 0.06, RW1.zS], [RW1.x + 30, 0.06, RW1.zN], [RW1.x - 30, 0.06, RW1.zN], 3054);
  rw([RW2.xW, 0.07, RW2.z - 30], [RW2.xW, 0.07, RW2.z + 30], [RW2.xE, 0.07, RW2.z + 30], [RW2.xE, 0.07, RW2.z - 30], 3065);
  // runway designators
  const des = (txt        , cx        , cz        , face        ) => { const e = w.addTex("rw" + txt, () => drawSign("num", txt), true); mb.withT(mC(mT(cx, 0.11, cz), mRY(face)), () => { const t = mb.t; void t; }); const ca = Math.cos(face), sa = Math.sin(face); const P = (x        , z        )     => [cx + ca * x + sa * z, 0.11, cz - sa * x + ca * z]; e.mb.quad(P(-9, 9), P(9, 9), P(9, -9), P(-9, -9), [1, 1, 1], 14); };
  des("01", RW1.x, RW1.zS - 60, 0); des("19", RW1.x, RW1.zN + 60, Math.PI); des("10", RW2.xW + 60, RW2.z, -Math.PI / 2); des("28", RW2.xE - 60, RW2.z, Math.PI / 2);
  // runway lights
  for (let z = RW1.zN; z <= RW1.zS; z += 60) for (const s of [-31, 31]) w.light([RW1.x + s, 0.4, z], [1, 0.95, 0.85], 26, 0);
  for (let x = RW2.xW; x <= RW2.xE; x += 60) for (const s of [-31, 31]) w.light([x, 0.4, RW2.z + s], [1, 0.95, 0.85], 26, 0);
  for (let s = -28; s <= 28; s += 4) { w.light([RW1.x + s, 0.4, RW1.zS + 1], [0.2, 1, 0.3], 26, 1); w.light([RW1.x + s, 0.4, RW1.zN - 1], [0.2, 1, 0.3], 26, 1); w.light([RW2.xW - 1, 0.4, RW2.z + s], [0.2, 1, 0.3], 26, 1); w.light([RW2.xE + 1, 0.4, RW2.z + s], [0.2, 1, 0.3], 26, 1); }
  const appr = (x        , z        , dx        , dz        ) => { for (let i = 1; i <= 30; i++) { const px = x + dx * i * 30, pz = z + dz * i * 30; const y = 0.5 + i * 0.25; w.light([px, y, pz], [1, 1, 1], 34, 5); w.lights[w.lights.length - 1].ph = i / 30; mb.cb(px, y / 2, pz, 0.3, y, 0.3, hex("#c8c8c8"), 0); if (i === 10) for (let s = -15; s <= 15; s += 3) w.light([px + dz * s, y, pz + dx * s], [1, 1, 1], 28, 0); } };
  appr(RW1.x, RW1.zS, 0, 1); appr(RW1.x, RW1.zN, 0, -1); appr(RW2.xW, RW2.z, -1, 0); appr(RW2.xE, RW2.z, 1, 0);
  for (let x = 280; x < RW1.x; x += 50) { w.light([x, 0.3, -293], [0.2, 0.4, 1], 20, 0); w.light([x, 0.3, -267], [0.2, 0.4, 1], 20, 0); }
  for (let z = -280; z < RW1.zS; z += 50) { w.light([RW1.x - 123, 0.3, z], [0.2, 0.4, 1], 20, 0); w.light([RW1.x - 97, 0.3, z], [0.2, 0.4, 1], 20, 0); }
  // PAPI
  for (let i = 0; i < 4; i++) { w.light([RW1.x - 45 - i * 9, 0.8, RW1.zS - 300], i < 2 ? [1, 1, 1] : [1, 0.1, 0.1], 30, 1); w.light([RW1.x + 45 + i * 9, 0.8, RW1.zN + 300], i < 2 ? [1, 1, 1] : [1, 0.1, 0.1], 30, 1); }
  // apron masts
  for (const [x, z] of [[-200, -120], [-120, -260], [60, -260], [150, -120], [250, -260], [250, -40], [-260, -40], [40, -140], [-140, -180]]              ) { mb.tube([x, 0, z], [x, 28, z], 0.4, 8, hex("#9aa1a8"), 19); mb.cb(x, 28.5, z, 4, 1, 1.2, hex("#5a5e63"), 19); for (const o of [-1.4, 0, 1.4]) w.light([x + o, 28, z + 0.7], [1, 0.85, 0.6], 140, 0); }
  // stand markings + VDGS + numbers
  for (const g of w.gates) { if (g.kind !== "bridge") continue; const [px, , pz] = g.planeAt; const dx = Math.sign(g.door[0] - px) * (Math.abs(g.door[0] - px) > 8 ? 1 : 0), dz = Math.sign(g.door[2] - pz) * (Math.abs(g.door[2] - pz) > 8 ? 1 : 0); line(px - dx * 40, pz - dz * 40, px + dx * 26, pz + dz * 26); const e = w.addTex("st" + g.id, () => drawSign("ynum", g.id.replace("A", "").replace("C", "")), true); const cx = px - dx * 32, cz = pz - dz * 32; e.mb.quad([cx - 3, 0.04, cz + 1.5], [cx + 3, 0.04, cz + 1.5], [cx + 3, 0.04, cz - 1.5], [cx - 3, 0.04, cz - 1.5], [1, 1, 1], 14);
    const vx = px + dx * 30, vz = pz + dz * 30; const face = dx > 0 ? "w" : dx < 0 ? "e" : dz > 0 ? "n" : "s"; mb.cb(vx, 8.5, vz, 1.6, 2.2, 1.6, hex("#202020"), 1); w.panel("vdgs", () => drawSign("vdgs", "A21N"), vx + (face === "e" ? 0.82 : face === "w" ? -0.82 : 0), 8.5, vz + (face === "s" ? 0.82 : face === "n" ? -0.82 : 0), 1.3, 1.3, face); }
  // planes at bridge gates + ground clutter
  const livs = ["Icelandair", "British Airways", "Icelandair", "Lufthansa", "easyJet", "Icelandair", "SAS", "Icelandair", "Delta", "Icelandair", "PLAY", "Icelandair"];
  let li = 0; const placed           = [];
  for (const g of w.gates) {
    if (g.kind !== "bridge") continue; const key = g.planeAt.join(","); if (placed.indexOf(key) >= 0) continue; placed.push(key);
    const [px, , pz] = g.planeAt; const rot = Math.abs(g.door[2] - pz) > 8 ? (g.door[2] > pz ? Math.PI : 0) : (g.door[0] > px ? -Math.PI / 2 : Math.PI / 2);
    const xf = mC(mT(px, 0, pz), mRY(rot)); const al = livs[li++ % livs.length]; buildPlane(mb, w, al, xf);
    buildVehicle(mb, "belt", mC(xf, mT(4.2, 0, -9), mRY(-0.25))); buildVehicle(mb, "tug", mC(xf, mT(9, 0, -12), mRY(0.4)));
    for (let k = 0; k < 3; k++) buildVehicle(mb, "cart", mC(xf, mT(10 + k * 0.4, 0, -6 + k * 3.6), mRY(0.1)));
    if (li % 2) buildVehicle(mb, "cater", mC(xf, mT(-5.5, 0, 9), mRY(Math.PI / 2))); if (li % 3 === 0) buildVehicle(mb, "fuel", mC(xf, mT(8.5, 0, 1), mRY(0)));
    for (const c of [[0, -25], [17, 6], [-17, 6], [0, 25]]) buildVehicle(mb, "cone", mC(xf, mT(c[0], 0, c[1])));
  }
  // remote stands (east apron) with buses & stairs
  const remote                             = [[200, -150, "PLAY"], [250, -150, "Icelandair"], [150, -220, "British Airways"], [210, -230, "Lufthansa"], [-150, -260, "SAS"], [-220, -110, "Delta"]];
  for (const [x, z, al] of remote) { const xf = mC(mT(x, 0, z), mRY(0)); buildPlane(mb, w, al, xf); buildVehicle(mb, "bus", mC(xf, mT(-16, 0, -6), mRY(0.2))); mb.withT(mC(xf, mT(-3.4, 0, -16.5)), () => r13Stairs(mb)); for (const c of [[0, -25], [17, 6], [-17, 6]]) buildVehicle(mb, "cone", mC(xf, mT(c[0], 0, c[1]))); }
  // de-icers & snow plows & follow-me
  for (let i = 0; i < 4; i++) buildVehicle(mb, "deice", mC(mT(330 + i * 12, 0, -320), mRY(0)));
  for (let i = 0; i < 3; i++) buildVehicle(mb, "plow", mC(mT(380 + i * 10, 0, -310), mRY(Math.PI)));
  buildVehicle(mb, "follow", mC(mT(270, 0, -60), mRY(0.6))); buildVehicle(mb, "bus", mC(mT(265, 0, -30), mRY(Math.PI / 2))); buildVehicle(mb, "bus", mC(mT(-120, 0, -230), mRY(0)));
  // fence
  for (let x = -290; x < 310; x += 4) if (x < -138 || x > 252) mb.box(x, 0, 8, x + 0.08, 2.4, 8.08, hex("#888"), 19);
  // ---------- terminal exterior shell ----------
  const X0 = -80, X1 = 80, T0 = -50, T1 = 40;
  mb.box(X0, 12, T0, -14, 12.6, T1 - 12, hex("#6f7174"), 16); mb.box(40, 12, T0, X1, 12.6, T1 - 12, hex("#6f7174"), 16); mb.box(-14, 12, T0, 40, 12.6, -34, hex("#6f7174"), 16); mb.box(-14, 12, 25, 40, 12.6, T1 - 12, hex("#6f7174"), 16);
  mb.box(X0 - 1, 12, T1 - 12, X1 + 1, 13.8, T1 + 4, hex("#c9c7c1"), 12); mb.quad([X0 - 1, 12, T1 + 4], [X1 + 1, 12, T1 + 4], [X1 + 1, 11.2, T1 + 1], [X0 - 1, 11.2, T1 + 1], hex("#bdbab3"), 0);
  const redRoof = (x0        , x1        ) => { for (let sx = x0 + 1.2; sx < x1; sx += 1.6) { mb.quad([sx - 0.05, 13.83, T1 + 2], [sx + 0.05, 13.83, T1 + 2], [sx + 0.05, 20.03, T1 - 22], [sx - 0.05, 20.03, T1 - 22], hex("#5e1e1f"), 16); mb.quad([sx - 0.05, 20.03, T1 - 22], [sx + 0.05, 20.03, T1 - 22], [sx + 0.05, 13.03, T1 - 40], [sx - 0.05, 13.03, T1 - 40], hex("#5e1e1f"), 16); } mb.quad([x0, 13.8, T1 + 2], [x1, 13.8, T1 + 2], [x1, 20, T1 - 22], [x0, 20, T1 - 22], C.red, 16); mb.quad([x0, 20, T1 - 22], [x1, 20, T1 - 22], [x1, 13, T1 - 40], [x0, 13, T1 - 40], C.red, 16); mb.tri([x0, 13.8, T1 + 2], [x0, 20, T1 - 22], [x0, 13, T1 - 40], hex("#c9c7c1"), 0); mb.tri([x1, 13.8, T1 + 2], [x1, 20, T1 - 22], [x1, 13, T1 - 40], hex("#c9c7c1"), 0); mb.box(x0, 12.6, T1 - 40, x1, 13.8, T1 + 2, hex("#c9c7c1"), 0, "t"); };
  redRoof(X0 + 4, -16); redRoof(42, X1 - 4);
  // skylight strips in red roof
  for (const x of [-60, -36, 36, 60]) w.glass.quad([x - 3, 15.6, T1 - 5], [x + 3, 15.6, T1 - 5], [x + 3, 18.7, T1 - 17], [x - 3, 18.7, T1 - 17], C.glass, IN + 7);
  // central glass crystal entrance (faceted, stepped, dark blue-green glass)
  { const GC = hex("#33515f"); const MUL = hex("#c9ced2");
    const facet = (pa    , pb    , pc    , pd    , nu        , nv        ) => { w.glass.quad(pa, pb, pc, pd, GC, IN + 7); const L = (p    , q    , t        )     => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
      for (let i = 0; i <= nu; i++) { const t = i / nu; mb.tube(L(pa, pb, t), L(pd, pc, t), 0.06, 4, MUL, 19); } for (let j = 0; j <= nv; j++) { const t = j / nv; mb.tube(L(pa, pd, t), L(pb, pc, t), 0.05, 4, MUL, 19); } };
    const tri = (pa    , pb    , pc    ) => { w.glass.tri(pa, pb, pc, GC, IN + 7); mb.tube(pa, pb, 0.07, 4, MUL, 19); mb.tube(pb, pc, 0.07, 4, MUL, 19); mb.tube(pc, pa, 0.07, 4, MUL, 19); };
    const zF = T1 + 8;
    // tall middle crystal
    facet([-9, 5, zF], [9, 5, zF], [6, 26, T1 - 10], [-6, 26, T1 - 10], 9, 10);
    facet([-6, 26, T1 - 10], [6, 26, T1 - 10], [9, 14, T1 - 30], [-9, 14, T1 - 30], 6, 6);
    tri([-9, 5, zF], [-6, 26, T1 - 10], [-15, 13, T1 - 6]); tri([9, 5, zF], [6, 26, T1 - 10], [15, 13, T1 - 6]);
    tri([-6, 26, T1 - 10], [-9, 14, T1 - 30], [-15, 13, T1 - 6]); tri([6, 26, T1 - 10], [9, 14, T1 - 30], [15, 13, T1 - 6]);
    // stepped side crystals
    for (const sd of [-1, 1]) { const xa = sd * 9, xb = sd * 19; facet([xa, 4.6, zF - 1], [xb, 4.6, zF - 3], [sd * 17, 15, T1 - 8], [sd * 12, 17, T1 - 7], 5, 6); tri([xb, 4.6, zF - 3], [sd * 17, 15, T1 - 8], [sd * 21, 9, T1 - 4]); }
    mb.box(-19, 0, T1, 19, 4.6, T1 + 8, hex("#26343c"), 0, "t"); w.glass.box(-18.6, 0, T1 + 7.6, 18.6, 4.4, T1 + 8.05, GC, IN + 7);
    for (let x = -18; x <= 18; x += 2) mb.box(x - 0.05, 0, T1 + 8.02, x + 0.05, 4.5, T1 + 8.12, MUL, 19);
    mb.box(-19.5, 4.5, T1 + 7.2, 19.5, 4.8, T1 + 9.5, hex("#3a3f44"), 1); for (let x = -18; x <= 18; x += 3) w.light([x, 4.4, T1 + 9.2], [1, 0.85, 0.6], 18, 0);
    for (let k = 0; k < 4; k++) for (let x = -6; x <= 6; x += 3) w.light([x * (1 - k * 0.12), 8 + k * 4.5, T1 + 3 - k * 3.4], [1, 0.82, 0.55], 26, 0); }
  w.panel("kefsign", () => drawSign("kef"), -45, 12.9, T1 + 4.05, 22, 2.75, "s", true);
  // grey back volumes
  mb.box(X0 + 6, 12, T0 + 2, X0 + 40, 17, T0 + 14, hex("#a9a8a4"), 12); mb.box(X1 - 40, 12, T0 + 2, X1 - 6, 17, T0 + 14, hex("#a9a8a4"), 12);
  // ---------- landside ----------
  const walk = (x0        , z0        , x1        , z1        , y        , col    , mat        , name        ) => { w.flat(x0, z0, x1, z1, y, col, mat, name); w.areas.push({ name, x0, z0, x1, z1, y: 0 }); };
  walk(-130, T1, 130, 46, 0.05, hex("#9c9a95"), 2, "Outside · Drop-off");
  w.flat(-400, 46, 400, 60, 0.02, C.asph, 4, "Outside · Drop-off road");
  walk(-130, 60, 190, 64, 0.06, hex("#9c9a95"), 2, "Outside · Drop-off");
  w.flat(-20, 64, 190, 210, 0.03, hex("#525356"), 4, "Outside · Car park P1"); w.areas.push({ name: "Car park P1", x0: -20, z0: 64, x1: 190, z1: 210, y: 0 });
  for (let r = 0; r < 6; r++) { const z = 74 + r * 22; for (let i = 0; i < 38; i++) { const x = -14 + i * 5; mb.box(x - 0.06, 0.04, z - 2.5, x + 0.06, 0.05, z + 2.5, C.white, 0); if (rng() < 0.78) { const k = mC(mT(x + 2.5, 0, z), mRY(rng() < 0.5 ? 0 : Math.PI)); buildVehicle(mb, "car", k); } } }
  for (let i = 0; i < 8; i++) { const x = 0 + i * 24; mb.tube([x, 0, 150], [x, 10, 150], 0.15, 6, hex("#aaa"), 19); mb.cb(x, 10.1, 150, 1.4, 0.3, 0.5, hex("#555"), 19); w.light([x, 9.9, 150], [1, 0.9, 0.75], 70, 0); }
  // barrier
  mb.cb(-14, 0.6, 66, 0.6, 1.2, 0.6, hex("#f2f2f2"), 1); mb.cb(-14, 1.25, 66, 0.7, 0.2, 0.7, hex("#c8102e"), 1); mb.box(-14, 1.0, 65.9, -6, 1.1, 66.1, hex("#f2f2f2"), 1); for (let k = 0; k < 4; k++) mb.box(-13 + k * 2, 1.0, 65.88, -12.4 + k * 2, 1.1, 66.12, hex("#c8102e"), 0);
  // curb vehicles: taxis, buses, cars
  buildVehicle(mb, "bus", mC(mT(-70, 0, 53), mRY(Math.PI / 2))); buildVehicle(mb, "bus", mC(mT(-95, 0, 53), mRY(Math.PI / 2)));
  for (let i = 0; i < 6; i++) buildVehicle(mb, "car", mC(mT(30 + i * 7, 0, 49), mRY(Math.PI / 2)));
  w.panel("flybus", () => drawSign("text", "Flybus · Strætó|#1b3f94|#ffffff|Reykjavík 50 km"), -82, 3, 45.9, 5, 0.8, "s"); mb.cb(-82, 1.5, 45.9, 0.1, 3, 0.1, C.steel, 19);
  // lamp posts along road
  for (let x = -120; x <= 180; x += 25) { mb.tube([x, 0, 61], [x, 9, 61], 0.12, 6, hex("#9aa1a8"), 19); mb.cb(x, 9, 60, 0.4, 0.2, 2, hex("#555"), 19); w.light([x, 8.9, 59.5], [1, 0.85, 0.6], 60, 0); }
  // pond with Jet Nest-style egg sculpture
  w.flat(-130, 64, -20, 64.1, 0, C.grass, 13, "-");
  mb.quad([-135, 0.01, 96], [-25, 0.01, 96], [-25, 0.01, 64], [-135, 0.01, 64], hex("#9d9b96"), 2); mb.quad([-135, 0.0, 130], [-25, 0.0, 130], [-25, 0.0, 96], [-135, 0.0, 96], C.lava, 5); for (let x = -133; x < -25; x += 6) mb.box(x, 0, 95.6, x + 3, 0.5, 96.4, hex("#7d7b76"), 12); for (let x = -130; x < -26; x += 9) { mb.cylY(x, 72, 0, 0.9, 0.12, 8, hex("#3a3c40"), 19); w.light([x, 0.95, 72], [1, 0.85, 0.6], 12, 0); }
  { const P = (i        )     => { const a = i / 28 * Math.PI * 2; const k = 1 + 0.08 * Math.sin(a * 3) + 0.05 * Math.cos(a * 5); return [-78 + Math.cos(a) * 19 * k, 0.04, 97 + Math.sin(a) * 13 * k]; }; for (let i = 0; i < 28; i++) { mb.tri([-78, 0.04, 97], P(i + 1), P(i), [1, 1, 1], 6); const p = P(i), q = P(i + 1); mb.tube([p[0], 0.12, p[2]], [q[0], 0.12, q[2]], 0.3, 5, hex("#8d8b86"), 12); } }
  const rr2 = rnd(99); for (let i = 0; i < 60; i++) { const a = rr2() * 6.283, r = 6 + rr2() * 6; const x = -78 + Math.cos(a) * r, z = 95 + Math.sin(a) * r * 0.8; const s = 1.2 + rr2() * 2.2; mb.withT(mC(mT(x, s * 0.3, z), mRY(rr2() * 3), mRX(rr2() * 0.6)), () => mb.cb(0, 0, 0, s * 1.3, s, s, hex("#2b2826"), 12)); }
  for (let i = 0; i < 40; i++) { const x = -78 + (rr2() - 0.5) * 9, z = 95 + (rr2() - 0.5) * 7; const s = 1.5 + rr2() * 2; mb.withT(mC(mT(x, 1.2 + rr2() * 2.2, z), mRY(rr2() * 3), mRZ(rr2())), () => mb.cb(0, 0, 0, s, s * 0.8, s, hex("#332f2c"), 12)); }
  mb.withT(mC(mT(-78, 8.2, 95), mRX(-Math.PI / 2)), () => { const pr             = []; /*egg*/ for (let i = 0; i <= 18; i++) { const a = Math.PI * i / 18; const zz = -Math.cos(a) * 3.9; const rr = Math.sin(a) * 3.05 * (1 - 0.13 * (zz / 3.9)); pr.push([zz, rr]); } mb.lathe(pr, 36, () => hex("#dfe3e8"), 19, 0, 1); });
  { const fp       = []; for (let i = 0; i <= 6; i++) { const t = i / 6; fp.push([-78 + 0.4 + t * 3.6, 11.7 + Math.sin(t * 2.4) * 1.6 + t * 0.6, 95 - 0.3 * t]); } for (let i = 0; i < 6; i++) { const wa = 0.55 * (1 - i / 6) + 0.06, wb = 0.55 * (1 - (i + 1) / 6) + 0.06; mb.quad([fp[i][0], fp[i][1], fp[i][2] - wa], [fp[i + 1][0], fp[i + 1][1], fp[i + 1][2] - wb], [fp[i + 1][0], fp[i + 1][1], fp[i + 1][2] + wb], [fp[i][0], fp[i][1], fp[i][2] + wa], hex("#e8ebee"), 19); } w.light([-78, 1.5, 88], [1, 0.95, 0.85], 40, 0); w.light([-70, 1.5, 100], [1, 0.95, 0.85], 40, 0); }
  for (let i = 0; i < 18; i++) { const x = -128 + rr2() * 100, z = 66 + rr2() * 60; if (Math.abs(x + 77) < 45 && z > 70 && z < 122) continue; mb.withT(mC(mT(x, 0.4, z), mRY(rr2() * 3)), () => mb.cb(0, 0, 0, 1.6, 1.1, 1.3, hex("#3a3633"), 12)); }
  // ---------- control tower ----------
  { const tx = 330, tz = -10; mb.box(tx - 18, 0, tz - 12, tx + 18, 9, tz + 12, hex("#e9e9e6"), 1); for (let i = 0; i < 8; i++) mb.box(tx - 17 + i * 4.4, 3, tz + 12.01, tx - 14.5 + i * 4.4, 7, tz + 12.05, hex("#20303a"), 1);
    mb.tube([tx, 9, tz], [tx, 40, tz], 3.4, 16, hex("#efefec"), 1); mb.box(tx - 0.6, 10, tz + 3.3, tx + 0.6, 38, tz + 3.55, hex("#28323b"), 1);
    
    mb.withT(mC(mT(tx, 40, tz), mRX(-Math.PI / 2)), () => { mb.lathe([[0, 0], [0, 5.5]], 8, () => hex("#dcdcd8"), 1); mb.lathe([[0, 5.5], [1.2, 6.3], [1.25, 6.3]], 8, () => hex("#dcdcd8"), 1); mb.lathe([[1.2, 6.3], [5.2, 7.2]], 8, () => hex("#1c2b36"), 7 + IN); mb.lathe([[5.2, 7.2], [5.9, 7.0], [6.0, 0]], 8, () => hex("#e6e6e2"), 1); });
    mb.tube([tx, 46, tz], [tx, 54, tz], 0.12, 6, hex("#ddd"), 19); mb.tube([tx + 2, 46, tz], [tx + 2, 51, tz], 0.08, 6, hex("#ddd"), 19); w.light([tx, 54.2, tz], [1, 0.1, 0.05], 60, 4); w.light([tx + 4, 46.3, tz + 4], [1, 0.1, 0.05], 30, 1);
    w.light([tx, 44, tz], [0.4, 0.7, 1], 50, 0); }
  // hangars / service buildings
  const hang = (x        , z        , wdt        , dep        , h        , col    , roof    ) => { mb.box(x - wdt / 2, 0, z - dep / 2, x + wdt / 2, h, z + dep / 2, col, 1); mb.box(x - wdt / 2 - 0.5, h, z - dep / 2 - 0.5, x + wdt / 2 + 0.5, h + 0.8, z + dep / 2 + 0.5, roof, 16); };
  hang(480, -150, 80, 60, 22, hex("#e8e6e0"), hex("#8a8c8f")); hang(560, -160, 60, 50, 18, hex("#d9d7d0"), hex("#9e2a2b")); hang(-380, -150, 70, 50, 16, hex("#e8e6e0"), hex("#6f7174"));
  hang(1250, 500, 90, 70, 26, hex("#f0efe9"), hex("#6f7174")); hang(1380, 620, 60, 40, 14, hex("#d8cfc0"), hex("#9e2a2b")); hang(1150, 700, 40, 30, 12, hex("#e8e6e0"), hex("#9e2a2b"));
  // ---------- towns: Reykjanesbær & Ásbrú ----------
  const houseCols = ["#c8102e", "#f2f2f2", "#f5c518", "#2b6cb0", "#3e8e5e", "#e07a1f", "#a3c4dc", "#7a2f6f", "#efe6d2"]; const roofCols = ["#9e2a2b", "#2a3a4a", "#3a3a3a", "#1f4f2f", "#5a3a2a"];
  const town = (cx        , cz        , rx        , rz        , n        , seed        , big         ) => { const r = rnd(seed); for (let i = 0; i < n; i++) { const x = cx + (r() - 0.5) * rx, z = cz + (r() - 0.5) * rz; if (terrainH(x, z) < 0.2 && !big) continue; const w0 = big ? 14 + r() * 30 : 7 + r() * 5, d0 = big ? 10 + r() * 12 : 6 + r() * 4, h0 = big ? 6 + r() * 6 : 4 + r() * 3; const y = Math.max(0, terrainH(x, z)); const col = hex(houseCols[Math.floor(r() * houseCols.length)]); const rc = hex(roofCols[Math.floor(r() * roofCols.length)]); const rot = Math.floor(r() * 2) * Math.PI / 2 + (r() - 0.5) * 0.2; mb.withT(mC(mT(x, y, z), mRY(rot)), () => { mb.box(-w0 / 2, -0.5, -d0 / 2, w0 / 2, h0, d0 / 2, col, 1); mb.quad([-w0 / 2 - 0.3, h0, -d0 / 2 - 0.3], [w0 / 2 + 0.3, h0, -d0 / 2 - 0.3], [w0 / 2 + 0.3, h0 + d0 * 0.3, 0], [-w0 / 2 - 0.3, h0 + d0 * 0.3, 0], rc, 16); mb.quad([w0 / 2 + 0.3, h0, d0 / 2 + 0.3], [-w0 / 2 - 0.3, h0, d0 / 2 + 0.3], [-w0 / 2 - 0.3, h0 + d0 * 0.3, 0], [w0 / 2 + 0.3, h0 + d0 * 0.3, 0], rc, 16); }); if (r() < 0.35) w.light([x, y + 3, z], [1, 0.8, 0.55], 40, 0); } };
  town(2450, 300, 900, 1900, 520, 11, false); town(1700, 2050, 900, 800, 160, 12, true); town(2800, -700, 500, 500, 120, 13, false); town(-2300, -1900, 500, 400, 60, 14, false);
  // roads to town
  w.flat(190, 52, 2400, 58, 0.02, C.asph, 4, "-");
}


const LVS = [
  "attribute vec3 aP; attribute vec4 aC; attribute float aS; attribute float aPh; uniform mat4 uVP; uniform vec3 uCam; uniform float uScale; uniform float uTime; uniform float uNight; uniform float uAlarm; uniform float uFogD; varying vec4 vC;",
  "void main(){ float k=aC.a; float I=1.0;",
  " if(k<0.5) I=0.22+0.9*uNight; else if(k<1.5) I=0.55+0.6*uNight; else if(k<2.5) I=0.7+0.5*uNight;",
  " else if(k<3.5) I=step(fract(uTime*0.9+aPh),0.06)*1.6; else if(k<4.5) I=pow(0.5+0.5*sin(uTime*3.0+aPh*6.0),4.0)*(0.7+0.6*uNight);",
  " else if(k<5.5){ float f=fract(uTime*0.5); I=(0.3+0.8*uNight)*(0.25+1.6*step(aPh-0.04,f)*step(f,aPh)); } else if(k<6.5) I=uAlarm*step(fract(uTime*1.3+aPh),0.14)*2.5; else I=0.9;",
  " float d=length(uCam-aP); I*=exp(-uFogD*d*0.6); vC=vec4(aC.rgb,I); gl_Position=uVP*vec4(aP,1.0); gl_PointSize=clamp(aS*uScale/max(d,0.5),1.2,48.0); }"
].join("\n");
const LFS = ["precision highp float; varying vec4 vC;", "void main(){ vec2 q=gl_PointCoord-0.5; float r=length(q)*2.0; float a=exp(-r*r*5.0)+0.5*(1.0-smoothstep(0.0,0.3,r)); if(r>1.0) discard; gl_FragColor=vec4(vC.rgb*a*vC.a,1.0); }"].join("\n");

                                                                                                                                                                       
const PRESETS           = [
  { name: "Overcast day", icon: "☁️", sun: [0.35, 0.55, -0.4], sunCol: [0.62, 0.62, 0.64], sky: [0.66, 0.70, 0.75], skyTop: [0.45, 0.51, 0.6], ground: [0.27, 0.27, 0.27], fog: [0.66, 0.70, 0.75], fogD: 0.00022, night: 0, snow: 0, wet: 0.75 },
  { name: "Low subarctic sun", icon: "🌅", sun: [-0.75, 0.13, 0.4], sunCol: [1.35, 0.92, 0.6], sky: [0.86, 0.72, 0.6], skyTop: [0.35, 0.47, 0.68], ground: [0.26, 0.23, 0.22], fog: [0.84, 0.72, 0.62], fogD: 0.00016, night: 0, snow: 0, wet: 0.45 },
  { name: "Twilight + aurora", icon: "🌌", sun: [0.4, -0.08, -0.6], sunCol: [0.06, 0.08, 0.14], sky: [0.08, 0.11, 0.2], skyTop: [0.02, 0.03, 0.08], ground: [0.04, 0.045, 0.06], fog: [0.07, 0.1, 0.17], fogD: 0.00018, night: 1, snow: 0, wet: 0.6 },
  { name: "Snow storm", icon: "❄️", sun: [0.3, 0.6, -0.3], sunCol: [0.45, 0.47, 0.5], sky: [0.78, 0.8, 0.84], skyTop: [0.62, 0.66, 0.72], ground: [0.45, 0.46, 0.48], fog: [0.8, 0.82, 0.86], fogD: 0.0016, night: 0, snow: 1, wet: 0.3 },
  { name: "Blizzard", icon: "🌨️", sun: [0.3, 0.6, -0.3], sunCol: [0.42, 0.44, 0.47], sky: [0.85, 0.87, 0.9], skyTop: [0.76, 0.79, 0.83], ground: [0.62, 0.63, 0.65], fog: [0.87, 0.89, 0.92], fogD: 0.0055, night: 0, snow: 1, wet: 0.2 },
  { name: "Northern Lights", icon: "🌠", sun: [0.3, -0.2, -0.6], sunCol: [0.03, 0.05, 0.08], sky: [0.03, 0.06, 0.1], skyTop: [0.005, 0.01, 0.03], ground: [0.03, 0.04, 0.05], fog: [0.03, 0.06, 0.09], fogD: 0.00012, night: 1, snow: 0, wet: 0.5, aur: 1 },
  { name: "Volcanic eruption", icon: "🌋", sun: [0.4, 0.06, 0.9], sunCol: [0.95, 0.42, 0.18], sky: [0.45, 0.24, 0.14], skyTop: [0.09, 0.06, 0.08], ground: [0.12, 0.08, 0.07], fog: [0.36, 0.2, 0.13], fogD: 0.00014, night: 0.6, snow: 0, wet: 0.4, volc: 1 },
];

                                                                                                                                                                                                                                                                                                                                                                     
                                                                                                   

function personParts()                     {
  const P                     = {}; const W     = [1, 1, 1]; const shoe     = [0.1, 0.1, 0.11];
  const sq = (mb    , a        , b        , r0        , y0        , r1        , y1        , col    , mat        ) => { const A     = [Math.cos(a) * r0, y0, Math.sin(a) * r0], B     = [Math.cos(b) * r0, y0, Math.sin(b) * r0], Q     = [Math.cos(b) * r1, y1, Math.sin(b) * r1], D     = [Math.cos(a) * r1, y1, Math.sin(a) * r1];
    const fn = (p    , q    , r    ) => { const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2]; return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; };
    let f = fn(A, B, Q); if (Math.hypot(f[0], f[1], f[2]) < 1e-12) f = fn(A, Q, D); const dy = y1 - y0, dr = r1 - r0, L = Math.hypot(dy, dr) || 1; let nr = dy / L, ny = -dr / L;
    const t0     = [Math.cos((a + b) / 2) * nr, ny, Math.sin((a + b) / 2) * nr]; if (t0[0] * f[0] + t0[1] * f[1] + t0[2] * f[2] < 0) { nr = -nr; ny = -ny; }
    const na     = [Math.cos(a) * nr, ny, Math.sin(a) * nr], nb     = [Math.cos(b) * nr, ny, Math.sin(b) * nr]; const V = (p    , n    ) => mb.v(p[0], p[1], p[2], n[0], n[1], n[2], col, 0, 0, mat);
    V(A, na); V(B, nb); V(Q, nb); V(A, na); V(Q, nb); V(D, na); };
  const vl = (mb    , pr            , col    , mat        , t0 = 0, t1 = Math.PI * 2, seg = 22) => { for (let i = 0; i < pr.length - 1; i++) { const [r0, y0] = pr[i], [r1, y1] = pr[i + 1]; if (r0 < 1e-4 && r1 < 1e-4) continue; for (let j = 0; j < seg; j++) { const a = t0 + (t1 - t0) * j / seg, b = t0 + (t1 - t0) * (j + 1) / seg; sq(mb, a, b, r0, y0, r1, y1, col, mat); } } };
  const ell = (mb    , cx        , cy        , cz        , r        , sx        , sy        , sz        , col    , mat        , a0 = 0, a1 = Math.PI) => { const pr             = []; for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10; pr.push([Math.sin(a) * r, -Math.cos(a) * r]); } mb.withT(mC(mT(cx, cy, cz), mS(sx, sy, sz)), () => vl(mb, pr, col, mat)); };
  const lat = (mb    , pr            , col    , mat        , sz = 1, x = 0, z = 0) => mb.withT(mC(mT(x, 0, z), mS(1, 1, sz)), () => vl(mb, pr, col, mat));
  P.torso = new MB(); lat(P.torso, [[0, 0.86], [0.165, 0.87], [0.175, 0.98], [0.17, 1.12], [0.195, 1.3], [0.2, 1.38], [0.16, 1.45], [0.07, 1.49], [0, 1.49]], W, 1, 0.62);
  P.torso.box(-0.012, 0.9, -0.118, 0.012, 1.44, -0.105, [0.75, 0.75, 0.75], 1);
  P.hips = new MB(); lat(P.hips, [[0, 0.76], [0.15, 0.77], [0.172, 0.84], [0.168, 0.92], [0, 0.93]], W, 0, 0.66);
  P.leg = new MB(); lat(P.leg, [[0, 0.02], [0.078, 0], [0.072, -0.2], [0.06, -0.42], [0.052, -0.6], [0.046, -0.78], [0, -0.8]], W, 0);
  ell(P.leg, 0, -0.8, -0.035, 0.06, 1.0, 0.7, 1.9, shoe, 1, 0, Math.PI);
  P.thigh = new MB(); lat(P.thigh, [[0, 0.02], [0.078, 0], [0.072, -0.2], [0.062, -0.44], [0, -0.45]], W, 0);
  P.shin = new MB(); lat(P.shin, [[0, 0.02], [0.062, 0.01], [0.052, -0.16], [0.046, -0.36], [0, -0.38]], W, 0); ell(P.shin, 0, -0.38, -0.035, 0.06, 1.0, 0.7, 1.9, shoe, 1, 0, Math.PI);
  P.arm = new MB(); lat(P.arm, [[0, 0.03], [0.05, 0.02], [0.054, -0.06], [0.046, -0.28], [0.04, -0.5], [0.036, -0.56], [0, -0.57]], W, 0);
  P.hand = new MB(); ell(P.hand, 0, -0.6, 0, 0.045, 0.8, 1.2, 0.9, W, 0);
  P.head = new MB(); ell(P.head, 0, 1.61, 0, 0.105, 0.92, 1.12, 1.0, W, 0); lat(P.head, [[0, 1.46], [0.045, 1.46], [0.045, 1.53], [0, 1.53]], W, 0);
  ell(P.head, 0, 1.6, -0.098, 0.018, 0.9, 1.3, 1.1, W, 0);
  for (const s of [-1, 1]) { ell(P.head, s * 0.038, 1.63, -0.088, 0.012, 1, 1, 0.5, [0.08, 0.07, 0.07], 0); ell(P.head, s * 0.098, 1.61, 0, 0.022, 0.5, 1.1, 0.9, W, 0); }
  P.hair = new MB(); ell(P.hair, 0, 1.63, 0.006, 0.114, 0.95, 1.08, 1.04, W, 0, Math.PI * 0.42, Math.PI);
  P.hairL = new MB(); ell(P.hairL, 0, 1.63, 0.006, 0.116, 0.97, 1.08, 1.06, W, 0, Math.PI * 0.42, Math.PI); P.hairL.withT(mC(mT(0, 0, 0.02), mS(1, 1, 0.8)), () => vl(P.hairL, [[0.118, 1.64], [0.112, 1.5], [0.1, 1.38], [0.0, 1.36]], W, 0, 0, Math.PI));
  P.beanie = new MB(); ell(P.beanie, 0, 1.64, 0.004, 0.12, 0.96, 1.05, 1.04, W, 0, Math.PI * 0.5, Math.PI); ell(P.beanie, 0, 1.77, 0.01, 0.03, 1, 1, 1, W, 0);
  P.cap = new MB(); ell(P.cap, 0, 1.65, 0.004, 0.118, 0.96, 0.9, 1.04, W, 1, Math.PI * 0.55, Math.PI); P.cap.box(-0.1, 1.675, -0.21, 0.1, 1.69, -0.08, W, 1); P.cap.box(-0.035, 1.7, -0.118, 0.035, 1.74, -0.11, [2.2, 2.0, 1.2], 19);
  P.coat = new MB(); lat(P.coat, [[0.19, 1.2], [0.2, 0.95], [0.215, 0.7], [0.23, 0.42], [0.0, 0.42]], W, 0, 0.7); lat(P.coat, [[0.2, 1.2], [0.0, 1.21]], W, 0, 0.7);
  P.scarf = new MB(); lat(P.scarf, [[0.0, 1.405], [0.118, 1.41], [0.128, 1.45], [0.112, 1.5], [0.0, 1.5]], W, 0, 0.85); P.scarf.box(0.03, 1.12, -0.15, 0.09, 1.43, -0.1, W, 0);
  P.pack = new MB(); P.pack.box(-0.15, 0.95, 0.1, 0.15, 1.38, 0.27, W, 1); P.pack.box(-0.12, 0.98, 0.27, 0.12, 1.18, 0.31, W, 1); P.pack.box(-0.14, 1.3, -0.11, -0.1, 1.44, 0.12, [0.25, 0.25, 0.25], 0); P.pack.box(0.1, 1.3, -0.11, 0.14, 1.44, 0.12, [0.25, 0.25, 0.25], 0);
  P.bag = new MB(); P.bag.box(-0.16, 0.08, -0.11, 0.16, 0.66, 0.11, W, 1); P.bag.box(-0.165, 0.2, -0.115, 0.165, 0.22, 0.115, [0.7, 0.7, 0.7], 1); P.bag.box(-0.165, 0.5, -0.115, 0.165, 0.52, 0.115, [0.7, 0.7, 0.7], 1); P.bag.box(-0.1, 0.66, -0.01, -0.08, 0.98, 0.01, [0.3, 0.3, 0.3], 19); P.bag.box(0.08, 0.66, -0.01, 0.1, 0.98, 0.01, [0.3, 0.3, 0.3], 19); P.bag.box(-0.1, 0.96, -0.015, 0.1, 0.99, 0.015, [0.3, 0.3, 0.3], 19);
  for (const x of [-0.11, 0.11]) P.bag.withT(mC(mT(x, 0.04, 0.07), mRZ(Math.PI / 2)), () => P.bag.lathe([[0.04, -0.015], [0.04, 0.015]], 8, () => [0.08, 0.08, 0.08], 0));
  P.vest = new MB(); lat(P.vest, [[0.0, 0.94], [0.185, 0.95], [0.18, 1.12], [0.205, 1.3], [0.21, 1.38], [0.15, 1.43], [0.0, 1.43]], W, 1, 0.66);
  P.vest.withT(mS(1, 1, 0.66), () => { P.vest.lathe([[0.19, 1.07], [0.192, 1.11]], 12, () => [1.7, 1.7, 1.7], 8); P.vest.lathe([[0.205, 1.27], [0.208, 1.31]], 12, () => [1.7, 1.7, 1.7], 8); });
  P.lod = new MB(); lat(P.lod, [[0, 0], [0.12, 0.02], [0.15, 0.5], [0.17, 0.86], [0.2, 1.3], [0.16, 1.45], [0.05, 1.48], [0, 1.48]], W, 1, 0.65); ell(P.lod, 0, 1.6, 0, 0.11, 1, 1.1, 1, [0.95, 0.8, 0.68], 0);
  return P;
}

// Tiny DOM builder: creates real elements and sets properties directly (no markup strings).
                                                                     
                                                                                                                                                               
function h(tag        , p     = {}, ...kids       )              {
  const e = document.createElement(tag);
  if (p.cls) e.className = p.cls; if (p.id) e.id = p.id; if (p.css) e.style.cssText = p.css;
  if (p.data) for (const k of Object.keys(p.data)) e.dataset[k] = p.data[k];
  if (e instanceof HTMLInputElement) { if (p.value !== undefined) e.value = p.value; if (p.ph) e.placeholder = p.ph; if (p.max) e.maxLength = p.max; if (p.im) e.inputMode = p.im; }
  if (e instanceof HTMLOptionElement && p.sel) { e.selected = true; e.defaultSelected = true; }
  const add = (k     ) => { if (k === null || k === undefined || k === false) return; if (Array.isArray(k)) { for (const c of k) add(c); return; } e.appendChild(typeof k === "string" || typeof k === "number" ? document.createTextNode(String(k)) : k); };
  for (const k of kids) add(k);
  return e;
}
const opts = (items          , cur        )                => items.map(k => h("option", { sel: k === cur, value: k }, k));
function startGame(host                )             {
  let alive = true;
  host.replaceChildren();
  const css = document.createElement("style");
  css.textContent = [
    ".kef{position:absolute;inset:0;overflow:hidden;background:#0b1530;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display','Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#fff;user-select:none;-webkit-user-select:none;touch-action:none;-webkit-touch-callout:none}",
    ".kef canvas.gl{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}",
    ".kef .vig{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 55%,rgba(0,0,0,0.35) 100%)}",
    ".kef .glass{background:rgba(12,20,44,0.58);backdrop-filter:blur(14px) saturate(140%);-webkit-backdrop-filter:blur(14px) saturate(140%);border:1px solid rgba(255,255,255,0.16);box-shadow:0 8px 30px rgba(0,0,0,0.35);border-radius:16px}",
    ".kef .top{position:absolute;left:10px;right:10px;top:max(10px,env(safe-area-inset-top));display:flex;gap:8px;align-items:flex-start;pointer-events:none}",
    ".kef .loc{padding:7px 12px;font-size:13px;font-weight:650;max-width:60vw;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
    ".kef .loc small{display:block;opacity:.7;font-weight:500;font-size:11px;letter-spacing:.04em;text-transform:uppercase}",
    ".kef .clock{margin-left:auto;padding:6px 12px;font-size:22px;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:.02em}",
    ".kef .clock small{display:block;font-size:10px;font-weight:600;opacity:.7;text-align:center;letter-spacing:.08em}",
    ".kef .mm{position:absolute;right:10px;top:calc(max(10px,env(safe-area-inset-top)) + 58px);width:86px;height:86px;border-radius:50%;overflow:hidden;pointer-events:auto;border:2px solid rgba(255,255,255,0.35);box-shadow:0 6px 20px rgba(0,0,0,.4)}",
    ".kef .mission{position:absolute;left:10px;top:calc(max(10px,env(safe-area-inset-top)) + 58px);width:min(60vw,270px);padding:8px 11px;pointer-events:auto;cursor:pointer}",".kef .mission:not(.open) .steps li:not(.cur),.kef .mission:not(.open) .score,.kef .mission:not(.open) .xp{display:none}",".kef .mission:not(.open) .bp{border-bottom:none;margin-bottom:2px;padding-bottom:2px}",".kef .mission .more{font-size:10px;opacity:.55;margin-top:2px}",
    ".kef .bp{display:flex;align-items:center;gap:10px;padding-bottom:8px;margin-bottom:8px;border-bottom:1px dashed rgba(255,255,255,.25)}",
    ".kef .bp .code{font-weight:800;font-size:17px}.kef .bp .dest{font-size:12px;opacity:.85}",
    ".kef .gatepill{margin-left:auto;padding:4px 10px;border-radius:999px;font-weight:800;font-size:15px;background:#1f3fb0}",
    ".kef .steps{list-style:none;margin:0;padding:0;font-size:12.5px;line-height:1.55}",
    ".kef .steps li{opacity:.55}.kef .steps li.done{opacity:.6;text-decoration:line-through}.kef .steps li.cur{opacity:1;font-weight:700;color:#ffe27a}",
    ".kef .score{font-size:12px;opacity:.85;margin-top:6px;display:flex;justify-content:space-between}",
    ".kef .compass{position:absolute;left:50%;bottom:calc(max(18px,env(safe-area-inset-bottom)) + 116px);transform:translateX(-50%);padding:5px 12px;font-size:13px;font-weight:700;display:flex;align-items:center;gap:8px;pointer-events:none}",
    ".kef .compass .ar{display:inline-block;width:22px;height:22px;transition:transform .1s linear}",
    ".kef .side{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(max(10px,env(safe-area-inset-bottom)) + 2px);display:flex;flex-direction:row;gap:6px}",
    ".kef button{font-family:inherit;color:#fff;cursor:pointer}",
    ".kef .ib{width:40px;height:40px;font-size:18px;opacity:.92;display:flex;align-items:center;justify-content:center;padding:0;border-radius:14px}",
    ".kef .pabanner{position:absolute;left:50%;transform:translateX(-50%);top:calc(max(10px,env(safe-area-inset-top)) + 64px);width:min(88vw,360px);padding:10px 14px;z-index:30;border:1px solid rgba(255,216,74,.7);pointer-events:none;animation:pa 1.2s ease-in-out infinite alternate}",
    ".kef .pabanner b{display:block;font-size:15px;color:#ffd84a}.kef .pabanner span{display:block;font-size:14px;font-weight:600;margin-top:3px}",
    "@keyframes pa{from{box-shadow:0 0 0 rgba(255,216,74,0)}to{box-shadow:0 0 22px rgba(255,216,74,.55)}}",
    ".kef .papanel{position:absolute;left:50%;transform:translateX(-50%);top:calc(max(10px,env(safe-area-inset-top)) + 58px);width:min(92vw,360px);max-height:calc(100% - 190px);overflow:auto;padding:12px;z-index:31;pointer-events:auto}",
    ".kef .pahead{display:flex;justify-content:space-between;align-items:center;font-size:17px}.kef .pax{background:rgba(255,255,255,.14);border:0;color:#fff;border-radius:10px;width:32px;height:32px;font-size:15px}",
    ".kef .pastatus{font-size:13px;line-height:1.35;margin:8px 0;color:#dfe6ff}.kef .parow{display:flex;gap:8px}",
    ".kef .pabtn{flex:1;display:block;width:100%;margin-top:8px;padding:11px 10px;border:0;border-radius:12px;background:rgba(255,255,255,.16);color:#fff;font-size:15px;font-weight:700}",
    ".kef .pabtn.rec{background:#c8102e}.kef .pabtn.rec.on{background:#ff3b30;animation:pa .6s infinite alternate}.kef .pabtn.go{background:linear-gradient(135deg,#1b3f94,#e0218a)}.kef .pabtn:disabled{opacity:.4}",
    ".kef .pasub{font-size:12px;color:#b9c4e8;margin-top:10px}.kef .patxt{width:100%;box-sizing:border-box;margin-top:6px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.3);color:#fff;padding:8px;font-size:15px;font-family:inherit}",
    ".kef .papre{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.kef .pachip{border:0;border-radius:999px;background:rgba(255,255,255,.12);color:#fff;font-size:12px;padding:6px 10px}",
    ".kef .ib{width:38px;height:40px;font-size:17px;opacity:.92;display:flex;align-items:center;justify-content:center;padding:0;border-radius:14px}",
    ".kef .side{gap:5px}",
    ".kef .ib.on{background:linear-gradient(135deg,#1b3f94,#e0218a)}",
    ".kef .act{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(max(18px,env(safe-area-inset-bottom)) + 52px);padding:14px 22px;font-size:16px;font-weight:800;border-radius:999px;border:none;background:linear-gradient(135deg,#2453d6,#e0218a);box-shadow:0 10px 30px rgba(224,33,138,.45),0 0 0 3px rgba(255,255,255,.18) inset;max-width:78vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:none;animation:kpulse 1.6s ease-in-out infinite}",
    "@keyframes kpulse{0%,100%{box-shadow:0 10px 30px rgba(224,33,138,.45),0 0 0 3px rgba(255,255,255,.18) inset}50%{box-shadow:0 10px 40px rgba(36,83,214,.7),0 0 0 3px rgba(255,255,255,.35) inset}}",
    ".kef .joy{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:2px solid rgba(255,255,255,.35);background:rgba(255,255,255,.08);display:none;pointer-events:none}",
    ".kef .joy i{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;background:rgba(255,255,255,.55);box-shadow:0 4px 14px rgba(0,0,0,.35)}",
    ".kef .hint{transition:opacity 1s;position:absolute;left:12px;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 54px);font-size:11px;opacity:.75;pointer-events:none;max-width:40vw}",
    ".kef .fly{position:absolute;right:12px;bottom:calc(max(18px,env(safe-area-inset-bottom)) + 130px);display:none;flex-direction:column;gap:8px}",
    ".kef .toast{position:absolute;left:50%;bottom:calc(max(18px,env(safe-area-inset-bottom)) + 164px);transform:translate(-50%,0);padding:10px 16px;font-size:14px;font-weight:700;text-align:center;max-width:80vw;opacity:0;transition:opacity .3s, transform .3s;pointer-events:none}",
    ".kef .toast.show{opacity:1;transform:translate(-50%,-8px)}",
    ".kef .ovl{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:18px;background:linear-gradient(180deg,rgba(6,12,32,.15),rgba(6,12,32,.85));pointer-events:auto}",
    ".kef .card{width:min(92vw,440px);max-height:86vh;overflow:auto;padding:20px}",
    ".kef .logo{font-size:64px;font-weight:900;letter-spacing:-.02em;line-height:.9;background:linear-gradient(100deg,#7dffb3,#46c6ff 40%,#b388ff 70%,#ff6ec7);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 18px rgba(70,198,255,.35))}",
    ".kef h1{margin:6px 0 2px;font-size:24px}.kef h2{margin:0 0 10px;font-size:19px}.kef p{margin:6px 0;font-size:14px;line-height:1.45;opacity:.9}",
    ".kef .bt{display:block;width:100%;margin-top:10px;padding:14px;font-size:16px;font-weight:800;border-radius:14px;border:none;background:linear-gradient(135deg,#2453d6,#e0218a)}",
    ".kef .bt.sec{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2)}",
    ".kef .chips{display:flex;gap:6px;margin-top:10px}.kef .chip{flex:1;padding:9px 4px;border-radius:12px;font-size:13px;font-weight:700;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18)}.kef .chip.on{background:#fff;color:#0b1530}",
    ".kef .row{display:flex;align-items:center;gap:8px;padding:9px 8px;border-radius:12px;background:rgba(255,255,255,.06);margin-bottom:6px;font-size:13px}",
    ".kef .row b{min-width:62px}.kef .row .st{margin-left:auto;font-size:11px;opacity:.8;text-align:right}",
    ".kef label{display:block;font-size:11px;font-weight:700;opacity:.75;margin:10px 0 4px;text-transform:uppercase;letter-spacing:.05em}",
    ".kef input,.kef select{width:100%;box-sizing:border-box;padding:10px 12px;font-size:16px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.1);color:#fff;font-family:inherit}",
    ".kef select option{color:#000}",
    ".kef .grid2{display:grid;grid-template-columns:1fr 1fr;gap:0 10px}",
    ".kef .alarmbar{position:absolute;left:0;right:0;top:0;height:6px;background:repeating-linear-gradient(90deg,#ff2a2a 0 30px,#fff 30px 60px);display:none;animation:kal .5s linear infinite}",
    "@keyframes kal{to{background-position:60px 0}}",
    ".kef .bigmap{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(5,10,25,.8);pointer-events:auto}",
    ".kef .bigmap canvas{width:min(94vw,94vh);height:min(94vw,94vh);border-radius:20px}",
    ".kef .tag{display:inline-block;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.14);font-size:11px;font-weight:700;margin-right:4px}",
  ].join("\n");
  const root = document.createElement("div"); root.className = "kef"; host.appendChild(root); root.appendChild(css);
  const cv = document.createElement("canvas"); cv.className = "gl"; root.appendChild(cv);
  const vig = document.createElement("div"); vig.className = "vig"; root.appendChild(vig);
  const glc = cv.getContext("webgl", { antialias: true, alpha: false, preserveDrawingBuffer: false, powerPreference: "high-performance" })                                ;
  if (!glc) { root.appendChild(h("div", { cls: "ovl" }, h("div", { cls: "card glass" }, h("h2", {}, "3D isn't available"), h("p", {}, "This device or browser has WebGL turned off, so the 3D airport can't start.")))); return () => { alive = false; }; }
  const gl                        = glc;
  const prog = mkProg(gl, VS, FS, ["uVP", "uModel", "uTex", "uSun", "uSunCol", "uSky", "uSkyTop", "uGround", "uFog", "uCam", "uFogD", "uTime", "uNight", "uSnow", "uAlarm", "uWet", "uTint", "uAlpha", "uAur", "uVolc", "uLVP", "uShTex", "uShOn"], ["aP", "aN", "aC", "aU", "aM"]);
  const lprog = mkProg(gl, LVS, LFS, ["uVP", "uCam", "uScale", "uTime", "uNight", "uAlarm", "uFogD"], ["aP", "aC", "aS", "aPh"]);

  // ---------- build world ----------
  const rng = rnd(1234);
  const w = new World(); buildWorld(w, rng); buildOutside(w, rng); buildV16(w); buildV17(w); buildV18(w);
  const worldMesh = mkMesh(gl, w.mb); const glassMesh = mkMesh(gl, w.glass); w.mb.d = []; w.glass.d = [];
  const texs             = []; w.tex.forEach(e => { e.mesh = mkMesh(gl, e.mb, mkTex(gl, e.cv)); e.mb.d = []; texs.push(e); });
  for (const s of w.shops) { s.mesh = mkMesh(gl, s.mb); }
  const sky = new MB(); sky.box(-1, -1, -1, 1, 1, 1, [1, 1, 1], 17); const skyMesh = mkMesh(gl, sky);
  const PP = personParts(); const PM                       = {}; for (const k in PP) PM[k] = mkMesh(gl, PP[k]);
  // dynamic planes
  const dynW = new World(); const dynPlanes                                                                = [];
  for (const al of ["Icelandair", "Icelandair", "PLAY", "easyJet", "British Airways", "SAS", "Delta", "Lufthansa"]) { const dw = new World(); buildPlane(dw.mb, dw, al, m4()); const decals                                      = []; dw.tex.forEach((e, k) => { const src = w.tex.get(k); const t = src && src.mesh && src.mesh.tex ? src.mesh.tex : mkTex(gl, e.cv); decals.push({ mesh: mkMesh(gl, e.mb), tex: t }); }); dw.tex.forEach(e => { if (e.cv) { e.cv.width = 0; e.cv.height = 0; } }); dynPlanes.push({ mesh: mkMesh(gl, dw.mb), decals }); }
  void dynW;
  const R15M = (() => { const mk = (k) => { const m = new MB(); buildVehicle(m, k, m4()); return mkMesh(gl, m); }; const bm = new MB(); bm.box(-0.34, 0, -0.22, 0.34, 0.48, 0.22, [1, 1, 1], 1); bm.box(-0.22, 0.48, -0.035, 0.22, 0.53, 0.035, [0.12, 0.12, 0.13], 1); bm.box(-0.35, 0.2, -0.225, 0.35, 0.24, 0.225, [0.75, 0.75, 0.78], 1); const fm = new MB(); fm.box(0, 0, -0.04, 0.98, 0.95, 0.04, hex("#9fd0ea"), IN + 7); fm.box(0, 0.95, -0.05, 0.98, 1.02, 0.05, hex("#e8384f"), 1); return { tug: mk("tug"), cart: mk("cart"), fuel: mk("fuel"), bus: mk("bus"), bag: mkMesh(gl, bm), flap: mkMesh(gl, fm) }; })();
  const ships         = [];
  const shipDefs                                             = [["cargo", -1500, -3300, 1, 7], ["trawler", 900, -2850, -1, 5], ["coast", -3500, -900, 1, 6], ["whale", 3300, -1100, -1, 4], ["cargo", 2500, -4200, -1, 6], ["trawler", -2600, -2700, 1, 4]];
  for (const [k, x, z, d, v] of shipDefs) { const m = new MB(); buildShip(m, k); ships.push({ mesh: mkMesh(gl, m), x, z, dir: d, v, ph: Math.random() * 6, L: k === "cargo" ? 140 : k === "coast" ? 90 : k === "trawler" ? 60 : 30 }); }
  const wakeMB = new MB(); wakeMB.quad([-6, 0, -10], [6, 0, -10], [14, 0, -180], [-14, 0, -180], [1, 1, 1], 14, [0.2, 0.5, 0.8, 0.5]); const wakeMesh = mkMesh(gl, wakeMB, mkTex(gl, (() => { const [c, x] = cnv(64, 64); const g = x.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, "rgba(255,255,255,0.55)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c; })()));
  // lights buffer
  const lightData           = []; for (const L of w.lights) lightData.push(L.p[0], L.p[1], L.p[2], L.c[0], L.c[1], L.c[2], L.kind, L.s, L.ph);
  for (const s of w.strobes) lightData.push(s[0], s[1] + 0.12, s[2], 1, 0.15, 0.1, 6, 30, Math.random());
  const lightBuf = gl.createBuffer()               ; gl.bindBuffer(gl.ARRAY_BUFFER, lightBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(lightData), gl.STATIC_DRAW); const lightCount = lightData.length / 9;
  const SNOW = 1600; const snowArr = new Float32Array(SNOW * 9); const snowP           = []; for (let i = 0; i < SNOW; i++) snowP.push((Math.random() - 0.5) * 60, Math.random() * 30, (Math.random() - 0.5) * 60);
  const snowBuf = gl.createBuffer()               ;


  // ---------- state ----------
  const S = {
    phase: "title", mode: "mission", diff: 1, clock: 340, secPerMin: 6, preset: 0, fly: false, run: false, alarm: false, alarmT: 0,
    x: -55, y: 0, z: 34, vy: 0, yaw: 0, pitch: 0, step: 0, checkedIn: false, secDone: false, gateFound: false, passDone: false, scanned: false, boarded: false,
    fun: new Set(), escDir: 0, onEsc: false, scanT: -9, pgT: -9, paT: 0, score: 0, bought: []            , myCode: "FI450", boardMsg: "", t: 0, page: 0, lastHint: -99, missed: 0, startClock: 340,
  };
  let flights           = mkFlights();
  try { const raw = window.localStorage.getItem("kefgame_v1"); if (raw) { const o = JSON.parse(raw)                                                         ; if (o.flights && o.flights.length) flights = o.flights; if (o.msg) S.boardMsg = o.msg; if (typeof o.preset === "number") S.preset = o.preset; } } catch (e) { /* storage not available */ }
  const save = () => { try { window.localStorage.setItem("kefgame_v1", JSON.stringify({ flights, msg: S.boardMsg, preset: S.preset })); } catch (e) { /* ignore */ } };
  const gateIds = w.gates.map(g => g.id).filter((v, i, a) => a.indexOf(v) === i).sort((a, b) => a.charAt(0) === b.charAt(0) ? (parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10)) : a < b ? -1 : 1);
  const myFlight = ()         => flights.find(f => f.code === S.myCode) || flights[0];
  const sorted = () => flights.slice().sort((a, b) => a.time - b.time);
  // ---------- dynamic textures ----------
  const texE = (k        ) => w.tex.get(k);
  const bW = texE("boardW"), bT = texE("boardT");
  const boardOpts = ()            => ({ now: S.clock, page: S.page, msg: S.alarm ? "FIRE ALARM · Please follow staff instructions" : S.boardMsg, mine: S.phase === "play" && S.mode === "mission" ? S.myCode : "" });
  if (bW) bW.dyn = (c                          ) => { drawBoardWide(c, sorted(), boardOpts()); };
  if (bT) bT.dyn = (c                          ) => { drawBoardTall(c, sorted(), boardOpts()); };
  for (const id of gateIds) { const e = texE("gate_" + id); if (e) e.dyn = (c                          ) => { const now = S.clock; const f = sorted().find(fl => fl.gate === id && fTime(fl) - now > -10 && fStatus(fl, now).gateShown) || r8Synth(id, now); drawGateR8(c, id, f, now); }; }
  const refresh = (all         ) => { for (const e of texs) { if (!e.dyn || !e.mesh || !e.mesh.tex) continue; if (!all && e.key.indexOf("ci_") === 0) continue; const c = e.cv.getContext("2d")                            ; c.clearRect(0, 0, e.cv.width, e.cv.height); e.dyn(c); updTex(gl, e.mesh.tex, e.cv); } };
  refresh(true);
  // v14: free the 2D canvas memory of static sign/screen textures (already uploaded to the GPU).
  // Keeping hundreds of MB of canvases alive can make iPhone Safari run out of memory.
  for (const e of texs) { if (!e.dyn && e.cv) { e.cv.width = 0; e.cv.height = 0; } }
  w.tex.forEach(e => { if (!e.dyn && e.cv && !texs.includes(e)) { e.cv.width = 0; e.cv.height = 0; } });
  // ---------- navigation graph & people ----------
  const NODES       = [
    [-55, 0, 30], [-55, 0, 5], [-40, 0, -10], [-30, 0, -12], [-30, 0, -30], [-42, 0, -29], [-10, 0, -5], [8, 0, 12], [32, 0, 2], [60, 0, 22], [48, 0, -6], [48, 0, -28], [-72, 0, 0], [49, 0, 34],
    [-58, L2, -18], [-50, L2, -12], [-38, L2, -14], [-12, L2, -32], [10, L2, -31], [30, L2, -22], [12, L2, 0], [-6, L2, 20], [26, L2, 20], [52, L2, 0], [76, L2, -38], [120, L2, -38], [165, L2, -38], [205, L2, -38], [238, L2, -38],
    [-40, L2, -42], [-40, L2, -80], [-40, L2, -120], [-40, L2, -160], [-40, L2, -175], [-80, L2, -191], [-130, L2, -191], [-190, L2, -191], [0, L2, -191], [50, L2, -191], [95, L2, -191],
    [-60, 0, -190], [-120, 0, -190], [-190, 0, -190], [10, 0, -190], [80, 0, -190], [-40, 0, -176], [-126, L2, 38], [-100, L2, 38.5], [-86, L2, 36], [-127, L2, 11.5], [-100, L2, 11.5], [-120, 0, 31], [-100, 0, 25], [-86, 0, 24], [-70, 0, 24], [-110, L2, 43], [-60, L2, 4], [-40, L2, -2], [-62, 0, -26], [-30, 0, -40], [5, 0, -20],
  ];
  const EDGES             = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 12], [2, 6], [6, 7], [7, 8], [8, 9], [8, 10], [10, 11], [9, 13], [6, 3], [12, 2], [7, 13],
    [14, 15], [15, 16], [16, 17], [17, 18], [18, 19], [19, 20], [20, 17], [20, 21], [21, 22], [22, 23], [20, 22], [23, 19], [19, 24], [24, 25], [25, 26], [26, 27], [27, 28], [16, 29], [17, 29], [29, 30], [30, 31], [31, 32], [32, 33], [33, 34], [34, 35], [35, 36], [33, 37], [37, 38], [38, 39],
    [40, 41], [41, 42], [40, 43], [43, 44], [40, 45], [45, 43], [46, 47], [47, 48], [49, 50], [51, 52], [52, 53], [53, 54], [54, 0], [55, 47], [55, 46], [56, 57], [56, 14], [57, 16], [58, 59], [59, 60], [60, 6], [58, 5], [58, 2]];
  const ADJ             = NODES.map(() => []); for (const [a, b] of EDGES) { ADJ[a].push(b); ADJ[b].push(a); }
  const people           = []; const pr = rnd(77); (window       ).__P = people;
  const pick =     (a     )    => a[Math.floor(pr() * a.length)];
  const jackets = ["#1d2a44", "#2b2b2b", "#7a1f2b", "#3e6b4a", "#c9a227", "#5a6f8a", "#e8e2d4", "#2f5fb3", "#8a5a3a", "#d0d4da", "#e0218a", "#ff7a1a"].map(hex);
  const pants = ["#1c1f26", "#2c3e66", "#3a3a3a", "#5a4a3a", "#141414", "#6d7278"].map(hex); const skins = ["#f1c9a5", "#e0ac83", "#c68a62", "#8d5a3b", "#f6d7bf", "#5c3a24"].map(hex); const hairs = ["#2a1c12", "#6b4a2a", "#d9b56a", "#111111", "#a0522d", "#c9c9c9"].map(hex); const bags = ["#1b1b1b", "#c8102e", "#1f4f9a", "#d8c27a", "#e0218a", "#4a4a4a", "#7fb2d6"].map(hex);
  const mkP = (x        , y        , z        , mode        , node = -1)         => { const p         = { x, y, z, ry: pr() * 6.28, mode, node, next: -1, speed: 1.1 + pr() * 0.5, ph: pr() * 6.28, jacket: pick(jackets), pants: pick(pants), skin: pick(skins), hair: pick(hairs), bag: pr() < 0.6 ? pick(bags) : null, vest: null, h: 0.92 + pr() * 0.16, wait: pr() * 3, ox: (pr() - 0.5) * 3, oz: (pr() - 0.5) * 3, sitY: 0, evac: false, hat: pr() < 0.14 ? 1 : 0, coat: pr() < 0.32, pack: pr() < 0.22, hairL: pr() < 0.42, hatC: pick(bags) }; people.push(p); return p; };
  for (let i = 0; i < 230; i++) { const n = Math.floor(pr() * NODES.length); const nd = NODES[n]; mkP(nd[0] + (pr() - 0.5) * 4, nd[1], nd[2] + (pr() - 0.5) * 4, 0, n); }
  const seats = w.seats.slice(); for (const s of seats) if (pr() < ((s.y < 1 && (s.z < -180 || (s.x > 22 && s.z > -12))) ? 0.5 : 0.42)) { const p = mkP(s.x, s.y, s.z, 1); p.ry = s.ry; p.bag = pr() < 0.3 ? p.bag : null; }
  const queue = (pts            , y        , n        ) => { for (let i = 0; i < n; i++) { const t = i / n * (pts.length - 1); const k = Math.floor(t), f = t - k; const a = pts[k], b = pts[Math.min(k + 1, pts.length - 1)]; const p = mkP(a[0] + (b[0] - a[0]) * f, y, a[1] + (b[1] - a[1]) * f + 0.0, 2); p.ry = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])) + Math.PI; } };
  queue([[-31, 37], [-17, 37], [-17, 35], [-31, 35], [-31, 33], [-17, 33], [-17, 31]], L2, 22);
  queue([[-29.4, -177.5], [-29.4, -171]], L2, 5); queue([[-18.6, -177.5], [-18.6, -171]], L2, 4); for (let i = 0; i < 26; i++) { const n = 33 + Math.floor(pr() * 7); const nd = NODES[n]; mkP(nd[0] + (pr() - 0.5) * 6, L2, nd[2] + (pr() - 0.5) * 3, 0, n); } for (let i = 0; i < 4; i++) queue([[-74 + i * 10, 36], [-74 + i * 10, 32.3]], L2, 3);
  const staff = (x        , y        , z        , ry        , vest           , jacket    ) => { const p = mkP(x, y, z, 3); p.ry = ry; p.vest = vest; p.jacket = jacket; p.pants = hex("#1a1f2e"); p.bag = null; p.coat = false; p.pack = false; p.hat = vest ? 2 : 0; p.hatC = jacket; return p; };
  for (const q of R9.q) { const p = mkP(q[0], q[1], q[2], 2); p.ry = q[3]; p.bag = q[4] ? pick(bags) : null; if (!q[4] && pr() < 0.5) p.pack = true; }
  for (const t of R9.t) { const p = mkP(t[0], t[1], t[2], 2); p.ry = t[3]; p.bag = null; }
  for (const s of R9.s) staff(s[0], s[1], s[2], s[3], null, hex(s[4] === 0 ? "#1b2a5a" : s[4] === 2 ? "#c8102e" : "#26324a"));
  for (let i = 0; i < 4; i++) { const lx = -74 + i * 10; staff(lx + 1.2, L2, 22.5, -Math.PI / 2, hex("#d7ff1f"), hex("#141a2a")); staff(lx + 4.9, L2, 20, Math.PI / 2, null, hex("#141a2a")); staff(lx - 2.3, L2, 31.5, 0.3, hex("#d7ff1f"), hex("#141a2a")); }
  for (const bx of [-27.2, -24, -20.8]) staff(bx, L2, -182.0, Math.PI, null, hex("#0d1a33")); staff(-58.7, L2, -174, -Math.PI / 2, null, hex("#c8102e")); staff(-39.8, 0, -170, -Math.PI / 2, null, hex("#5a3a24"));
  for (const g of w.gates) { const fx = g.door[0] - g.x, fz = g.door[2] - g.z; const L = Math.hypot(fx, fz) || 1; staff(g.x - fx / L * 3.2 + (Math.abs(fz) > Math.abs(fx) ? 0.6 : 0), g.y, g.z - fz / L * 3.2, Math.atan2(fx, fz), null, hex("#1b3f94")); }
  for (const s of w.shops) { const cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2; staff(cx + 1, s.y, cz, s.face === "s" ? 0 : s.face === "n" ? Math.PI : s.face === "e" ? -Math.PI / 2 : Math.PI / 2, null, hex(s.name.indexOf("Duty") >= 0 ? "#c8102e" : "#222")); }
  for (const g of w.gates) { if (g.kind !== "bridge") continue; const [px, , pz] = g.planeAt; staff(px + 7, 0, pz + 3, pr() * 6, hex("#ff8a00"), hex("#20242c")); staff(px - 3, 0, pz - 20, pr() * 6, hex("#d7ff1f"), hex("#20242c")); }
  for (let i = 0; i < 20; i++) { const p = mkP(-100 + pr() * 220, 0.05, 41 + pr() * 4.5, 2); p.ry = pr() * 6; }

  // ---- r8 people: D gates, gate queues, baggage belts, meeting point ----
  for (const q of R8.dq) { if (pr() < 0.55) queue([[q[0], q[1]], [q[2], q[3]]], q[4], 4 + Math.floor(pr() * 4)); }
  for (const s of R8.wait) { const p = mkP(s[0], 0, s[1], 2); p.ry = s[2]; if (pr() < 0.5) p.bag = pick(bags); }
  for (let i = 0; i < 46; i++) { const n = 40 + Math.floor(pr() * 6); const nd = NODES[n]; mkP(nd[0] + (pr() - 0.5) * 8, 0, nd[2] + (pr() - 0.5) * 3, 0, n); }
  for (const b of R8.belt) { const p = mkP(b[0], 0, b[1], 2); p.ry = b[2] + (pr() - 0.5) * 0.4; p.bag = pr() < 0.5 ? pick(bags) : null; p.pack = pr() < 0.4; }
  for (const gq of R8.greet) { const p = mkP(gq[0], 0, gq[1], 2); p.ry = gq[2]; p.bag = null; }
  for (const t of R8.trol) { const p = mkP(t[0], 0, t[1], 2); p.ry = t[2]; p.bag = null; }
  for (let i = 0; i < 60; i++) { const n = [7, 8, 9, 10, 11, 11, 13][Math.floor(pr() * 7)]; const nd = NODES[n]; mkP(nd[0] + (pr() - 0.5) * 4, 0, nd[2] + (pr() - 0.5) * 4, 0, n); }
  for (let i = 0; i < 60; i++) { const x = -220 + pr() * 325; if (x > -30 && x < -18) continue; const z = pr() < 0.5 ? -188.6 + (pr() - 0.5) * 0.6 : -184.3 + (pr() - 0.5) * 0.8; const n2 = 1 + Math.floor(pr() * 3); for (let j = 0; j < n2; j++) { const p = mkP(x + j * 0.55, 0, z + (j % 2) * 0.5, 2); p.ry = j % 2 ? Math.PI * 0.5 : -Math.PI * 0.5; if (pr() < 0.6) p.bag = pick(bags); } }
  for (let i = 0; i < 50; i++) { const n = 40 + Math.floor(pr() * 6); const nd = NODES[n]; mkP(nd[0] + (pr() - 0.5) * 10, 0, nd[2] + (pr() - 0.5) * 3, 0, n); }
  for (const q of [[-52, -188.5, 1.2], [-51.4, -188.1, -1.9], [-47, -184.5, 0.4], [-46.4, -184.9, -2.6], [-45.8, -184.3, 2.0], [-42, -188.8, 1.5], [-41.4, -188.3, -1.6], [-38, -185, 0.9], [-36, -189, 1.6], [-35.4, -188.6, -1.5], [-33, -184.6, 1.0], [-32.4, -185, -2.2], [-49, -186.6, 1.57], [-44, -186.8, -1.4]]) { const p = mkP(q[0], 0, q[1], 2); p.ry = q[2]; p.bag = pr() < 0.7 ? pick(bags) : null; }

  // ---------- interactions wiring ----------
  const toastEl = document.createElement("div"); toastEl.className = "toast glass"; let toastT = 0;
  const toast = (s        , dur = 2.6) => { toastEl.textContent = s; toastEl.classList.add("show"); toastT = dur; };
  for (const it of w.inter) {
    if (it.kind === "checkin") { it.label = () => S.checkedIn ? "🧳 Drop a bag · Desk " + it.id.slice(4) : "Check in & drop bag · Desk " + it.id.slice(4); it.act = () => { spawnBag(it); if (S.checkedIn) { fun("bagdrop", "🧳 Bag on the belt — watch it ride away!"); return; } S.checkedIn = true; S.score += 200; S.fun.add("bagdrop"); chime(); toast("✅ Bag dropped — it's riding the belt! Boarding pass for " + S.myCode + " printed", 3.2); }; }
    if (it.kind === "security") { it.label = () => S.checkedIn ? "🟢 Walk through the scanner" : "Check in first (desks 21–24)"; it.act = () => { if (!S.checkedIn) { toast("You need a boarding pass first — check in at desks 21–24 in the check-in hall (Level 2)."); return; } beepSfx(false); fun("scanner", "🟢 Beep-beep! Scanner says: all clear"); }; }
    if (it.kind === "passport") { it.any = true; it.pri = () => S.passDone ? 0 : 3; it.label = () => S.passDone ? "🛂 Passport stamped ✓ · get another stamp" : "🛂 Show passport"; it.act = () => { if (S.mode === "mission" && !S.secDone) { toast("Go through security first"); return; } const first = !S.passDone; S.passDone = true; stampSfx(); if (first) { S.score += 150; S.fun.add("stamp"); chime(); toast("🛂 STAMP! Passport checked — the gates are open. Ride the escalator down to the D gates ↓", 3.8); } else fun("stamp", "🛂 Ka-chunk! Another stamp for your collection"); }; }
    if (it.kind === "buy") { const names = { bakad: ["pastry", "🥐 Warm kanilsnúður from Bakað"], elda: ["burger", "🍔 Juicy burger from Elda"] }; it.act = () => { const nm = names[it.id] || [it.id, it.id]; if (S.bought.indexOf(it.id) < 0) S.bought.push(it.id); popSfx(); fun(nm[0], nm[1] + " — yum!"); }; }
  }
  w.inter.push({ x: -56, y: L2, z: -10, r: 4, kind: "buy", id: "duty", label: () => "🍫 Buy Icelandic chocolate at Duty Free", act: () => { if (S.bought.indexOf("duty") < 0) S.bought.push("duty"); popSfx(); fun("chocolate", "🍫 A bar of Nói Síríus chocolate — yum!"); } });
  w.inter.push({ x: 70, y: L2, z: 4, r: 3.5, kind: "buy", id: "jomf", label: () => "🥪 Order smørrebrød at Jómfrúin", act: () => { if (S.bought.indexOf("jomf") < 0) S.bought.push("jomf"); popSfx(); fun("smorre", "🥪 Smørrebrød at Jómfrúin — delicious!"); } });
  const r15buy = (x, y, z, r, id, funId, label, msg) => w.inter.push({ x, y, z, r, kind: "buy", id, any: true, pri: 0.6, label: () => label, act: () => { if (S.bought.indexOf(id) < 0) S.bought.push(id); popSfx(); fun(funId, msg); } });
  r15buy(-60, L2, 6, 3.5, "puffin", "souvenir", "🐧 Buy a puffin plush souvenir", "🐧 A fluffy puffin plush is coming home with you");
  r15buy(-54.6, L2, -174, 3, "hotdog", "hotdog", "🌭 Get a Reykjavík hot dog", "🌭 Pylsa með öllu — crispy onions, remoulade & sweet mustard!");
  r15buy(-38, 0, -172.2, 3, "coffee", "coffee", "☕ Hot chocolate & kleina", "☕ Hot chocolate and a twisty kleina doughnut");
  for (const s of w.shops) { const cx = (s.x0 + s.x1) / 2, cz = (s.z0 + s.z1) / 2; if (s.name === "Blue Lagoon") r15buy(cx, s.y, cz, 5, "lagoon", "lagoon", "💆 Try a Blue Lagoon silica mud mask", "💆 Silica mud mask on — you look super relaxed 😎"); if (s.name === "Rammagerðin") r15buy(cx, s.y, cz, 5, "lopi", "sweater", "🧶 Try on a lopapeysa wool sweater", "🧶 Cosy lopapeysa on — ready for an Icelandic winter"); }
  for (const a of w.alarms) w.inter.push({ x: a[0], y: a[1] - 1.4, z: a[2], r: 2.2, kind: "alarm", id: "alarm", label: () => S.alarm ? "Reset the fire alarm" : "Pull the fire alarm 🔥", act: () => setAlarm(!S.alarm) });
  for (const b of w.boardSpots) w.inter.push({ x: b[0], y: b[1] > 4 ? (b[1] > 8 ? L2 : 0) : b[1] - 1, z: b[2], r: 6, kind: "board", id: "board", label: () => "✏️ Edit flight board", act: () => openEditor() });
  for (const g of w.gates) {
    w.inter.push({ x: g.x, y: g.y, z: g.z, r: 2.6, kind: "gate", id: g.id, label: () => gateLabel(g), act: () => gateAct(g) });
    if (g.kind === "bridge") w.inter.push({ x: g.door[0], y: g.door[1], z: g.door[2], r: 2.2, kind: "door", id: g.id, label: () => S.scanned && myFlight().gate === g.id ? "Board the plane ✈" : "Aircraft door · " + g.id, act: () => { if (S.scanned && myFlight().gate === g.id) finish(); else toast("Scan your boarding pass at the gate first"); } });
  }
  function gateLabel(g          )         { const f = myFlight(); if (S.mode !== "mission") return "📢 Call boarding · Gate " + g.id; if (f.gate !== g.id) return "📢 Call boarding · " + g.id + " (not your gate)"; if (S.scanned) return g.kind === "bus" ? "Board the bus 🚌" : "Walk the jet bridge →"; return "Scan boarding pass · " + g.id; }
  function gateAct(g          ) {
    if (S.mode !== "mission") { boardCall(g); return; } const f = myFlight(); const st = fStatus(f, S.clock);
    if (f.gate !== g.id) { boardCall(g); toast("📢 You called boarding at " + g.id + "! Your own flight " + f.code + " leaves from " + (st.gateShown ? f.gate : "a gate shown at " + hm(fTime(f) - 50)), 3.6); return; } if (false) { toast("" + f.code + " leaves from " + (st.gateShown ? f.gate : "a gate shown at " + hm(fTime(f) - 50))); return; }
    if (!S.secDone) { toast("Go through security first"); return; }
    if (g.id.charAt(0) === "D" && !S.passDone) { toast("Non-Schengen flight: show your passport first"); return; }
    if (st.key === "wait" || st.key === "Go to Gate" || st.key === "On time" || st.key === "Delayed") { toast("Boarding hasn't started yet — it opens at " + hm(fTime(f) - 30) + ". Grab a seat!"); return; }
    if (S.scanned) { if (g.kind === "bus") finish(); return; }
    S.scanned = true; S.score += 200; chime(); crowdBoard(g); if (g.kind === "bus") { toast("✅ Boarding pass OK — board the bus!"); } else toast("✅ Boarding pass OK — walk down the jet bridge to the plane!");
  }
  // ---------- audio ----------
  let ac                      = null; let siren                        = null; let sirenG                  = null;
  const audio = ()                      => { try { if (!ac) { const Ctx = (window                                                                                               ).AudioContext || (window                                                           ).webkitAudioContext; if (Ctx) ac = new Ctx(); } if (ac && ac.state === "suspended") void ac.resume(); } catch (e) { ac = null; } return ac; };
  function chime() { const a = audio(); if (!a) return; const t = a.currentTime; for (const [f, d] of [[659, 0], [523, 0.32]]              ) { const o = a.createOscillator(); const g = a.createGain(); o.type = "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(0.18, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + d + 0.9); o.connect(g); g.connect(a.destination); o.start(t + d); o.stop(t + d + 1); } }
  // ---------- v15: fun activities, sounds, boarding calls ----------
  const FUN_IDS = ["hotdog", "coffee", "pastry", "burger", "chocolate", "souvenir", "sweater", "smorre", "lagoon", "bagdrop", "scanner", "stamp", "boardcall", "escalator", "jump"];
  const R15 = { drops: [], flap: 0 }; const BAGC = ["#c8102e", "#1f4f9a", "#1b1b1b", "#f5c518", "#2f7a3a", "#e0218a", "#ff8a1f", "#6fb7ff", "#8a5a3c", "#d8d8d8"].map(hex);
  function fun(id, msg, pts = 50) { const first = !S.fun.has(id); if (first) { S.fun.add(id); S.score += pts; } toast(msg + (first ? "  +" + pts + " ⭐ · 🎉 " + S.fun.size + "/" + FUN_IDS.length : ""), 3.2); updHud(true); }
  function tone(f, t0, dur, type = "sine", vol = 0.15, f2 = 0) { const a = audio(); if (!a) return; try { const t = a.currentTime + t0; const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05); } catch (e) { /* audio not ready */ } }
  function stampSfx() { tone(140, 0, 0.18, "square", 0.2, 60); tone(90, 0.02, 0.25, "sine", 0.3, 45); tone(1200, 0.28, 0.12, "triangle", 0.08); }
  function beepSfx(bad) { if (bad) tone(880, 0, 0.6, "square", 0.07); else { tone(1320, 0, 0.09, "square", 0.06); tone(1760, 0.12, 0.12, "square", 0.06); } }
  function popSfx() { tone(520, 0, 0.12, "triangle", 0.12, 900); tone(1040, 0.1, 0.15, "sine", 0.08); }
  function spawnBag(it) { R15.drops.push({ x0: S.x, z0: S.z, x1: it.x, z1: it.z, y: it.y, t: 0, c: BAGC[Math.floor(Math.random() * BAGC.length)] }); popSfx(); }
  function crowdBoard(g) { let n = 0; for (const p of people) { if (p.brd || p.mode === 3) continue; if (Math.abs(p.y - g.y) > 1.5) continue; if (Math.hypot(p.x - g.x, p.z - g.z) > 26) continue; p.brd = { gx: g.x, gz: g.z, tx: g.door[0], tz: g.door[2], ox: p.x, oy: p.y, oz: p.z, om: p.mode, ory: p.ry, t: 0, stage: 0 }; p.mode = 0; n++; if (n >= 18) break; } return n; }
  function boardCall(g) { const now = S.clock; const fl = sorted().find(x => x.gate === g.id && fTime(x) - now > -10) || r8Synth(g.id, now); const a = audio(); if (a) { try { paChime(a, a.currentTime + 0.05); } catch (e) { /* */ } } paShow(fl.airline + " flight " + fl.code + " to " + fl.dest + " is now boarding at gate " + g.id + " · Góða ferð!"); clearTimeout(S.paT); S.paT = setTimeout(() => { if (!paRec) paHide(); }, 7000); const n = crowdBoard(g); fun("boardcall", "📢 Boarding call! " + n + " passengers head for " + (g.kind === "bus" ? "the bus" : "the jet bridge") + " at " + g.id); }
  function setAlarm(on         ) {
    S.alarm = on; const a = audio();
    if (on) { for (const s of w.shops) s.target = 0; for (const p of people) if (p.mode === 0) p.evac = true; toast("🚨 FIRE ALARM! Shutters closing — everyone heads for the exits"); if (a) { siren = a.createOscillator(); sirenG = a.createGain(); siren.type = "square"; siren.frequency.value = 700; sirenG.gain.value = 0.05; siren.connect(sirenG); sirenG.connect(a.destination); siren.start(); } }
    else { for (const s of w.shops) s.target = 1; for (const p of people) p.evac = false; toast("✅ Alarm reset — all clear"); if (siren) { try { siren.stop(); } catch (e) { /* stopped */ } siren = null; } }
    refresh(false); updHud(true);
  }


  // ---------- UI ----------
  const el = (tag        , cls        , html = "")              => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.textContent = html; return e; };
  const esc = (s        ) => s.replace(/[&<>"]/g, (c        ) => c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : "&quot;");
  const alarmBar = el("div", "alarmbar"); root.appendChild(alarmBar);
  const top = el("div", "top"); const locEl = el("div", "loc glass"); const clockEl = el("div", "clock glass"); top.appendChild(locEl); top.appendChild(clockEl); root.appendChild(top);
  const mission = el("div", "mission glass"); root.appendChild(mission); mission.addEventListener("click", (e       ) => { e.stopPropagation(); mission.classList.toggle("open"); });
  const compass = el("div", "compass glass"); root.appendChild(compass);
  const mmCv = document.createElement("canvas"); mmCv.className = "mm"; mmCv.width = 236; mmCv.height = 236; root.appendChild(mmCv); const mmc = mmCv.getContext("2d")                            ;
  const side = el("div", "side"); root.appendChild(side);
  const mkIB = (icon        , title        , fn            ) => { const b = el("button", "ib glass", icon)                     ; b.title = title;  b.addEventListener("click", (e       ) => { e.stopPropagation(); audio(); fn(); }); side.appendChild(b); return b; };
  const bMenu = mkIB("☰", "Menu", () => openMenu());
  const bWx = mkIB(PRESETS[S.preset].icon, "Weather & time", () => { S.preset = (S.preset + 1) % PRESETS.length; bWx.textContent = PRESETS[S.preset].icon; toast(PRESETS[S.preset].icon + "  " + PRESETS[S.preset].name); save(); });
  const bFly = mkIB("🚁", "Walk / fly camera", () => toggleFly());
  const bRun = mkIB("🏃", "Run", () => { S.run = !S.run; bRun.classList.toggle("on", S.run); });
  const bEdit = mkIB("🪧", "Edit flight boards", () => openEditor());
  const bShut = mkIB("🛍️", "Open / close all shop shutters", () => { const anyOpen = w.shops.some(s => s.target > 0.5); for (const s of w.shops) s.target = anyOpen ? 0 : 1; toast(anyOpen ? "Shutters coming down on every shop" : "Shops open again"); });
  const bAlarm = mkIB("🚨", "Fire alarm", () => setAlarm(!S.alarm));

  // ---------- r9: PA announcements in Dominik's own voice ----------
  const paBanner = el("div", "pabanner glass"); paBanner.style.display = "none"; root.appendChild(paBanner);
  const paPanel = el("div", "papanel glass"); paPanel.style.display = "none"; root.appendChild(paPanel);
  for (const ev of ["pointerdown", "touchstart", "mousedown", "click", "keydown"]) paPanel.addEventListener(ev, (e       ) => e.stopPropagation());
  let paRec                       = null, paChunks         = [], paBlob              = null, paUrl = "", paStream                     = null, paT0 = 0, paTimer = 0, paBusy = false;
  const paHead = el("div", "pahead"); const paTitle = el("b", "", "📢 PA announcement"); const paX = el("button", "pax", "✕")                     ; paHead.appendChild(paTitle); paHead.appendChild(paX); paPanel.appendChild(paHead);
  const paStatus = el("div", "pastatus", "Record your own announcement with the microphone. It stays on this phone only."); paPanel.appendChild(paStatus);
  const paRow = el("div", "parow"); paPanel.appendChild(paRow);
  const pbRec = el("button", "pabtn rec", "⏺ Record")                     ; const pbPlay = el("button", "pabtn", "▶ Listen")                     ; const pbGo = el("button", "pabtn go", "📢 Make announcement")                     ;
  paRow.appendChild(pbRec); paRow.appendChild(pbPlay); paPanel.appendChild(pbGo); pbPlay.disabled = true; pbGo.disabled = true;
  const paSub = el("div", "pasub", "Caption (optional, or use it instead of your voice)"); paPanel.appendChild(paSub);
  const paTxt = document.createElement("textarea"); paTxt.className = "patxt"; paTxt.rows = 2; paTxt.maxLength = 160; paTxt.placeholder = "e.g. Final call for flight FI544 to Paris at gate A1"; paPanel.appendChild(paTxt);
  const paPre = el("div", "papre"); paPanel.appendChild(paPre);
  for (const t of ["Final call for flight FI544 to Paris, please go to gate A1 now.", "Icelandair flight FI450 to London is now boarding at gate A11.", "Please do not leave your baggage unattended.", "Welcome to Keflavík Airport · Velkomin til Íslands!"]) { const b = el("button", "pachip", t.length > 34 ? t.slice(0, 32) + "…" : t)                     ; b.addEventListener("click", () => { paTxt.value = t; pbCap.disabled = false; }); paPre.appendChild(b); }
  const pbCap = el("button", "pabtn", "🔔 Chime + caption only")                     ; paPanel.appendChild(pbCap);
  paTxt.addEventListener("input", () => { pbCap.disabled = !paTxt.value.trim(); }); pbCap.disabled = true;
  const paSay = (s        ) => { paStatus.textContent = s; };
  const paShow = (txt        ) => { paBanner.replaceChildren(el("b", "", "📢 PA announcement"), el("span", "", txt || "Listen to the announcement…")); paBanner.style.display = "block"; };
  const paHide = () => { paBanner.style.display = "none"; paBusy = false; };
  const paChime = (a              , t        ) => { for (const [f, d] of [[784, 0], [659, 0.42], [523, 0.84]]              ) { const o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(); o.type = "sine"; o2.type = "triangle"; o.frequency.value = f; o2.frequency.value = f * 2; g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(0.28, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + d + 1.3); const g2 = a.createGain(); g2.gain.value = 0.12; o.connect(g); o2.connect(g2); g2.connect(g); g.connect(a.destination); o.start(t + d); o2.start(t + d); o.stop(t + d + 1.4); o2.stop(t + d + 1.4); } return 2.0; };
  const paImpulse = (a              ) => { const n = Math.floor(a.sampleRate * 1.6); const b = a.createBuffer(2, n, a.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); } return b; };
  async function paAnnounce(useVoice         ) {
    if (paBusy) return; const a = audio(); paBusy = true; const cap = paTxt.value.trim(); paShow(cap); paPanel.style.display = "none";
    if (!a) { setTimeout(paHide, 6000); return; }
    const lead = paChime(a, a.currentTime + 0.05);
    if (!useVoice || !paBlob) { setTimeout(paHide, Math.max(5000, cap.length * 70)); return; }
    try {
      const buf = await a.decodeAudioData(await paBlob.arrayBuffer());
      const src = a.createBufferSource(); src.buffer = buf; const hp = a.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 280; const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3600; const comp = a.createDynamicsCompressor(); const dry = a.createGain(); dry.gain.value = 1.0; const wet = a.createGain(); wet.gain.value = 0.32; const cv2 = a.createConvolver(); cv2.buffer = paImpulse(a);
      src.connect(hp); hp.connect(lp); lp.connect(comp); comp.connect(dry); dry.connect(a.destination); comp.connect(cv2); cv2.connect(wet); wet.connect(a.destination);
      src.start(a.currentTime + lead); src.onended = () => setTimeout(paHide, 1200);
    } catch (e) { const au = new Audio(paUrl); setTimeout(() => { void au.play().catch(() => paHide()); }, lead * 1000); au.onended = () => setTimeout(paHide, 800); }
  }
  async function paStart() {
    const md = navigator.mediaDevices; const MR = (window                                                       ).MediaRecorder;
    if (!md || !md.getUserMedia || !MR) { paSay("🎙️ This browser can't record here. You can still type an announcement and play it with the chime."); return; }
    try { paStream = await md.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { paSay("🚫 Microphone blocked. In Safari tap aA → Website Settings → Microphone → Allow, then try again. You can still type an announcement below."); return; }
    const types = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/aac"]; const mt = types.find(t => MR.isTypeSupported && MR.isTypeSupported(t));
    paChunks = []; paRec = mt ? new MR(paStream, { mimeType: mt }) : new MR(paStream);
    paRec.ondataavailable = (e           ) => { if (e.data && e.data.size) paChunks.push(e.data); };
    paRec.onstop = () => { if (paStream) paStream.getTracks().forEach(t => t.stop()); paStream = null; paBlob = new Blob(paChunks, { type: (paRec && paRec.mimeType) || mt || "audio/mp4" }); if (paUrl) URL.revokeObjectURL(paUrl); paUrl = URL.createObjectURL(paBlob); pbPlay.disabled = false; pbGo.disabled = false; pbRec.textContent = "⏺ Record again"; pbRec.classList.remove("on"); clearInterval(paTimer); paSay("✅ Recorded " + Math.round((performance.now() - paT0) / 1000) + " s. Tap Listen, or Make announcement to play it over the PA."); };
    paRec.start(); paT0 = performance.now(); pbRec.textContent = "⏹ Stop"; pbRec.classList.add("on");
    paTimer = setInterval(() => { const s = (performance.now() - paT0) / 1000; paSay("🔴 Recording… " + s.toFixed(0) + " s (max 60 s)"); if (s > 60 && paRec && paRec.state === "recording") paRec.stop(); }, 250);
  }
  pbRec.addEventListener("click", () => { audio(); if (paRec && paRec.state === "recording") paRec.stop(); else void paStart(); });
  pbPlay.addEventListener("click", () => { if (paUrl) void new Audio(paUrl).play(); });
  pbGo.addEventListener("click", () => { void paAnnounce(true); });
  pbCap.addEventListener("click", () => { void paAnnounce(false); });
  paX.addEventListener("click", () => { paPanel.style.display = "none"; });
  const bPA = mkIB("📢", "PA announcement (your voice)", () => { paPanel.style.display = paPanel.style.display === "none" ? "block" : "none"; });
  void bPA;
  void bMenu; void bEdit; void bShut;
  const act = el("button", "act")                     ; root.appendChild(act);
  const joy = (() => { const j = el("div", "joy"); j.appendChild(document.createElement("i")); return j; })(); root.appendChild(joy); const knob = joy.firstChild               ;
  const hint = el("div", "hint", "Left thumb: walk · Right thumb: look"); root.appendChild(hint); setTimeout(() => { hint.style.opacity = "0"; }, 9000);
  const flyBox = el("div", "fly"); root.appendChild(flyBox);
  const upB = el("button", "ib glass", "⬆️")                     , dnB = el("button", "ib glass", "⬇️")                     ; flyBox.appendChild(upB); flyBox.appendChild(dnB);
  let flyUp = 0; const hold = (b                   , v        ) => { b.addEventListener("pointerdown", (e              ) => { e.stopPropagation(); flyUp = v; }); b.addEventListener("pointerup", () => { flyUp = 0; }); b.addEventListener("pointerleave", () => { flyUp = 0; }); };
  hold(upB, 1); hold(dnB, -1);
  root.appendChild(toastEl);
  const bigmap = el("div", "bigmap"); const bmCv = document.createElement("canvas"); bmCv.width = 900; bmCv.height = 900; bigmap.appendChild(bmCv); root.appendChild(bigmap); bigmap.addEventListener("click", () => { bigmap.style.display = "none"; });
  mmCv.addEventListener("click", (e       ) => { e.stopPropagation(); bigmap.style.display = "flex"; drawMap(bmCv.getContext("2d")                            , 900, 900, true); });
  let ovl                     = null;
  const closeOvl = () => { if (ovl) { ovl.remove(); ovl = null; } };
  const showOvl = (...kids       )              => { closeOvl(); ovl = h("div", { cls: "ovl" }, h("div", { cls: "card glass" }, ...kids)); root.appendChild(ovl); ovl.addEventListener("pointerdown", (e       ) => e.stopPropagation()); return ovl; };
  const on = (o             , sel        , fn            ) => { const b = o.querySelector(sel); if (b) b.addEventListener("click", (e       ) => { e.stopPropagation(); audio(); fn(); }); };
  const setHudVisible = (v         ) => { for (const e of [top, mission, compass, mmCv, side, hint]) e.style.display = v ? "" : "none"; if (!v) { act.style.display = "none"; } };
  // ---------- map drawing ----------
  const areaColor = (n        )         => n.indexOf("Security") >= 0 ? "#e2672a" : n.indexOf("Duty") >= 0 ? "#2a9aa0" : n.indexOf("Saga") >= 0 ? "#6a4a8a" : n.indexOf("Gate") >= 0 || n.indexOf("Pier") >= 0 || n.indexOf("Wing") >= 0 ? "#3a5fc8" : n.indexOf("Check-in") >= 0 ? "#4a5a7a" : n.indexOf("Arrivals") >= 0 || n.indexOf("Baggage") >= 0 ? "#3a7a5a" : n.indexOf("Outside") >= 0 || n.indexOf("Car") >= 0 ? "#555a62" : n.indexOf("Jet") >= 0 ? "#7a8a9a" : "#c9b98f";
  function drawMap(c                          , W        , H        , big         ) {
    const lvl = S.y > 3 ? 1 : 0; const sc = big ? W / 520 : 1.25; const cx = big ? 0 : S.x, cz = big ? -80 : S.z;
    c.save(); c.fillStyle = "#10182c"; c.fillRect(0, 0, W, H); c.translate(W / 2, H / 2); c.scale(sc, sc); c.translate(-cx, -cz);
    c.fillStyle = "#1c2840"; c.fillRect(-290, -300, 600, 250);
    for (const a of w.areas) { const al = a.y > 3 ? 1 : 0; if (al !== lvl && !(a.name.indexOf("Outside") >= 0 || a.name.indexOf("Car") >= 0)) continue; c.fillStyle = areaColor(a.name); c.globalAlpha = 0.9; c.fillRect(a.x0, a.z0, a.x1 - a.x0, a.z1 - a.z0); }
    c.globalAlpha = 1; for (const s of w.shops) { if ((s.y > 3 ? 1 : 0) !== lvl) continue; c.fillStyle = s.target > 0.5 ? "#e8e0d0" : "#777"; c.fillRect(s.x0, s.z0, s.x1 - s.x0, s.z1 - s.z0); }
    c.font = "bold " + (big ? 7 : 9) + "px sans-serif"; c.textAlign = "center"; c.fillStyle = "#fff";
    for (const g of w.gates) { if ((g.y > 3 ? 1 : 0) !== lvl) continue; c.fillStyle = gateColor(g.id); c.beginPath(); c.arc(g.x, g.z, big ? 3.5 : 4.5, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillText(g.id, g.x, g.z + (big ? 2.5 : 3)); }
    if (big) { c.font = "bold 6px sans-serif"; for (const s of w.shops) if ((s.y > 3 ? 1 : 0) === lvl) { c.fillStyle = "#111"; c.fillText(s.name, (s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2 + 2); } }
    const tg = target(); if (tg) { c.strokeStyle = "#ffe27a"; c.lineWidth = 2.5 / sc * 2; c.beginPath(); c.arc(tg[0], tg[2], 6, 0, 7); c.stroke(); }
    c.translate(S.x, S.z); c.rotate(-S.yaw); c.fillStyle = "#ffe27a"; c.strokeStyle = "#000"; c.lineWidth = 1 / sc; const k = big ? 7 : 6; c.beginPath(); c.moveTo(0, -k * 1.4); c.lineTo(k, k); c.lineTo(0, k * 0.5); c.lineTo(-k, k); c.closePath(); c.fill(); c.stroke();
    c.restore(); if (big) { c.fillStyle = "#fff"; c.font = "bold 26px sans-serif"; c.textAlign = "left"; c.fillText(lvl ? "Level 2 · Check-in, security, shops & gates" : "Level 1 · Arrivals, baggage reclaim & D gates", 24, 44); c.font = "18px sans-serif"; c.fillText("Tap to close · N ↑", 24, 72); }
  }
  // ---------- objectives ----------
  const deskPos     = [-103.4, L2, 25];
  function target()            {
    if (S.phase !== "play" || S.mode !== "mission") return null; const f = myFlight(); const g = w.gates.find(gg => gg.id === f.gate);
    if (!S.checkedIn) return deskPos; if (!S.secDone) return [-54, L2, 34]; if (!S.gateFound) return [13, L2, -4];
    if (g && g.id.charAt(0) === "D" && !S.passDone) return [-25.6, L2, -178.4]; if (!S.scanned) return g ? [g.x, g.y, g.z] : null; return g ? g.door : null;
  }
  let r9WpLbl = "";
  function waypoint(tg    )     {
    const zone = (x        , y        , z        )         => {
      if (z > 40.3) return y > 3 ? "deck" : "out";
      if (y <= 3 && z < -196.4 && z > -201 && x > -28.0 && x < -20.0) return "southLE";
      if (z < -165) return y > 3 ? "southU" : "southL";
      if (x < -80.2) return y > 3 ? "wingU" : "wingL";
      if (y > 3 && x > 80.2) return "east";
      if (y > 3 && z < -50.2) return "pier";
      if (y > 3 && x < -36 && z < 8.2 && z > -32) return "duty";
      if (y > 3 && ((x < -34 && z >= 8.2) || (x < -14 && z > 25))) return "sec";
      return y > 3 ? "mainU" : "mainL";
    };
    const E                                     = [
      ["out", "deck", [-62, 0, 43], [-82, L2, 43], "Stairs"], ["deck", "wingU", [-109.5, L2, 42.5], [-109.5, L2, 37], "Doors"],
      ["out", "wingL", [-122.5, 0, 42.5], [-122.5, 0, 37], "Doors"], ["out", "mainL", [-55, 0, 42.5], [-55, 0, 37], "Doors"], ["out", "mainL", [49, 0, 42.5], [49, 0, 37], "Doors"],
      ["wingL", "wingU", [-87, 0, 31.8], [-87, L2, 12.2], "Escalator"], ["wingL", "mainL", [-83, 0, 24], [-77, 0, 24], ""],
      ["wingU", "sec", [-83, L2, 35], [-76, L2, 35], "Security"], ["mainL", "sec", [-25, 0, 3.4], [-25, L2, 27], "Escalator"],
      ["sec", "duty", [-56, L2, 11], [-58, L2, 5], "Duty Free"], ["duty", "mainU", [-39, L2, -19], [-32, L2, -19], "All gates"],
      ["mainU", "east", [76, L2, -38], [84, L2, -38], "Gates A1–A6"], ["mainU", "pier", [-36.5, L2, -44], [-36.5, L2, -55], "Gates A11–16 · C · D"],
      ["pier", "southU", [-36.5, L2, -162], [-36.5, L2, -170], ""], ["southU", "southLE", [-25.9, L2, -182.9], [-25.9, 0, -198.3], "Escalator"], ["southLE", "southL", [-27, 0, -198.6], [-31.5, 0, -198.4], "D gates"],
    ];
    const za = zone(S.x, S.y, S.z), zb = zone(tg[0], tg[1], tg[2]); r9WpLbl = "";
    { const ef = escFloor(S.x, S.z, S.y); if (ef) { const up = Math.abs(tg[1] - ef.y1) < Math.abs(tg[1] - ef.y0); r9WpLbl = up ? "Escalator ↑" : "Escalator ↓"; const lx = Math.max(ef.x0 + 0.9, Math.min(ef.x1 - 0.9, S.x)), lz = Math.max(ef.z0 + 0.9, Math.min(ef.z1 - 0.9, S.z)); const axZ = ef.ax === 1 || ef.ax === 3; const sg = (ef.ax === 3 || ef.ax === 2 ? 1 : -1) * (up ? 1 : -1); if (axZ && Math.abs(S.x - lx) > 0.25) return [lx, S.y, S.z + 0.5 * sg]; if (!axZ && Math.abs(S.z - lz) > 0.25) return [S.x + 0.5 * sg, S.y, lz]; if (ef.ax === 3) return up ? [lx, ef.y1, ef.z1 + 1.4] : [lx, ef.y0, ef.z0 - 1.4]; if (ef.ax === 1) return up ? [lx, ef.y1, ef.z0 - 1.4] : [lx, ef.y0, ef.z1 + 1.4]; if (ef.ax === 2) return up ? [ef.x1 + 1.4, ef.y1, lz] : [ef.x0 - 1.4, ef.y0, lz]; return up ? [ef.x0 - 1.4, ef.y1, lz] : [ef.x1 + 1.4, ef.y0, lz]; } }
    if (za === zb) return aroundEsc(tg);
    const prev                         = {}; const seen                          = { [za]: true }; const qq = [za];
    while (qq.length) { const z = qq.shift()          ; if (z === zb) break; E.forEach((e, k) => { const o = e[0] === z ? e[1] : e[1] === z ? e[0] : ""; if (o && !seen[o]) { seen[o] = true; prev[o] = k; qq.push(o); } }); }
    if (!seen[zb]) return tg;
    let cur = zb; let ek = prev[cur]; while (true) { const e = E[ek]; const from = e[0] === cur ? e[1] : e[0]; if (from === za) break; cur = from; ek = prev[cur]; }
    let e = E[ek]; if (e[0] === "southLE" && e[1] === "southL" && ((za === "southLE" ? tg[0] : S.x) > -24)) e = ["southLE", "southL", [-21, 0, -198.6], [-16.5, 0, -198.4], "D gates"]; if (e[0] === "southU" && e[1] === "southLE") { const lx = za === "southU" ? -25.9 : -22.1; e = ["southU", "southLE", [lx, L2, -182.9], [lx, 0, -198.3], "Escalator"]; } const mine = e[0] === za ? e[2] : e[3], other = e[0] === za ? e[3] : e[2];
    const lv = other[1] - mine[1]; const nm = e[0] === za ? e[4] : ({ "Security": "Check-in", "Duty Free": "Security", "All gates": "Duty Free", "Gates A1–A6": "All gates", "Gates A11–16 · C · D": "Main lounge" }                          )[e[4]] ?? e[4]; r9WpLbl = Math.abs(lv) > 2 ? nm + (lv > 0 ? " ↑" : " ↓") : nm;
    const dm = Math.hypot(S.x - mine[0], S.z - mine[2]), po = Math.hypot(S.x - other[0], S.z - other[2]), mo = Math.hypot(mine[0] - other[0], mine[2] - other[2]);
    return dm < 2.2 || (po < mo && dm < mo + 3) ? other : aroundEsc(mine);
  }
  const STEPS = ["Check in at desks 21–24 (Level 2, west hall)", "Clear security (Level 2)", "Find your gate on a flight board", "Passport control (D gates)", "Scan your boarding pass at the gate", "Walk the jet bridge & board"];
  let hudCache = "";
  function updHud(force = false) {
    const f = myFlight(); const st = fStatus(f, S.clock); const isD = f.gate.charAt(0) === "D";
    const done = [S.checkedIn, S.secDone, S.gateFound, S.passDone, S.scanned, S.boarded]; let cur = done.findIndex((d, i) => !d && (i !== 3 || isD));
    let a = w.areas.filter(ar => S.x >= ar.x0 && S.x <= ar.x1 && S.z >= ar.z0 && S.z <= ar.z1 && Math.abs(ar.y - (S.y > 3 ? L2 : 0)) < 2).map(ar => ar.name)[0] || (S.fly ? "Flying over BIKF" : "Keflavík Airport");
    if (S.y > 2.5 && S.y < 5.2 && !S.fly) a = "Jet bridge";
    const lvl = S.fly ? "Bird's-eye" : S.y > 3 ? "Level 2" : "Level 1";
    const key = [a, lvl, hm(S.clock), f.code, f.gate, st.text, cur, S.score, S.mode, S.alarm, S.phase, S.fun.size].join("|");
    if (key === hudCache && !force) return; hudCache = key;
    locEl.replaceChildren(h("small", {}, "KEF · BIKF · " + lvl), a);
    clockEl.replaceChildren(hm(S.clock), h("small", {}, S.alarm ? "🚨 ALARM" : "LOCAL TIME"));
    if (S.mode === "mission" && S.phase === "play") {
      mission.style.display = "";
      const gTxt = st.gateShown ? f.gate : "—"; const gc = st.gateShown ? gateColor(f.gate) : "#3a4566";
      mission.replaceChildren(h("div", { cls: "bp" }, h("div", {}, h("div", { cls: "code" }, "✈ " + f.code), h("div", { cls: "dest" }, f.dest + " · " + hm(fTime(f))), h("div", { cls: "dest", css: "opacity:.95" }, st.text)), h("div", { cls: "gatepill", css: "background:" + gc }, gTxt)),
        h("ul", { cls: "steps" }, STEPS.map((s, i) => (i === 3 && !isD) ? null : h("li", { cls: done[i] ? "done" : i === cur ? "cur" : "" }, (done[i] ? "✓ " : i === cur ? "▸ " : "· ") + s))), h("div", { cls: "score" }, h("span", {}, "⭐ " + S.score + " · 🎉 " + S.fun.size + "/" + FUN_IDS.length), h("span", {}, "Gate closes " + hm(fTime(f) - 15))), h("div", { cls: "more" }, "Tap for all steps"));
    } else if (S.phase === "play") { mission.style.display = ""; mission.replaceChildren(h("div", { css: "font-weight:800;font-size:14px" }, "🧭 Explore mode ", h("span", { css: "opacity:.5;font-weight:500;font-size:11px" }, "· tap")), h("p", { cls: "xp", css: "font-size:12px" }, "⭐ " + S.score + " · 🎉 " + S.fun.size + "/" + FUN_IDS.length + " fun things. Call boarding at any gate desk 📢, grab a hot dog 🌭, drop a bag 🧳, ride the escalators 🛗, beep through security — or ☰ → 🚀 Jump to anywhere!")); }
    else mission.style.display = "none";
    alarmBar.style.display = S.alarm ? "block" : "none"; bAlarm.classList.toggle("on", S.alarm);
  }
  // ---------- flight board editor ----------
  function openEditor(editIdx = -1) {
    if (editIdx >= 0 || editIdx === -2) {
      const f         = editIdx === -2 ? { airline: "Icelandair", code: "FI", dest: "", time: Math.round(S.clock + 90), gate: "A11", est: null, status: "Auto", share: "" } : flights[editIdx];
      const o = showOvl(h("h2", {}, editIdx === -2 ? "Add a flight" : "Edit " + f.code),
        h("label", {}, "Airline"), h("select", { id: "al" }, opts(Object.keys(AIRLINES), f.airline)),
        h("div", { cls: "grid2" }, h("div", {}, h("label", {}, "Flight number"), h("input", { id: "cd", value: f.code, max: 8 })), h("div", {}, h("label", {}, "Gate"), h("select", { id: "gt" }, opts(gateIds, f.gate)))),
        h("label", {}, "Destination"), h("input", { id: "ds", value: f.dest, max: 24, ph: "e.g. London Heathrow" }),
        h("div", { cls: "grid2" }, h("div", {}, h("label", {}, "Time"), h("input", { id: "tm", value: hm(f.time), im: "numeric", ph: "06:35" })), h("div", {}, h("label", {}, "Estimated"), h("input", { id: "es", value: f.est !== null ? hm(f.est) : "", im: "numeric", ph: "optional" }))),
        h("label", {}, "Status"), h("select", { id: "st" }, opts(STATUSES, f.status)),
        h("p", { css: "font-size:12px;opacity:.7" }, "Auto = the board changes by itself: Gate shown at… → Go to Gate → Boarding → Closing → Gate Closed."),
        h("button", { cls: "bt", id: "sv" }, "Save to all boards"), editIdx >= 0 ? h("button", { cls: "bt sec", id: "dl" }, "Delete flight") : null, h("button", { cls: "bt sec", id: "cx" }, "Back"));
      const val = (id        ) => ((o.querySelector("#" + id)                                        ).value || "").trim();
      on(o, "#sv", () => { const t = parseHM(val("tm")); if (t === null) { toast("Time must look like 06:35"); return; } const e = val("es") ? parseHM(val("es")) : null; const nf         = { airline: val("al"), code: val("cd").toUpperCase() || "FI000", dest: val("ds") || "Reykjavík", time: t, gate: val("gt"), est: e, status: val("st"), share: f.share }; if (editIdx === -2) flights.push(nf); else { if (flights[editIdx].code === S.myCode) S.myCode = nf.code; flights[editIdx] = nf; } save(); refresh(false); updHud(true); toast("✅ Boards updated"); openEditor(); });
      on(o, "#dl", () => { if (flights[editIdx].code === S.myCode) { toast("That's your flight — you can't delete it!"); return; } flights.splice(editIdx, 1); save(); refresh(false); openEditor(); });
      on(o, "#cx", () => openEditor());
      return;
    }
    const list = flights.map((f, i) => ({ f, i })).sort((a, b) => a.f.time - b.f.time);
    const o = showOvl(h("h2", {}, "🪧 Flight boards"), h("p", { css: "font-size:13px" }, "Tap a flight to change it. Every departure board, gate screen and your boarding pass update straight away."),
      list.map(({ f, i }) => { const st = fStatus(f, S.clock); return h("div", { cls: "row", data: { i: String(i) } }, h("span", { css: "width:10px;height:22px;border-radius:3px;background:" + (AIRLINES[f.airline] || AIRLINES.Icelandair).tail }), h("b", {}, f.code), h("span", {}, f.dest, h("br"), h("span", { css: "opacity:.7" }, hm(f.time) + " · " + (st.gateShown ? f.gate : f.gate.charAt(0)))), h("span", { cls: "st" }, st.text, f.code === S.myCode ? [h("br"), "⭐ your flight"] : null)); }),
      h("label", {}, "Board message (bottom line)"), h("input", { id: "msg", value: S.boardMsg, max: 40, ph: "Enjoy our free Wifi" }),
      h("button", { cls: "bt", id: "add" }, "+ Add a flight"), h("button", { cls: "bt sec", id: "rs" }, "Reset to real-style boards"), h("button", { cls: "bt sec", id: "cl" }, "Close"));
    o.querySelectorAll(".row").forEach((r         ) => r.addEventListener("click", (e       ) => { e.stopPropagation(); openEditor(parseInt((r               ).dataset.i || "0", 10)); }));
    const mi = o.querySelector("#msg")                    ; mi.addEventListener("input", () => { S.boardMsg = mi.value; save(); refresh(false); });
    on(o, "#add", () => openEditor(-2)); on(o, "#rs", () => { const mine = myFlight(); flights = mkFlights(); if (!flights.find(f => f.code === mine.code)) flights.push(mine); S.boardMsg = ""; save(); refresh(false); openEditor(); }); on(o, "#cl", () => closeOvl());
  }
  function openMenu() {
    const o = showOvl(h("h2", {}, "Menu"), h("p", {}, h("span", { cls: "tag" }, PRESETS[S.preset].icon + " " + PRESETS[S.preset].name), h("span", { cls: "tag" }, S.mode === "mission" ? "Mission" : "Explore")),
      h("div", { cls: "chips" }, PRESETS.map((p, i) => h("button", { cls: "chip" + (i === S.preset ? " on" : ""), data: { p: String(i) } }, p.icon))),
      h("p", {}, h("span", { cls: "tag" }, "⭐ " + S.score), h("span", { cls: "tag" }, "🎉 " + S.fun.size + "/" + FUN_IDS.length + " fun things")), h("button", { cls: "bt", id: "rs" }, "Resume"), h("button", { cls: "bt", id: "jt" }, "🚀 Jump to…"), h("button", { cls: "bt sec", id: "ed" }, "🪧 Edit flight boards"), h("button", { cls: "bt sec", id: "al" }, S.alarm ? "✅ Reset fire alarm" : "🚨 Test the fire alarm"), h("button", { cls: "bt sec", id: "sh" }, "🛍️ Toggle all shop shutters"), h("button", { cls: "bt sec", id: "mp" }, "🗺️ Terminal map"), h("button", { cls: "bt sec", id: "hp" }, "❓ How to play"), h("button", { cls: "bt sec", id: "qt" }, "🏠 Title screen"));
    o.querySelectorAll(".chip").forEach((b         ) => b.addEventListener("click", (e       ) => { e.stopPropagation(); S.preset = parseInt((b               ).dataset.p || "0", 10); bWx.textContent = PRESETS[S.preset].icon; save(); openMenu(); }));
    on(o, "#rs", closeOvl); on(o, "#jt", () => jumpMenu()); on(o, "#ed", () => openEditor()); on(o, "#al", () => { closeOvl(); setAlarm(!S.alarm); }); on(o, "#sh", () => { closeOvl(); bShut.click(); }); on(o, "#mp", () => { closeOvl(); mmCv.dispatchEvent(new Event("click")); }); on(o, "#hp", () => help()); on(o, "#qt", () => title());
  }
  const JUMPS = [["🧳 Check-in hall", -96.5, L2, 36.5, 0.62, 0, 0], ["🛃 Security scanners", -28, L2, 37, 1.1, 0, 0], ["🛍️ Duty Free", -58, L2, 10, 0, 1, 0], ["🍔 Shops & food court", -8, L2, -24, 0, 1, 0], ["🪟 Lounge · apron windows", 40, L2, -30, 0, 1, 0], ["🛋️ Icelandair Saga Lounge", -52.5, L2, -36.5, 0.92, 1, 0], ["⚡ Fast Track security", -37.6, L2, 37, 0, 0, 0], ["🛫 A gates pier", -36.5, L2, -60, 0, 1, 0], ["🛂 Passport control & hot dogs", -36, L2, -170, -0.9, 1, 0], ["🇨 C gates (Level 2)", -60, L2, -191, 1.5708, 1, 0], ["🇩 D gates & D16 (Level 1)", -16.5, 0, -184, 3.1416, 2, 0], ["🛄 Baggage reclaim belts", 44, 0, -25, 0.33, 0, 0], ["👋 Arrivals hall", 60, 0, 8, 0.585, 0, 0], ["✈️ Apron & planes (fly)", 40, 30, -45, 0, 0, 1], ["🛬 Runway · watch landings (fly)", 760, 45, 260, -1.5708, 0, 1]];
  function jumpMenu() {
    const o = showOvl(h("h2", {}, "🚀 Jump to…"), h("p", {}, S.mode === "mission" ? "Mission: airside spots open after security, D gates after passport control." : "Explore mode: jump anywhere!"), h("div", {}, JUMPS.map((j, i) => h("button", { cls: "bt sec", data: { j: String(i) } }, j[0]))), h("button", { cls: "bt", id: "jx" }, "⬅ Back"));
    o.querySelectorAll("[data-j]").forEach((b) => b.addEventListener("click", (e) => { e.stopPropagation(); audio(); const j = JUMPS[parseInt(b.dataset.j || "0", 10)]; if (S.mode === "mission" && ((j[5] >= 1 && !S.secDone) || (j[5] === 2 && !S.passDone))) { toast(j[5] === 2 && S.secDone ? "🛂 Show your passport first (or play Explore to jump anywhere)" : "🛃 Clear security first (or play Explore to jump anywhere)"); return; } closeOvl(); if (j[6]) { if (!S.fly) toggleFly(); } else if (S.fly) { S.fly = false; bFly.classList.remove("on"); flyBox.style.display = "none"; } S.x = j[1]; S.y = j[2]; S.z = j[3]; S.yaw = j[4]; S.pitch = j[6] ? -0.3 : 0; S.vy = 0; fun("jump", "🚀 Jumped to " + j[0].replace(/^\S+\s/, "")); }));
    on(o, "#jx", () => openMenu());
  }
  function help() {
    const o = showOvl(h("h2", {}, "How to play"), h("p", {}, h("b", {}, "📱 Phone: "), "drag your left thumb to walk, drag your right thumb to look around. Tap the big glowing button to do things (check in, edit boards, close shutters, board). Tap the mission card to see every step."), h("p", {}, h("b", {}, "⌨️ Keyboard: "), "WASD / arrows to walk, drag the mouse to look, Shift to run, E to interact, F to fly, B to edit boards, T for weather, M for the map."), h("p", {}, h("b", {}, "🎯 Mission: "), "check in at Icelandair desks 21–24, ride the escalator to security, find your gate on a blue flight board, (passport control for D gates), scan at the gate before it closes, then walk down the jet bridge onto your plane. Snacks give bonus points."), h("p", {}, h("b", {}, "✏️ Boards: "), "walk up to any flight board and tap ✏️ Edit, or use the 🪧 button."), h("button", { cls: "bt", id: "ok" }, "Got it"));
    on(o, "#ok", () => { closeOvl(); if (S.phase !== "play") title(); });
  }


  // ---------- game flow ----------
  function title() {
    S.phase = "title"; setHudVisible(false);
    const o = showOvl(h("div", { cls: "logo" }, "KEF"), h("h1", {}, "Keflavík Airport"), h("p", {}, "Check in, clear security, find your gate on the boards and board your Icelandair flight before the gate closes. 3D · BIKF · Reykjanes, Iceland."),
      h("div", { cls: "chips" }, h("button", { cls: "chip" + (S.diff === 0 ? " on" : ""), data: { d: "0" } }, "😌 Relaxed"), h("button", { cls: "chip" + (S.diff === 1 ? " on" : ""), data: { d: "1" } }, "✈️ Normal"), h("button", { cls: "chip" + (S.diff === 2 ? " on" : ""), data: { d: "2" } }, "⏱ Rush")),
      h("button", { cls: "bt", id: "go" }, "▶  Start mission"), h("button", { cls: "bt sec", id: "ex" }, "🧭  Explore freely"), h("button", { cls: "bt sec", id: "hp" }, "❓  How to play"));
    o.querySelectorAll(".chip").forEach((b         ) => b.addEventListener("click", (e       ) => { e.stopPropagation(); S.diff = parseInt((b               ).dataset.d || "1", 10); title(); }));
    on(o, "#go", () => start("mission")); on(o, "#ex", () => start("explore")); on(o, "#hp", () => help());
  }
  function start(mode        ) {
    closeOvl(); S.mode = mode; S.phase = "play"; S.secPerMin = [10, 6, 3.5][S.diff]; S.clock = 340; S.startClock = 340; S.x = -58; S.y = 0; S.z = 43; S.yaw = Math.PI / 2; S.pitch = -0.05; S.fly = false; bFly.classList.remove("on");
    S.checkedIn = mode !== "mission"; S.secDone = mode !== "mission"; S.gateFound = false; S.passDone = mode !== "mission"; S.scanned = false; S.boarded = false; S.score = 0; S.bought = []; S.missed = 0; S.fun = new Set();
    const cands = flights.filter(f => f.airline === "Icelandair" && f.time >= 385 && f.time <= 420 && gateIds.indexOf(f.gate) >= 0); const f = cands.length ? cands[Math.floor(Math.random() * cands.length)] : flights[0]; if (f.status !== "Auto" && mode === "mission") f.status = "Auto"; S.myCode = f.code;
    setHudVisible(true); updHud(true); refresh(true); audio();
    toast(mode === "mission" ? "Your flight: " + f.code + " to " + f.dest + " · " + hm(f.time) + ". Check in at desks 21–24!" : "Explore Keflavík Airport!", 4);
  }
  function finish() {
    if (S.boarded) return; S.boarded = true; const f = myFlight(); const left = Math.max(0, fTime(f) - 15 - S.clock); S.score += Math.round(left * 20) + S.bought.length * 25; chime();
    const stars = S.score > 1300 ? 3 : S.score > 900 ? 2 : 1; S.phase = "end"; setHudVisible(false);
    const o = showOvl(h("div", { cls: "logo", css: "font-size:44px" }, "⭐".repeat(stars)), h("h1", {}, "Welcome aboard!"), h("p", {}, "You boarded ", h("b", {}, f.code), " to ", h("b", {}, f.dest), " from gate ", h("b", {}, f.gate), " with " + Math.round(left) + " minutes to spare."), h("p", {}, "Score: ", h("b", {}, String(S.score)), (S.missed ? " · rebooked " + S.missed + "×" : "") + " · snacks: " + S.bought.length), h("p", { css: "opacity:.75" }, "Góða ferð! Have a good trip."), h("button", { cls: "bt", id: "again" }, "Play again"), h("button", { cls: "bt sec", id: "ex" }, "Keep exploring"), h("button", { cls: "bt sec", id: "tt" }, "Title screen"));
    on(o, "#again", () => start("mission")); on(o, "#ex", () => { closeOvl(); S.mode = "explore"; S.phase = "play"; S.checkedIn = true; S.secDone = true; S.passDone = true; setHudVisible(true); updHud(true); }); on(o, "#tt", () => title());
  }
  function missed() {
    const old = myFlight(); const nf = flights.filter(f => f.airline === "Icelandair" && fTime(f) - S.clock > 45 && gateIds.indexOf(f.gate) >= 0).sort((a, b) => a.time - b.time)[0];
    S.missed++; S.score = Math.max(0, S.score - 150);
    if (!nf) { const add         = { airline: "Icelandair", code: "FI" + (100 + Math.floor(Math.random() * 800)), dest: old.dest, time: Math.round(S.clock + 70), gate: pick(gateIds.filter(g => g.charAt(0) !== "D")), est: null, status: "Auto", share: "" }; flights.push(add); S.myCode = add.code; } else S.myCode = nf.code;
    S.gateFound = false; S.scanned = false; if (myFlight().gate.charAt(0) !== "D") S.passDone = S.passDone; refresh(false); updHud(true);
    const o = showOvl(h("h2", {}, "😬 The gate closed!"), h("p", {}, old.code + " left without you — but don't worry, Icelandair rebooked you on ", h("b", {}, myFlight().code), " to " + myFlight().dest + " at " + hm(myFlight().time) + "."), h("p", {}, "Check a flight board to find the new gate."), h("button", { cls: "bt", id: "ok" }, "Let's go"));
    on(o, "#ok", closeOvl);
  }
  function toggleFly() { S.fly = !S.fly; bFly.classList.toggle("on", S.fly); flyBox.style.display = S.fly ? "flex" : "none"; if (S.fly) { S.y = Math.max(S.y, 60); S.pitch = -0.35; toast("🚁 Fly mode: see the runways 01/19 & 10/28, the lava fields and ships"); } else { S.x = -58; S.y = 0; S.z = 43; S.yaw = Math.PI / 2; S.pitch = 0; toast("🚶 Back on foot by the departures stairs"); } }
  // ---------- input ----------
  const keys                          = {};
  const isTyping = () => { const a = document.activeElement; return !!a && (a.tagName === "INPUT" || a.tagName === "SELECT" || a.tagName === "TEXTAREA"); };
  const onKey = (e               , d         ) => { if (isTyping()) return; keys[e.code] = d; if (!d) return; if (S.phase !== "play" || ovl) return; if (e.code === "KeyE" || e.code === "Enter") act.click(); if (e.code === "KeyF") toggleFly(); if (e.code === "KeyB") openEditor(); if (e.code === "KeyT") bWx.click(); if (e.code === "KeyM") mmCv.dispatchEvent(new Event("click")); };
  const kd = (e               ) => onKey(e, true), ku = (e               ) => onKey(e, false);
  window.addEventListener("keydown", kd); window.addEventListener("keyup", ku);
  let joyId = -1, joyX = 0, joyY = 0, jvx = 0, jvy = 0; let lookId = -1, lx = 0, ly = 0;
  cv.addEventListener("pointerdown", (e              ) => {
    audio(); const r = cv.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top;
    if (e.pointerType !== "mouse" && x < r.width * 0.45 && joyId < 0) { joyId = e.pointerId; joyX = x; joyY = y; jvx = 0; jvy = 0; joy.style.display = "block"; joy.style.left = x + "px"; joy.style.top = y + "px"; knob.style.transform = "translate(0,0)"; }
    else if (lookId < 0) { lookId = e.pointerId; lx = e.clientX; ly = e.clientY; }
    try { cv.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
  });
  cv.addEventListener("pointermove", (e              ) => {
    if (e.pointerId === joyId) { const r = cv.getBoundingClientRect(); let dx = e.clientX - r.left - joyX, dy = e.clientY - r.top - joyY; const L = Math.hypot(dx, dy); if (L > 50) { dx *= 50 / L; dy *= 50 / L; } jvx = dx / 50; jvy = dy / 50; knob.style.transform = "translate(" + dx + "px," + dy + "px)"; }
    else if (e.pointerId === lookId) { const s = e.pointerType === "mouse" ? 0.0045 : 0.006; S.yaw -= (e.clientX - lx) * s; S.pitch = Math.max(-1.35, Math.min(1.35, S.pitch - (e.clientY - ly) * s)); lx = e.clientX; ly = e.clientY; }
  });
  const up = (e              ) => { if (e.pointerId === joyId) { joyId = -1; jvx = 0; jvy = 0; joy.style.display = "none"; } if (e.pointerId === lookId) lookId = -1; };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  // a drag that starts on a HUD button works as the walk joystick; a tap still presses the button
  const dragWalk = (btn             ) => {
    let pid = -1, sx = 0, sy = 0, dragged = false, dragT = -1e9;
    btn.style.touchAction = "none";
    btn.addEventListener("pointerdown", (e              ) => { pid = e.pointerId; sx = e.clientX; sy = e.clientY; dragged = false; try { btn.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } });
    btn.addEventListener("pointermove", (e              ) => {
      if (e.pointerId !== pid) return;
      if (!dragged && Math.hypot(e.clientX - sx, e.clientY - sy) > 10) { dragged = true; if (joyId < 0) { const r = cv.getBoundingClientRect(); joyId = pid; joyX = sx - r.left; joyY = sy - r.top; joy.style.display = "block"; joy.style.left = joyX + "px"; joy.style.top = joyY + "px"; knob.style.transform = "translate(0,0)"; } }
      if (dragged && joyId === pid) { let dx = e.clientX - sx, dy = e.clientY - sy; const L = Math.hypot(dx, dy); if (L > 50) { dx *= 50 / L; dy *= 50 / L; } jvx = dx / 50; jvy = dy / 50; knob.style.transform = "translate(" + dx + "px," + dy + "px)"; }
    });
    const endB = (e              ) => { if (e.pointerId !== pid) return; if (dragged) { dragT = performance.now(); if (joyId === pid) { joyId = -1; jvx = 0; jvy = 0; joy.style.display = "none"; } } pid = -1; dragged = false; };
    btn.addEventListener("pointerup", endB); btn.addEventListener("pointercancel", endB);
    btn.addEventListener("click", (e       ) => { if (performance.now() - dragT < 500) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  };
  for (const btn of Array.from(side.querySelectorAll("button"))) dragWalk(btn               );
  dragWalk(act);
  let curInter               = null;
  act.addEventListener("click", (e       ) => { e.stopPropagation(); audio(); if (curInter) curInter.act(); updHud(true); });
  // ---------- physics ----------
  function pickInter() { let bd = 1e9, best = null; const fx = -Math.sin(S.yaw), fz = -Math.cos(S.yaw); for (const it of w.inter) { if (Math.abs(it.y - S.y) > 2.2) continue; const dx = it.x - S.x, dz = it.z - S.z; const d = Math.hypot(dx, dz); if (d > it.r) continue; const facing = d < 1.2 || it.any ? 1 : (dx * fx + dz * fz) / d; if (facing < 0.2) continue; const sc = d - facing * 1.5 - (it.kind === "gate" || it.kind === "door" || it.kind === "checkin" ? 1 : 0) - (typeof it.pri === "function" ? it.pri() : (it.pri || 0)); if (sc < bd) { bd = sc; best = it; } } return best; }
  function aroundEsc(tg) { const L = S.y > 3; if ((tg[1] > 3) !== L || S.z > -160 || tg[2] > -160) return tg; const B = L ? [-28.6, -200.5, -19.4, -179.4] : [-28.6, -196.9, -19.4, -183.3]; const inB = (x, z) => x > B[0] && x < B[2] && z > B[1] && z < B[3]; if (inB(S.x, S.z)) return L && !inB(tg[0], tg[2]) ? [S.x < -24 ? -25.6 : -22.4, tg[1], B[3] + 1.2] : tg; if (inB(tg[0], tg[2])) { if (L && S.z < B[3]) return aroundEsc([tg[0], tg[1], B[3] + 0.9]); return tg; } const clear = (ax, az, bx, bz) => { for (let i = 1; i < 30; i++) { const f = i / 30; if (inB(ax + (bx - ax) * f, az + (bz - az) * f)) return false; } return true; }; if (clear(S.x, S.z, tg[0], tg[2])) return tg; let best = null, bd = 1e9; const cs = [[B[0] - 0.6, B[3] + 0.6], [B[2] + 0.6, B[3] + 0.6]]; if (!L) cs.push([B[0] - 0.6, B[1] - 0.6], [B[2] + 0.6, B[1] - 0.6]); for (const [cx, cz] of cs) { if (Math.hypot(cx - S.x, cz - S.z) < 0.5 || !clear(S.x, S.z, cx, cz)) continue; const d = Math.hypot(cx - S.x, cz - S.z) + Math.hypot(tg[0] - cx, tg[2] - cz) + (clear(cx, cz, tg[0], tg[2]) ? 0 : 30); if (d < bd) { bd = d; best = [cx, tg[1], cz]; } } return best || tg; }
  function escFloor(x, z, y) { for (const f of w.floors) { if (f.name.indexOf("Escalator") !== 0) continue; if (x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1) continue; let fy = f.y0; if (f.ax === 1) fy = f.y0 + (f.y1 - f.y0) * (f.z1 - z) / (f.z1 - f.z0); else if (f.ax === 3) fy = f.y0 + (f.y1 - f.y0) * (z - f.z0) / (f.z1 - f.z0); else if (f.ax === 2) fy = f.y0 + (f.y1 - f.y0) * (x - f.x0) / (f.x1 - f.x0); else if (f.ax === 4) fy = f.y0 + (f.y1 - f.y0) * (f.x1 - x) / (f.x1 - f.x0); if (Math.abs(fy - y) < 0.5) return f; } return null; }
  const floorAt = (x        , z        , y        )                => { let best                = null; for (const f of w.floors) { if (x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1) continue; let fy = f.y0; if (f.ax === 1) fy = f.y0 + (f.y1 - f.y0) * (f.z1 - z) / (f.z1 - f.z0); else if (f.ax === 3) fy = f.y0 + (f.y1 - f.y0) * (z - f.z0) / (f.z1 - f.z0); else if (f.ax === 2) fy = f.y0 + (f.y1 - f.y0) * (x - f.x0) / (f.x1 - f.x0); else if (f.ax === 4) fy = f.y0 + (f.y1 - f.y0) * (f.x1 - x) / (f.x1 - f.x0); if (fy <= y + 0.7 && (best === null || fy > best)) best = fy; } return best; };
  const blocked = (x        , z        , y        )          => { const r = 0.32; for (const c of w.cols) { if (y + 1.75 < c.y0 || y + 0.35 > c.y1) continue; if (x + r < c.x0 || x - r > c.x1 || z + r < c.z0 || z - r > c.z1) continue; const cc = c                                                                ; if (cc.shop && cc.shop.open > 0.6) continue; if (cc.secGate && S.checkedIn) continue; if (cc.passGate && S.passDone) continue; return true; } return false; };
  (window       ).__nav = { floorAt, blocked }; let shotLock = 0;
  function movePlayer(dt        ) {
    if (shotLock > 0) { shotLock -= dt; return; }
    let fx = 0, fz = 0; if (keys.KeyW || keys.ArrowUp) fz += 1; if (keys.KeyS || keys.ArrowDown) fz -= 1; if (keys.KeyA || keys.ArrowLeft) fx -= 1; if (keys.KeyD || keys.ArrowRight) fx += 1;
    fx += jvx; fz -= jvy; const L = Math.hypot(fx, fz); if (L > 1) { fx /= L; fz /= L; }
    const sy = Math.sin(S.yaw), cy = Math.cos(S.yaw);
    const run = S.run || keys.ShiftLeft || keys.ShiftRight || Math.hypot(jvx, jvy) > 0.95;
    if (S.fly) { const sp = (keys.ShiftLeft ? 260 : 110) * dt; S.x += (-sy * fz + cy * fx) * sp; S.z += (-cy * fz - sy * fx) * sp; S.y += ((keys.Space ? 1 : 0) - (keys.KeyQ || keys.KeyZ ? 1 : 0) + flyUp) * sp * 0.7; S.y = Math.max(4, Math.min(2500, S.y)); return; }
    const sp = (run ? 7.2 : 4.0) * dt; const dx = (-sy * fz + cy * fx) * sp, dz = (-cy * fz - sy * fx) * sp;
    const tryMove = (nx        , nz        ) => { const fy = floorAt(nx, nz, S.y); if (fy === null) return false; if (blocked(nx, nz, Math.max(S.y, fy))) return false; S.x = nx; S.z = nz; return true; };
    if (dx || dz) { if (!tryMove(S.x + dx, S.z + dz)) { tryMove(S.x + dx, S.z); tryMove(S.x, S.z + dz); } }
    const fy = floorAt(S.x, S.z, S.y); if (fy !== null) { if (fy >= S.y - 0.7) { S.y += (fy - S.y) * Math.min(1, dt * 14); S.vy = 0; } else { S.vy -= 20 * dt; S.y = Math.max(fy, S.y + S.vy * dt); } }
    { const ef = escFloor(S.x, S.z, S.y); if (ef) { const axZ = ef.ax === 1 || ef.ax === 3; const mv = axZ ? dz : dx; const fw = axZ ? -Math.cos(S.yaw) : -Math.sin(S.yaw); const dir = Math.abs(mv) > 1e-4 ? Math.sign(mv) : Math.abs(fw) > 0.25 ? Math.sign(fw) : S.escDir; S.escDir = dir; const g = 2.3 * dt * dir; if (g) { if (axZ) tryMove(S.x, S.z + g); else tryMove(S.x + g, S.z); const fy2 = floorAt(S.x, S.z, S.y + 0.2); if (fy2 !== null && Math.abs(fy2 - S.y) < 0.6) S.y = fy2; } if (!S.onEsc) { S.onEsc = true; if (!S.fun.has("escalator")) fun("escalator", "🛗 Wheee! The escalator glides you — face up or down to choose"); } } else S.onEsc = false; }
    for (const it of w.inter) { if (it.kind !== "security" || Math.abs(it.y - S.y) > 1.5 || Math.abs(it.x - S.x) > 1.0 || Math.abs(it.z - S.z) > 0.8) continue; if (S.checkedIn && S.t - S.scanT > 3) { S.scanT = S.t; const bad = S.fun.has("scanner") && Math.random() < 0.2; beepSfx(bad); if (bad) toast("🔴 BEEEEP! …forgot your keys? Just kidding 😄 all clear", 2.6); else fun("scanner", "🟢 Beep-beep! Walk-through scanner: all clear"); } }
    if (S.mode === "mission" && !S.passDone && S.y > 5 && Math.abs(S.x + 24) < 4.3 && S.z < -181.3 && S.z > -183 && S.t - S.pgT > 4) { S.pgT = S.t; toast("🛂 Show your passport first — tap the 🛂 button at the booths"); }
    if (S.mode === "mission" && S.checkedIn && !S.secDone && S.y > 5 && S.x < -34 && S.z < 19 && S.z > 8) { S.secDone = true; S.score += 200; chime(); toast("✅ Beep! Security cleared — welcome airside"); }
  }
  // ---------- people update ----------
  function updPeople(dt        ) {
    for (const p of people) {
      if (p.pth && !p.brd) { V16.walk(p, dt); continue; }
      if (p.brd) { const b = p.brd; b.t += dt; if (b.t > 70) { p.x = b.ox; p.y = b.oy; p.z = b.oz; p.mode = b.om; p.ry = b.ory; p.hide = false; p.brd = null; continue; } if (p.hide) continue; const tx = b.stage ? b.tx : b.gx, tz = b.stage ? b.tz : b.gz; const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz); if (d < 0.8) { if (b.stage) p.hide = true; else b.stage = 1; continue; } const sp = 1.6 * dt; p.x += dx / d * sp; p.z += dz / d * sp; const tr = Math.atan2(-dx, -dz); let da = tr - p.ry; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; p.ry += da * Math.min(1, dt * 8); p.ph += sp * 3.2; continue; }
      if (p.mode !== 0) continue;
      if (p.wait > 0) { p.wait -= dt; continue; }
      if (p.next < 0) { const opts = ADJ[p.node] || []; if (!opts.length) { p.wait = 5; continue; } p.next = opts[Math.floor(Math.random() * opts.length)]; p.ox = (Math.random() - 0.5) * 3; p.oz = (Math.random() - 0.5) * 3; }
      const n = NODES[p.next]; const tx = n[0] + p.ox, tz = n[2] + p.oz; const dx = tx - p.x, dz = tz - p.z; const d = Math.hypot(dx, dz);
      const sp = (p.evac ? 2.6 : p.speed) * dt;
      if (d < 0.4) { p.node = p.next; p.next = -1; if (!p.evac && Math.random() < 0.25) p.wait = 1 + Math.random() * 5; continue; }
      p.x += dx / d * sp; p.z += dz / d * sp; p.y += (n[1] - p.y) * Math.min(1, dt * 3); const tr = Math.atan2(-dx, -dz); let da = tr - p.ry; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; p.ry += da * Math.min(1, dt * 8); p.ph += sp * 3.2;
    }
  }
  // ---------- render ----------
  const U = prog.u, A = prog.a;
  const bindMesh = (m      ) => { gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.vertexAttribPointer(A.aP, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(A.aN, 3, gl.FLOAT, false, 48, 12); gl.vertexAttribPointer(A.aC, 3, gl.FLOAT, false, 48, 24); gl.vertexAttribPointer(A.aU, 2, gl.FLOAT, false, 48, 36); gl.vertexAttribPointer(A.aM, 1, gl.FLOAT, false, 48, 44); };
  const I4 = m4(); let curTint = ""; 

  // ===== v19: real-time sun shadow map (1024², ortho, follows the player, RGBA-packed depth) =====
  const SHD = (() => {
    const o = { on: false, active: false, rec: false, list: [], LVP: new Float32Array(16), cx: 0, cz: 0, R: 140, SZ: 1024 };
    try {
      o.prog = mkProg(gl, SVS, SFS, ["uLVP", "uModel"], ["aP", "aM"]);
      o.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, o.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, o.SZ, o.SZ, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      o.rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, o.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, o.SZ, o.SZ);
      o.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, o.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, o.rb);
      o.on = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, null);
      o.maxA = Math.min(16, gl.getParameter(gl.MAX_VERTEX_ATTRIBS) || 8);
    } catch (e) { console.warn("v19 shadows off", e); o.on = false; }
    o.pass = (P) => {
      const sl = Math.hypot(P.sun[0], P.sun[1], P.sun[2]) || 1; const L = [P.sun[0] / sl, P.sun[1] / sl, P.sun[2] / sl];
      o.active = o.on && L[1] > 0.06 && (P.night || 0) < 0.6; o.rec = false;
      if (!o.active) { o.list.length = 0; return; }
      const R = S.fly ? Math.min(240, 140 + Math.max(0, S.y) * 0.6) : 140; o.R = R;
      const fx = -Math.sin(S.yaw), fz = -Math.cos(S.yaw); let c = [S.x + fx * R * 0.5, 0, S.z + fz * R * 0.5];
      const f = [-L[0], -L[1], -L[2]]; const up = Math.abs(L[1]) > 0.98 ? [0, 0, 1] : [0, 1, 0];
      let sx = f[1] * up[2] - f[2] * up[1], sy = f[2] * up[0] - f[0] * up[2], sz = f[0] * up[1] - f[1] * up[0]; const sn = Math.hypot(sx, sy, sz); sx /= sn; sy /= sn; sz /= sn;
      const ux = sy * f[2] - sz * f[1], uy = sz * f[0] - sx * f[2], uz = sx * f[1] - sy * f[0];
      const ts = 2 * R / o.SZ; const ps = sx * c[0] + sy * c[1] + sz * c[2], pu = ux * c[0] + uy * c[1] + uz * c[2]; const ds = ps - Math.floor(ps / ts) * ts, du = pu - Math.floor(pu / ts) * ts;
      c = [c[0] - sx * ds - ux * du, c[1] - sy * ds - uy * du, c[2] - sz * ds - uz * du]; o.cx = c[0]; o.cz = c[2];
      const e = [c[0] + L[0] * 500, c[1] + L[1] * 500, c[2] + L[2] * 500]; const nr = 1, fr = 1000;
      const V = [sx, ux, -f[0], 0, sy, uy, -f[1], 0, sz, uz, -f[2], 0, -(sx * e[0] + sy * e[1] + sz * e[2]), -(ux * e[0] + uy * e[1] + uz * e[2]), (f[0] * e[0] + f[1] * e[1] + f[2] * e[2]), 1];
      const Pm = [1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -2 / (fr - nr), 0, 0, 0, -(fr + nr) / (fr - nr), 1];
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let v = 0; for (let k = 0; k < 4; k++) v += Pm[k * 4 + j] * V[i * 4 + k]; o.LVP[i * 4 + j] = v; }
      gl.bindFramebuffer(gl.FRAMEBUFFER, o.fb); gl.viewport(0, 0, o.SZ, o.SZ); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthMask(true);
      for (let i = 0; i < o.maxA; i++) gl.disableVertexAttribArray(i);
      const pa = o.prog.a.aP, pm = o.prog.a.aM; gl.useProgram(o.prog.p); gl.enableVertexAttribArray(pa); gl.enableVertexAttribArray(pm); gl.uniformMatrix4fv(o.prog.u.uLVP, false, o.LVP);
      const dm = (m, model) => { gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.vertexAttribPointer(pa, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(pm, 1, gl.FLOAT, false, 48, 44); gl.uniformMatrix4fv(o.prog.u.uModel, false, model); gl.drawArrays(gl.TRIANGLES, 0, m.count); };
      dm(worldMesh, I4); const Ls = o.list; for (let i = 0; i < Ls.length; i += 2) dm(Ls[i], Ls[i + 1]); Ls.length = 0;
      gl.disableVertexAttribArray(pa); gl.disableVertexAttribArray(pm); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    };
    return o;
  })();
  const draw = (m      , model      = I4, tint           = [1, 1, 1, 0], alpha = 1, bind = true) => { if (SHD.rec && !m.tex && SHD.list.length < 16000 && (model === I4 || Math.abs(model[12] - SHD.cx) + Math.abs(model[14] - SHD.cz) < SHD.R * 1.7)) SHD.list.push(m, model); if (bind) bindMesh(m); gl.uniformMatrix4fv(U.uModel, false, model); const tk = tint.join(",") + alpha; if (tk !== curTint) { gl.uniform4f(U.uTint, tint[0], tint[1], tint[2], tint[3]); gl.uniform1f(U.uAlpha, alpha); curTint = tk; } if (m.tex) { gl.bindTexture(gl.TEXTURE_2D, m.tex); } gl.drawArrays(gl.TRIANGLES, 0, m.count); };
  let W = 0, H = 0, dpr = 1;
  const resize = () => { const r = root.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2); const px = r.width * r.height * dpr * dpr; if (px > 2.4e6) dpr *= Math.sqrt(2.4e6 / px); W = Math.max(1, Math.floor(r.width * dpr)); H = Math.max(1, Math.floor(r.height * dpr)); cv.width = W; cv.height = H; };
  resize(); const ro = new ResizeObserver(() => resize()); ro.observe(root);
  let last = performance.now(); let raf = 0; let texT = 2.5; let pageT = 0; let mmT = 1;
  const lerpP = (a        , k              ) => a[k]      ;
  let r8DetR = 62;
  function frame(now        ) {
    if (!alive) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; S.t += dt;
    const P = PRESETS[S.preset];
    // clock
    if (S.phase === "play" && !ovl) { S.clock += dt / S.secPerMin; if (S.mode === "explore" && S.clock > 530) S.clock = 340; }
    else if (S.phase === "title") S.clock += dt / 6;
    pageT += dt; if (pageT > 8) { pageT = 0; S.page++; refresh(false); }
    texT += dt; if (texT > 2) { texT = 0; refresh(false); }
    if (S.phase === "play" && !ovl) {
      if (!V16.ctl() && !V17.ctl()) movePlayer(dt);
      if (S.mode === "mission") {
        const f = myFlight(); const st = fStatus(f, S.clock);
        if (S.secDone && !S.gateFound) { let nb = 1e9; for (const b of w.boardSpots) nb = Math.min(nb, Math.hypot(b[0] - S.x, b[2] - S.z) + Math.abs((b[1] > 8 ? L2 : 0) - S.y) * 3); if (nb < 9) { if (st.gateShown) { S.gateFound = true; S.score += 200; chime(); toast("🪧 Found it! " + f.code + " → gate " + f.gate); } else if (S.t - S.lastHint > 12) { S.lastHint = S.t; toast("Gate shown at " + hm(fTime(f) - 50) + " — explore the shops while you wait!"); } } }
        if (!S.boarded && (st.key === "Gate Closed" || st.key === "Departed" || st.key === "Cancelled") && !S.scanned) missed();
        if (!S.boarded && st.key === "Departed" && S.scanned) missed();
      }
    } else if (S.phase !== "play") { const a = S.t * 0.05; S.x = 10 + Math.cos(a) * 190; S.z = 80 + Math.sin(a) * 190 - 60; S.y = 55; const tx = 0, tz = -40; S.yaw = Math.atan2(-(tx - S.x), -(tz - S.z)); S.pitch = -0.2; }
    // shutters
    for (const s of w.shops) s.open += Math.max(-dt * 0.5, Math.min(dt * 0.5, s.target - s.open));
    updPeople(dt); V16.update(dt); V17.update(dt);
    // interaction
    curInter = null; if (S.phase === "play" && !ovl && !S.fly) curInter = pickInter();
    if (curInter) { const t = curInter.label(); if (act.textContent !== t) act.textContent = t; act.style.display = "block"; } else act.style.display = "none";
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) toastEl.classList.remove("show"); }
    if (S.phase === "play") { updHud(); mmT += dt; if (mmT > 0.1) { mmT = 0; drawMap(mmc, 236, 236, false); } const tg = target(); if (tg && !S.fly) { const wp = waypoint(tg); const d = Math.hypot(wp[0] - S.x, wp[2] - S.z); const ang = Math.atan2(wp[0] - S.x, -(wp[2] - S.z)); const rel = ang + S.yaw; const lvlTxt = wp !== tg ? r9WpLbl : ""; compass.style.display = ""; compass.replaceChildren(h("span", { cls: "ar", css: "transform:rotate(" + rel + "rad)" }, "⬆️"), (lvlTxt ? lvlTxt + " · " : "") + Math.round(d) + " m"); } else compass.style.display = "none"; }
    // camera
    const eyeY = S.fly ? S.y : S.y + 1.62 + (S.phase === "play" && (Math.abs(jvx) + Math.abs(jvy) > 0.1 || keys.KeyW || keys.KeyS) ? Math.sin(S.t * 9) * 0.03 : 0);
    const asp = W / H; const fov = asp < 1 ? 1.25 : 1.05;
    const proj = mPersp(fov, asp, S.fly ? 1.0 : 0.12, 32000); const view = mC(mRX(-S.pitch), mRY(-S.yaw), mT(-S.x, -eyeY, -S.z)); const VP = mMul(proj, view);
    SHD.pass(P);
    gl.viewport(0, 0, W, H); gl.clearColor(P.fog[0], P.fog[1], P.fog[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
    gl.useProgram(prog.p); for (const k of ["aP", "aN", "aC", "aU", "aM"]) gl.enableVertexAttribArray(A[k]);
    gl.uniformMatrix4fv(U.uVP, false, VP); V17.VP = VP; gl.uniform1i(U.uTex, 0); gl.activeTexture(gl.TEXTURE0);
    const sl = Math.hypot(P.sun[0], P.sun[1], P.sun[2]); gl.uniform3f(U.uSun, P.sun[0] / sl, P.sun[1] / sl, P.sun[2] / sl); gl.uniform3fv(U.uSunCol, P.sunCol); gl.uniform3fv(U.uSky, P.sky); gl.uniform3fv(U.uSkyTop, P.skyTop); gl.uniform3fv(U.uGround, P.ground); gl.uniform3fv(U.uFog, P.fog);
    gl.uniform3f(U.uCam, S.x, eyeY, S.z); gl.uniform1f(U.uFogD, P.fogD); gl.uniform1f(U.uTime, S.t); gl.uniform1f(U.uNight, P.night); gl.uniform1f(U.uSnow, P.snow); gl.uniform1f(U.uWet, P.wet); gl.uniform1f(U.uAur, P.aur || 0); gl.uniform1f(U.uVolc, P.volc || 0);
    gl.uniform1f(U.uAlarm, S.alarm ? (0.5 + 0.5 * Math.sin(S.t * 8)) : 0); curTint = "";
    gl.uniformMatrix4fv(U.uLVP, false, SHD.LVP); gl.uniform1f(U.uShOn, SHD.active ? 1 : 0); gl.uniform1i(U.uShTex, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, SHD.on ? SHD.tex : null); gl.activeTexture(gl.TEXTURE0);
    void lerpP;
    gl.depthMask(false); draw(skyMesh, mC(mT(S.x, eyeY, S.z), mS(15000, 15000, 15000))); gl.depthMask(true);
    draw(worldMesh); SHD.rec = SHD.active;
    for (const e of texs) if (!e.alpha && e.mesh) draw(e.mesh);
    for (const s of w.shops) if (s.mesh && s.open < 0.995) { const top = s.y + s.h; draw(s.mesh, mC(mT(0, top, 0), mS(1, Math.max(0.02, 1 - s.open), 1), mT(0, -top, 0))); }
    // people
    const fwx = -Math.sin(S.yaw), fwz = -Math.cos(S.yaw); let r8Det = 0;
    for (const p of people) {
      if (p.hide) continue; const dx = p.x - S.x, dz = p.z - S.z; const d2 = dx * dx + dz * dz; if (d2 > 110 * 110 && !S.fly) continue; if (S.fly && d2 > 400 * 400) continue;
      const d = Math.sqrt(d2); if (d > 3 && (dx * fwx + dz * fwz) / d < (asp < 1 ? -0.1 : 0.25)) continue;
      const base = mC(mT(p.x, p.y + (p.mode === 1 ? -0.4 : 0), p.z), mRY(p.ry), mS(p.h, p.h, p.h));
      if (d > r8DetR) { draw(PM.lod, base, [p.jacket[0], p.jacket[1], p.jacket[2], 0]); continue; }
      r8Det++; const sw = p.mode === 0 ? Math.sin(p.ph) * 0.55 : 0; const idle = p.mode >= 2 ? Math.sin(S.t * 1.3 + p.ph) * 0.04 : 0;
      draw(PM.torso, mC(base, mRZ(idle)), [p.jacket[0], p.jacket[1], p.jacket[2], 0]);
      draw(PM.hips, base, [p.pants[0], p.pants[1], p.pants[2], 0]); if (p.coat && p.mode !== 1) draw(PM.coat, base, [p.jacket[0] * 0.85, p.jacket[1] * 0.85, p.jacket[2] * 0.85, 0]); if (p.vest) draw(PM.vest, base, [p.vest[0], p.vest[1], p.vest[2], 0]); if (p.pack) draw(PM.pack, base, [p.hatC[0], p.hatC[1], p.hatC[2], 0]); if (p.hat === 1) draw(PM.beanie, base, [p.hatC[0], p.hatC[1], p.hatC[2], 0]); else if (p.hat === 2) draw(PM.cap, base, [0.12, 0.14, 0.22, 0]);
      draw(PM.head, base, [p.skin[0], p.skin[1], p.skin[2], 0]); if (p.hatC && (p.coat || ((p.ph * 7) | 0) % 3 === 0)) draw(PM.scarf, base, [p.hatC[0], p.hatC[1], p.hatC[2], 0]); if (p.hat !== 1) draw(p.hairL && p.hat === 0 ? PM.hairL : PM.hair, base, [p.hair[0], p.hair[1], p.hair[2], 0]);
      for (const s of [-1, 1]) { const legA = p.mode === 1 ? -1.45 : sw * s; const pc4                                   = [p.pants[0], p.pants[1], p.pants[2], 0]; if (p.mode === 1) { const hm = mC(base, mT(s * 0.1, 0.86, 0), mRX(legA)); draw(PM.thigh, hm, pc4); draw(PM.shin, mC(hm, mT(0, -0.43, 0), mRX(-legA)), pc4); } else draw(PM.leg, mC(base, mT(s * 0.1, 0.86, 0), mRX(legA)), pc4); const armA = p.mode === 1 ? -0.5 : -sw * s * 0.8; const am = mC(base, mT(s * 0.225, 1.41, 0), mRX(armA), mRZ(s * 0.07)); draw(PM.arm, am, [p.jacket[0], p.jacket[1], p.jacket[2], 0]); draw(PM.hand, am, [p.skin[0], p.skin[1], p.skin[2], 0]); }
      if (p.bag && p.mode !== 1) draw(PM.bag, mC(base, mT(0.36, 0, 0.42), mRX(p.mode === 0 ? 0.35 : 0)), [p.bag[0], p.bag[1], p.bag[2], 0]);
    }
    // ships
    r8DetR = r8Det > 170 ? Math.max(24, r8DetR * 0.94) : Math.min(62, r8DetR * 1.03);
    for (const s of ships) { s.x += s.dir * s.v * dt; if (s.x > 4500) s.x = -4500; if (s.x < -4500) s.x = 4500; const by = -1.4 + Math.sin(S.t * 0.6 + s.ph) * 0.35; const m = mC(mT(s.x, by, s.z), mRY(s.dir > 0 ? Math.PI / 2 : -Math.PI / 2), mRZ(Math.sin(S.t * 0.5 + s.ph) * 0.03), mRX(Math.sin(S.t * 0.4 + s.ph) * 0.015)); draw(s.mesh, m); }
    // dynamic planes: landing & takeoff on 01/19, taxi on apron
    const dyn                          = [];
    { const T = (S.t % 140); if (T < 70) { const t = T / 70; let z = -5200 + t * 7000; let y = Math.max(0, (-60 - z) * 0.052); if (z > -60) { const tt = (z + 60) / 1400; z = -60 + 1400 * (1 - Math.pow(1 - Math.min(1, tt), 1.7)); y = 0; } dyn.push({ i: 1, m: mC(mT(RW1.x, y, z), mRY(Math.PI), mRX(y > 0 ? 0.03 : 0)) }); }
      else { const t = (T - 70) / 70; const dist = 2400 * t * t * 1.3; const z = -280 + dist; const y = Math.max(0, (dist - 1600) * 0.13); dyn.push({ i: 0, m: mC(mT(RW1.x, y, z), mRY(Math.PI), mRX(y > 0 ? -Math.min(0.17, y * 0.004) : 0)) }); }
      const tx = ((S.t * 9) % 1300) - 290; const tx2 = tx < 590 ? tx : 590 - (tx - 590); dyn.push({ i: 2, m: mC(mT(Math.min(tx2, 600), 0, -280), mRY(tx < 590 ? -Math.PI / 2 : Math.PI / 2)) }); }
    { const u = (S.t * 7) % 390; const zz = u < 195 ? -275 + u : -275 + (390 - u); dyn.push({ i: 3, m: mC(mT(-270, 0, zz), mRY(u < 195 ? Math.PI : 0)) }); }
    V16.dyn(dyn); V17.dyn(dyn); for (const d of dyn) draw(dynPlanes[d.i].mesh, d.m); V16.draw(draw); V17.draw(draw); V18.draw(draw);
    // v15: moving apron life, suitcases on the reclaim belts, check-in bag drops, passport e-gate flaps
    { const T = S.t; const path = (pts, s, loop) => { let L = 0; const seg = []; const n = loop ? pts.length : pts.length - 1; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push([a, b, l]); L += l; } let u = loop ? ((s % L) + L) % L : ((s % (2 * L)) + 2 * L) % (2 * L); let rev = false; if (!loop && u > L) { u = 2 * L - u; rev = true; } for (const [a, b, l] of seg) { if (u <= l) { const f = u / l; const ddx = (b[0] - a[0]) * (rev ? -1 : 1), ddz = (b[1] - a[1]) * (rev ? -1 : 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(-ddx, -ddz)]; } u -= l; } return [pts[0][0], pts[0][1], 0]; };
      const veh = (m, p) => draw(m, mC(mT(p[0], 0, p[1]), mRY(p[2]))); const near = (x, z, R) => S.fly || Math.hypot(x - S.x, z - S.z) < R;
      const rA = [[-25, -54.5], [78, -54.5], [78, -57], [-25, -57]];
      for (const [k, off, sp] of [["bus", 0, 6], ["tug", 110, 5]]) { const p = path(rA, T * sp + off, true); if (near(p[0], p[1], 260)) { veh(R15M[k], p); if (k === "tug") for (let c = 1; c <= 3; c++) veh(R15M.cart, path(rA, T * sp + off - c * 3.8, true)); } }
      { const p = path([[100, -56], [100, -150]], T * 4, false); if (near(p[0], p[1], 300)) veh(R15M.fuel, p); }
      { const pts = [[-215, -205.5], [95, -205.5]]; for (const [off, sp] of [[0, 5], [300, 4.4]]) { const p = path(pts, T * sp + off, false); if (near(p[0], p[1], 260)) { veh(R15M.tug, p); for (let c = 1; c <= 3; c++) veh(R15M.cart, path(pts, T * sp + off - c * 3.8, false)); } } }
      { const p = path([[-10, -205], [-10, -244], [-150, -244]], T * 7, false); if (near(p[0], p[1], 320)) veh(R15M.bus, p); }
      if (!S.fly && S.y < 3) for (const cx of [42.5, 75]) { if (Math.hypot(cx - S.x, -34 - S.z) > 55) continue; const r = 1.2, za = -42.3, zb = -25.7, Ls = zb - za, Lc = Math.PI * r, L = 2 * Ls + 2 * Lc; for (let i = 0; i < 13; i++) { let u = ((T * 0.55 + i * L / 13 + cx) % L + L) % L; let x, z, ry; if (u < Ls) { x = cx + r; z = za + u; ry = Math.PI; } else if ((u -= Ls) < Lc) { const a = u / r; x = cx + r * Math.cos(a); z = zb + r * Math.sin(a); ry = Math.PI - a; } else if ((u -= Lc) < Ls) { x = cx - r; z = zb - u; ry = 0; } else { u -= Ls; const a = Math.PI + u / r; x = cx + r * Math.cos(a); z = za + r * Math.sin(a); ry = Math.PI - a; } const c = BAGC[(i * 7 + (cx | 0)) % BAGC.length]; draw(R15M.bag, mC(mT(x, 0.505, z), mRY(ry + Math.PI / 2)), [c[0], c[1], c[2], 0]); } }
      for (let i = R15.drops.length - 1; i >= 0; i--) { const b = R15.drops[i]; b.t += dt; if (b.t > 4.5) { R15.drops.splice(i, 1); continue; } const vx = b.x1 - b.x0, vz = b.z1 - b.z0, L = Math.hypot(vx, vz) || 1; const ux = vx / L, uz = vz / L; let x, z, y = b.y + 0.55; if (b.t < 0.7) { const f = b.t / 0.7; x = b.x0 + ux * 0.6 + (b.x1 - b.x0 - ux * 0.6) * f; z = b.z0 + uz * 0.6 + (b.z1 - b.z0 - uz * 0.6) * f; y = b.y + 0.3 + Math.sin(f * Math.PI) * 0.6; } else { const d = (b.t - 0.7) * 1.3; x = b.x1 + ux * d; z = b.z1 + uz * d; } draw(R15M.bag, mC(mT(x, y, z), mRY(Math.atan2(-ux, -uz))), [b.c[0], b.c[1], b.c[2], 0]); }
      R15.flap += Math.max(-dt * 2, Math.min(dt * 2, (S.passDone ? 1 : 0) - R15.flap)); if (!S.fly && Math.hypot(S.x + 24, S.z + 182) < 45 && w.r15flaps) { const a = R15.flap * 1.45; for (const [la, lb] of w.r15flaps) { draw(R15M.flap, mC(mT(la, L2 + 0.05, -182.3), mRY(a))); draw(R15M.flap, mC(mT(lb, L2 + 0.05, -182.3), mRY(Math.PI - a))); } }
    }
    // transparent pass
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -4);
    for (const e of texs) if (e.alpha && e.mesh) draw(e.mesh);
    for (const d of dyn) for (const dc of dynPlanes[d.i].decals) { gl.bindTexture(gl.TEXTURE_2D, dc.tex); draw(dc.mesh, d.m); } V17.drawAlpha(draw);
    for (const s of ships) { draw(wakeMesh, mC(mT(s.x, -1.15, s.z), mRY(s.dir > 0 ? Math.PI / 2 : -Math.PI / 2), mT(0, 0, -s.L * 0.45)), [1, 1, 1, 0], 0.8); }
    gl.disable(gl.POLYGON_OFFSET_FILL);
    draw(glassMesh, I4, [1, 1, 1, 0], 1);
    // points
    SHD.rec = false; gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(lprog.p); for (const k of ["aP", "aN", "aC", "aU", "aM"]) gl.disableVertexAttribArray(A[k]);
    const LA = lprog.a, LU = lprog.u; for (const k of ["aP", "aC", "aS", "aPh"]) gl.enableVertexAttribArray(LA[k]);
    gl.uniformMatrix4fv(LU.uVP, false, VP); gl.uniform3f(LU.uCam, S.x, eyeY, S.z); gl.uniform1f(LU.uScale, H / 900 * 1.0); gl.uniform1f(LU.uTime, S.t); gl.uniform1f(LU.uNight, P.night); gl.uniform1f(LU.uAlarm, S.alarm ? 1 : 0); gl.uniform1f(LU.uFogD, P.fogD);
    const lp = (buf             , n        ) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.vertexAttribPointer(LA.aP, 3, gl.FLOAT, false, 36, 0); gl.vertexAttribPointer(LA.aC, 4, gl.FLOAT, false, 36, 12); gl.vertexAttribPointer(LA.aS, 1, gl.FLOAT, false, 36, 28); gl.vertexAttribPointer(LA.aPh, 1, gl.FLOAT, false, 36, 32); gl.drawArrays(gl.POINTS, 0, n); };
    lp(lightBuf, lightCount);
    if (P.snow > 0) { for (let i = 0; i < SNOW; i++) { let y = snowP[i * 3 + 1] - dt * 3.2; let x = snowP[i * 3] + Math.sin(S.t + i) * dt * 1.5 + dt * (2 + V16.wind * 16); let z = snowP[i * 3 + 2]; if (y < -2) y += 30; if (x > 30) x -= 60; snowP[i * 3] = x; snowP[i * 3 + 1] = y; const o = i * 9; snowArr[o] = S.x + x; snowArr[o + 1] = eyeY - 6 + y; snowArr[o + 2] = S.z + z; snowArr[o + 3] = 0.9; snowArr[o + 4] = 0.92; snowArr[o + 5] = 0.95; snowArr[o + 6] = 7; snowArr[o + 7] = 9; snowArr[o + 8] = 0; } gl.bindBuffer(gl.ARRAY_BUFFER, snowBuf); gl.bufferData(gl.ARRAY_BUFFER, snowArr, gl.DYNAMIC_DRAW); lp(snowBuf, SNOW); }
    for (const k of ["aP", "aC", "aS", "aPh"]) gl.disableVertexAttribArray(LA[k]);
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
  const hash = (typeof location !== "undefined" ? location.hash : "") || "";
  if (hash.indexOf("shot=") >= 0) { const m = /shot=([a-z0-9]+)/.exec(hash); const k = m ? m[1] : ""; start(k === "explore" || k === "front" || k === "night" || k === "fly" || k === "snow" ? "explore" : "mission"); toastT = 0.01;
    const spots                           = { checkin: [-96.5, L2, 36.5, 0.62, 0.02], checkin2: [-111, L2, 39.2, 0.15, 0.06], checkin3: [-96.5, L2, 29, 0.85, 0.03], dutyfree: [-58, L2, 10.0, 0.0, 0.12], dutyfree2: [-58, L2, 3.5, 0.0, 0.06], plane1: [128, 0, -95, 2.0, 0.08], plane2: [70, 0, -62, -0.98, 0.05], awing2: [81, L2, -28, -0.93, 0.02], cidesk: [-103.2, L2, 34.5, 0.0, 0.0], bpatch: [12, 0, 20, 1.5708, -0.05], bpatch2: [20, 0, 30, 0.9, -0.1], planeside: [322, 3.6, -156, 1.5708, -0.01], planeengine: [262, 2.3, -163.5, 2.48, 0.02], planegear: [264, 1.2, -140, 1.15, 0.1], planetail: [264, 7.5, -116, 0.785, 0.1], planestairs: [236, 2.6, -177, -2.36, 0.02], loungec: [-16.2, L2, -37.0, 3.1416, 0.05], loungebar: [63.0, L2, -36.6, 3.1416, 0.05], arrsvc: [-46, 0, -27, 0.0, 0.06], arrsvc2: [-29.5, 0, -31.5, 0.0, 0.06], planefront: [275, 4, -200, 2.68, -0.04], planeclose: [232, 3, -192, -2.41, 0.0], planeport: [170, 5, -150, -1.5708, -0.03], loungea: [52, L2, -29, 0.3, 0.02], loungeb: [20.5, L2, -34.6, -1.5708, 0.08], reclaim3: [39.4, 0, -48.6, -2.95, -0.04], reclaim4: [75, 0, -14.5, 0.0, 0.05], lounge4: [40, L2, -30, -0.35, 0.02], lounge1: [44, L2, -4, 1.5708, 0.0], lounge2: [-2, L2, 2, -1.5708, 0.0], lounge3: [20, L2, -2, 0.0, 0.0], reclaim2: [48, 0, -15, 0.0, 0.05], carrent: [-111.8, 0, 26.6, 0.0, 0.1], escal: [-87, 0, 39.4, 0.0, 0.16], meet: [42, 0, 29, 0.0, 0.0], papanel: [-111, L2, 39.2, 0.15, 0.06], pabanner: [-58, L2, 9.6, 0.0, 0.1], patch: [-44, 0, 4, -1.5708, 0.02], patch2: [-10, 0, -10, 2.4, 0.0], deck: [-60, 0, 52, 1.2, 0.12], stack: [-112, 0, 78, 0.0, 0.16], wingl1: [-81.5, 0, 39.5, 0.57, 0.15], westl1: [-4, 0, 38, 1.25, 0.03], centl1: [16, 0, 30, -0.35, 0.04], toa1: [52, L2, -34, -1.75, 0.03], a1: [96, L2, -36, 0.5, 0.05], awing: [86, L2, -38, -1.5708, 0.04], security: [-28, L2, 37, 1.1, -0.05], hall: [32, L2, 21, 0.58, 0.16], pier: [-38, L2, -55, 0, 0.2], front: [-48.2, 0, 84, 0, 0.07], gate: [118, L2, -34, 0.2, 0.0], dgates: [-60, 0, -186, -1.4, 0.0], explore: [-55, 0, 70, 0, 0.08], night: [-18, 2.2, 122, -0.12, 0.12], sculpt: [-62, 2.2, 122, 0.55, 0.1], fly: [-420, 330, -380, -2.415, -0.3], snow: [250, L2, -28, 0.6, -0.05], bridge: [107, 4.6, -56, 0.4, -0.05], arrivals: [60, 0, 8, 0.585, 0.08], reclaim: [44, 0, -25, 0.33, 0.04], arrsigns: [40, 0, -24, -2.677, 0.12], arrsigns2: [48, 0, 10.5, 0.0, 0.17], dgates2: [10, 0, -184.6, 1.5708, 0.05], shops: [6, L2, 14, 3.0, 0.0], elda: [-23, L2, -27, 0.25, 0.04], lagoon: [-7.9, L2, 12.5, 3.1416, 0.05], tratt: [43, L2, -13, -1.5708, 0.06], shops2: [-8, L2, -24, 0.0, 0.02], advert: [36, 0, 24, -1.57, 0.07], tower: [380, 25, 60, -0.6, 0.0] };
    toastEl.classList.remove("show"); shotLock = 30; const r8GS = (kk        )                       => { if (kk.indexOf("gs") !== 0) return undefined; const gg = w.gates.find(q => q.id === kk.slice(2).toUpperCase()); if (!gg) return undefined; let fx = gg.door[0] - gg.x, fz = gg.door[2] - gg.z; if (Math.abs(fz) > Math.abs(fx)) { fx = 0; fz = Math.sign(fz); } else { fz = 0; fx = Math.sign(fx); } return [gg.x - fx * 9.0, gg.y, gg.z - fz * 9.0, Math.atan2(-fx, -fz), 0.2]; }; const sp = spots[k] || r8GS(k); if (sp) { S.x = sp[0]; S.y = sp[1]; S.z = sp[2]; S.yaw = sp[3]; S.pitch = sp[4]; } if (k === "night") S.preset = 2; if (k === "snow") S.preset = 3; if (k === "fly") { S.fly = true; S.preset = 0; } if (k === "hall") S.preset = 0;
    if (k === "title") title(); (window       ).__S = S; (window       ).__w = w; if (k === "planeside" || k === "planefront" || k === "planeclose" || k === "planeport" || k.indexOf("plane") === 0) S.fly = true; if (k === "dutyfree" || k === "dutyfree2") { const PP = (window       ).__P         ; for (let i = PP.length - 1; i >= 0; i--) { const p = PP[i]; if (Math.abs(p.y - L2) < 1.5 && p.x > -67 && p.x < -49 && p.z > -16 && p.z < 16) PP.splice(i, 1); else if (p.mode === 0 && Math.hypot(p.x + 58, p.z) < 45) p.mode = 2; } } if (k === "papanel") { paPanel.style.display = "block"; paTxt.value = "Final call for flight FI544 to Paris, please go to gate A1 now."; pbCap.disabled = false; } if (k === "pabanner") { paTxt.value = "Final call for flight FI544 to Paris, please go to gate A1 now."; paShow(paTxt.value); }
  } else title();
  (window).__kef = { S, w, keys, start, cur: () => curInter, doAct: () => { if (curInter) { curInter.act(); updHud(true); } }, unlock: () => { shotLock = 0; }, floorAt, blocked, target, waypoint: (t) => waypoint(t), wpLbl: () => r9WpLbl, flights: () => flights, myFlight: () => myFlight(), step: (dt) => movePlayer(dt), pick: () => pickInter(), R15, escFloor: (x, z, y) => escFloor(x, z, y) };

  // ===================== v16: Quick Play — fly a plane, staff jobs, apron vehicles, events & emergencies, airport sounds =====================
  const V16 = (() => {
    const V = { mode: "", sub: "", saved: null, random: false, randT: 100, sound: true, wind: 0, ev: { evac: false, snow: false, fire: false }, keys: {}, cam: 0, pts: 0 };
    try { V.sound = window.localStorage.getItem("kef16_snd") !== "0"; } catch (e) { /* ignore */ }
    const mkM = (f) => { const m = new MB(); f(m); return mkMesh(gl, m); };
    const dk = hex("#1c1d20");
    const wheels = (m, xs, zs, r) => { for (const x of xs) for (const z of zs) m.cb(x, r, z, 0.45, r * 2, r * 2, dk, 0); };
    const M = {
      follow: mkM(m => { m.cb(0, 0.85, 0, 1.9, 0.8, 4.4, hex("#f5c518"), 1); m.cb(0, 1.55, 0.3, 1.7, 0.65, 2.4, hex("#1c2b36"), 1); m.cb(0, 1.95, 0.3, 1.75, 0.12, 2.5, hex("#f5c518"), 1); for (let i = 0; i < 6; i++) m.cb(-0.75 + i * 0.3, 2.15, 0.3, 0.3, 0.28, 0.5, hex(i % 2 ? "#111111" : "#f5c518"), 1); m.cb(0, 2.42, 0.3, 1.2, 0.16, 0.3, hex("#ff9a00"), 8); m.cb(0, 0.6, -2.21, 1.6, 0.25, 0.05, hex("#111"), 1); wheels(m, [-0.95, 0.95], [-1.4, 1.4], 0.36); }),
      bus: R15M.bus,
      fire: mkM(m => { const red = hex("#d0161e"), wh = hex("#f2f2f2"), st = hex("#c0c4c8"); m.cb(0, 0.75, 0, 2.6, 0.4, 9.2, dk, 0); m.cb(0, 2.05, 1.0, 2.6, 2.3, 6.6, red, 1); m.cb(0, 1.95, -3.3, 2.6, 2.1, 2.4, red, 1); m.cb(0, 2.45, -4.52, 2.3, 0.9, 0.06, hex("#1c2b36"), 1); m.cb(0, 1.35, 0, 2.64, 0.26, 9.2, wh, 1); m.cb(0, 3.08, -3.3, 1.7, 0.18, 0.4, hex("#2a6bff"), 8); m.cb(0, 3.08, -3.3, 0.5, 0.2, 0.42, hex("#ff2a2a"), 8); m.cb(0, 3.35, -1.6, 0.6, 0.5, 0.6, st, 19); m.cb(0, 3.5, -2.5, 0.22, 0.22, 1.5, st, 19); m.cb(0, 3.3, 1.8, 0.9, 0.12, 5.6, st, 19); for (const z of [-0.5, 1.4, 3.3]) m.cb(1.31, 2.2, z, 0.04, 1.6, 1.6, hex("#9a1015"), 1); wheels(m, [-1.25, 1.25], [-3.2, 1.0, 3.0], 0.55); }),
      flame: mkM(m => m.cb(0, 0, 0, 1, 1, 1, hex("#ff6a10"), 8)), core: mkM(m => m.cb(0, 0, 0, 1, 1, 1, hex("#ffd23a"), 8)), smoke: mkM(m => m.cb(0, 0, 0, 1, 1, 1, hex("#3b3d40"), 0)), drop: mkM(m => m.cb(0, 0, 0, 1, 1, 1, hex("#d8efff"), 8)), foam: mkM(m => m.cb(0, 0, 0, 1, 1, 1, hex("#f4f8fb"), 1)),
    };
    // ---------- UI ----------
    const css2 = document.createElement("style"); css2.textContent = [
      ".kef.v16on .mission,.kef.v16on .compass,.kef.v16on .mm,.kef.v16on .side,.kef.v16on .act,.kef.v16on .fly{display:none!important}",
      ".kef .ib.play{background:linear-gradient(135deg,#2453d6,#e0218a);border-color:rgba(255,255,255,.5)}",
      "@media (max-width:430px){.kef .side .ib{width:36px;height:36px;font-size:16px;border-radius:12px}.kef .side{gap:4px}}",
      ".kef .v16sheet{position:absolute;left:8px;right:8px;bottom:max(8px,env(safe-area-inset-bottom));max-height:74vh;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:14px 14px 12px;z-index:60;pointer-events:auto;touch-action:pan-y}",
      ".kef .v16sheet h3{margin:0 0 4px;font-size:19px}.kef .v16sheet p{margin:2px 0 10px;font-size:12.5px;opacity:.8}",
      ".kef .v16grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}",
      ".kef .v16b{border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.1);border-radius:14px;padding:11px 8px;font-size:14px;font-weight:750;min-height:48px;line-height:1.2;text-align:center}",
      ".kef .v16b small{display:block;font-size:10.5px;font-weight:500;opacity:.75;margin-top:2px}.kef .v16b.big{grid-column:1/3;background:linear-gradient(135deg,#2453d6,#7a3be0);font-size:16px}.kef .v16b.red{background:linear-gradient(135deg,#c8102e,#ff6a10)}.kef .v16b.on{background:#1c7a3a}",
      ".kef .v16sec{font-size:11px;letter-spacing:.08em;text-transform:uppercase;opacity:.65;margin:8px 2px 6px;font-weight:700}",
      ".kef .v16hud{position:absolute;left:8px;right:8px;top:calc(max(10px,env(safe-area-inset-top)) + 54px);padding:7px 10px;z-index:40;pointer-events:none;display:none}",
      ".kef .v16inst{display:flex;justify-content:space-between;gap:4px;font-variant-numeric:tabular-nums}.kef .v16inst div{flex:1;text-align:center;font-size:17px;font-weight:800}.kef .v16inst small{display:block;font-size:9.5px;font-weight:600;opacity:.65;letter-spacing:.06em}",
      ".kef .v16hint{font-size:12.5px;font-weight:650;color:#ffe27a;margin-top:4px;text-align:center}",
      ".kef .v16pad{position:absolute;left:0;right:0;bottom:max(10px,env(safe-area-inset-bottom));height:186px;z-index:45;pointer-events:none;display:none}",
      ".kef .v16pad button{position:absolute;pointer-events:auto;border-radius:18px;border:1px solid rgba(255,255,255,.28);background:rgba(12,20,44,.62);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font-size:22px;font-weight:800;touch-action:none;padding:0}",
      ".kef .v16pad button.hold{background:rgba(36,83,214,.85)}.kef .v16pad button small{display:block;font-size:10px;font-weight:600;opacity:.8}",
      ".kef .v16top{position:absolute;left:8px;right:8px;top:calc(max(10px,env(safe-area-inset-top)) + 128px);display:none;gap:6px;justify-content:center;flex-wrap:wrap;z-index:46}",
      ".kef .v16top button{pointer-events:auto;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(12,20,44,.66);font-size:12.5px;font-weight:750;padding:7px 9px;min-height:34px}.kef .v16top button.x{background:rgba(200,16,46,.85)}",
      ".kef .v16game{position:absolute;left:8px;right:8px;bottom:max(8px,env(safe-area-inset-bottom));padding:12px;z-index:50;display:none;pointer-events:auto}",
      ".kef .v16game .row{display:flex;gap:8px;margin-top:10px}.kef .v16game .row button{flex:1;min-height:50px;border-radius:14px;border:none;font-size:15px;font-weight:800}",
      ".kef .ok{background:#1c9a4a}.kef .no{background:#c8102e}.kef .mid{background:#d98a00}",
      ".kef .v16card{background:#f4efe2;color:#1b1b1b;border-radius:12px;padding:10px;font-size:13px;line-height:1.45;display:flex;gap:10px;align-items:center}",
      ".kef .v16card .ph{font-size:44px;line-height:1}.kef .v16card b{font-size:15px}.kef .v16ghead{display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:700;margin-bottom:8px}",
      ".kef .v16xray{position:relative;height:150px;border-radius:12px;background:#03101c;overflow:hidden;border:2px solid #1d6fa5}",
      ".kef .v16bag{position:absolute;top:18px;height:112px;width:200px;border:3px solid rgba(120,220,255,.65);border-radius:16px;background:rgba(40,140,200,.18);transition:left 1.1s ease-out}",
      ".kef .v16bag span{position:absolute;font-size:30px;filter:grayscale(1) brightness(1.4) sepia(1) hue-rotate(150deg) saturate(3) contrast(1.2);opacity:.9}",
      ".kef .v16timer{height:5px;border-radius:3px;background:#ffd23a;margin-top:8px;transition:width .2s linear}",
      ".kef .v16radar{position:absolute;right:10px;top:calc(max(10px,env(safe-area-inset-top)) + 56px);width:132px;height:132px;border-radius:50%;background:radial-gradient(circle,#06331c 0,#021a0e 70%);border:2px solid #2ee07a;overflow:hidden;z-index:44;display:none;pointer-events:none}",
      ".kef .v16radar:after{content:'';position:absolute;inset:0;background:conic-gradient(from 0deg,rgba(46,224,122,.45),rgba(46,224,122,0) 25%);animation:v16sw 2.4s linear infinite;border-radius:50%}",
      "@keyframes v16sw{to{transform:rotate(360deg)}}.kef .v16radar i{position:absolute;width:6px;height:6px;margin:-3px;border-radius:50%;background:#7dffb0;box-shadow:0 0 6px #7dffb0}.kef .v16radar i.rw{width:3px;height:50px;margin:0;border-radius:1px;background:rgba(255,255,255,.35);box-shadow:none}",
      ".kef .v16req{display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.08);border-radius:12px;padding:7px 8px;margin-top:6px;font-size:12.5px}.kef .v16req b{font-size:13.5px}.kef .v16req div{flex:1}.kef .v16req button{min-height:40px;min-width:74px;border-radius:12px;border:none;font-weight:800;font-size:13px}",
      ".kef .v16red{position:absolute;inset:0;pointer-events:none;z-index:30;display:none;background:radial-gradient(ellipse at center,rgba(255,0,0,0) 40%,rgba(255,0,0,.45) 100%);animation:v16fl .7s steps(2) infinite}@keyframes v16fl{50%{opacity:.15}}",
      ".kef .v16banner{position:absolute;left:10px;right:10px;top:calc(max(10px,env(safe-area-inset-top)) + 54px);z-index:55;padding:10px 12px;border-radius:14px;font-weight:800;font-size:14px;display:none;background:linear-gradient(135deg,#ffd23a,#ff8a1f);color:#1b1b1b;box-shadow:0 8px 24px rgba(0,0,0,.4);pointer-events:auto}",
      ".kef.v16on .v16banner{top:calc(max(10px,env(safe-area-inset-top)) + 126px);bottom:auto}",
      ".kef .v16banner button{margin-top:6px;width:100%;min-height:40px;border:none;border-radius:10px;background:#c8102e;color:#fff;font-weight:800;font-size:14px}",
      ".kef .v16win{position:absolute;inset:0;pointer-events:none;z-index:20;display:none;box-shadow:inset 0 0 0 26px #e9e6df;border-radius:40% 40% 40% 40%/30% 30% 30% 30%}",
      ".kef .v16dash{position:absolute;left:0;right:0;bottom:0;height:34%;pointer-events:none;z-index:20;display:none;background:linear-gradient(#2a2d33,#15171b);border-top:3px solid #3c4048;clip-path:polygon(0 18%,30% 0,70% 0,100% 18%,100% 100%,0 100%)}",
    ].join("\n"); root.appendChild(css2);
    const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
    const stop = (e) => e.stopPropagation(); const shield = (e) => { for (const t of ["pointerdown", "pointermove", "pointerup", "touchstart", "mousedown", "click", "wheel"]) e.addEventListener(t, stop); };
    const sheet = mk("div", "v16sheet glass"); sheet.style.display = "none"; shield(sheet); root.appendChild(sheet);
    const hud = mk("div", "v16hud glass"); root.appendChild(hud); const inst = mk("div", "v16inst"); const hint = mk("div", "v16hint"); hud.appendChild(inst); hud.appendChild(hint);
    const pad = mk("div", "v16pad"); root.appendChild(pad); const topB = mk("div", "v16top"); root.appendChild(topB); shield(topB);
    const game = mk("div", "v16game glass"); shield(game); root.appendChild(game);
    const radar = mk("div", "v16radar"); root.appendChild(radar);
    const red = mk("div", "v16red"); root.appendChild(red); const banner = mk("div", "v16banner"); shield(banner); root.appendChild(banner);
    const win = mk("div", "v16win"); root.appendChild(win); const dash = mk("div", "v16dash"); root.appendChild(dash);
    let bannerT = 0; const showBanner = (txt, btn, fn, dur = 6) => { banner.replaceChildren(mk("div", "", txt)); if (btn) { const b = mk("button", "", btn); b.addEventListener("click", (e) => { e.stopPropagation(); banner.style.display = "none"; fn(); }); banner.appendChild(b); } banner.style.display = "block"; bannerT = dur; };
    const bPlay = mkIB("🎮", "Play: fly, staff jobs, vehicles, events", () => openSheet()); bPlay.classList.add("play"); side.insertBefore(bPlay, side.firstChild);
    // ---------- audio ----------
    const SND = { ready: false };
    const initSnd = () => { const a = audio(); if (!a || SND.ready) return; try { SND.ready = true; const len = a.sampleRate * 2; const buf = a.createBuffer(1, len, a.sampleRate); const d = buf.getChannelData(0); let b0 = 0; for (let i = 0; i < len; i++) { const wn = Math.random() * 2 - 1; b0 = 0.97 * b0 + 0.03 * wn; d[i] = b0 * 3.5 + wn * 0.08; }
        SND.master = a.createGain(); SND.master.gain.value = V.sound ? 1 : 0; SND.master.connect(a.destination);
        const chain = (type, f, q) => { const s = a.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = 0.7 + Math.random() * 0.6; const fl = a.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = a.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(SND.master); s.start(); return { g, fl }; };
        SND.mur = chain("lowpass", 420, 0.5); SND.jet = chain("lowpass", 900, 0.7); SND.wind = chain("bandpass", 650, 0.9);
        const o = a.createOscillator(); o.type = "sawtooth"; o.frequency.value = 700; const og = a.createGain(); og.gain.value = 0; const of = a.createBiquadFilter(); of.type = "lowpass"; of.frequency.value = 1800; o.connect(of); of.connect(og); og.connect(SND.master); o.start(); SND.sir = { o, g: og };
      } catch (e) { SND.ready = false; } };
    const sg = (n, v) => { if (SND.ready && SND[n]) { try { SND[n].g.gain.setTargetAtTime(v, ac.currentTime, 0.25); } catch (e) { /* */ } } };
    const setSound = (on) => { V.sound = on; try { window.localStorage.setItem("kef16_snd", on ? "1" : "0"); } catch (e) { /* */ } initSnd(); if (SND.master) SND.master.gain.value = on ? 1 : 0; toast(on ? "🔊 Airport sounds on" : "🔇 Airport sounds off"); };
    const horn = () => { tone(310, 0, 0.45, "sawtooth", 0.12); tone(390, 0, 0.45, "sawtooth", 0.09); };
    const buzz = () => tone(150, 0, 0.35, "square", 0.12, 110); const ding = () => { tone(988, 0, 0.12, "sine", 0.12); tone(1319, 0.1, 0.18, "sine", 0.1); };
    const bell = () => { for (let i = 0; i < 6; i++) tone(1250, i * 0.16, 0.12, "square", 0.08); };
    // ---------- helpers ----------
    const fwd = (h) => [-Math.sin(h), -Math.cos(h)];
    const look = (fx, fy, fz, tx, ty, tz) => { S.x = fx; S.y = fy; S.z = fz; S.yaw = Math.atan2(-(tx - fx), -(tz - fz)); S.pitch = Math.atan2(ty - fy, Math.hypot(tx - fx, tz - fz)); };
    const addPts = (n, msg) => { V.pts += n; S.score += n; if (msg) toast(msg + (n ? "  " + (n > 0 ? "+" : "") + n + " ⭐" : ""), 2.2); };
    const holdBtn = (label, sub, css, key) => { const b = mk("button", ""); b.innerHTML = label + (sub ? "<small>" + sub + "</small>" : ""); b.style.cssText = css; const on = (e) => { e.stopPropagation(); e.preventDefault(); audio(); V.keys[key] = 1; b.classList.add("hold"); }; const off = (e) => { e.stopPropagation(); V.keys[key] = 0; b.classList.remove("hold"); }; b.addEventListener("pointerdown", on); for (const t of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(t, off); b.addEventListener("click", stop); b.addEventListener("touchstart", stop); pad.appendChild(b); return b; };
    const tapBtn = (label, fn, cls) => { const b = mk("button", cls || "", label); b.addEventListener("click", (e) => { e.stopPropagation(); audio(); fn(b); }); topB.appendChild(b); return b; };
    const kd = (k) => V.keys[k] || keys[k];
    // ---------- enter / exit ----------
    const enter = (mode, sub) => {
      if (S.phase !== "play") start("explore");
      if (V.mode) leave(true); { const K7 = window.__kef.V17; if (K7 && K7.mode) K7.leave(true); } initSnd();
      if (closeOvl) try { closeOvl(); } catch (e) { /* */ }
      V.saved = { x: S.x, y: S.y, z: S.z, yaw: S.yaw, pitch: S.pitch, fly: S.fly }; V.mode = mode; V.sub = sub; V.keys = {}; V.cam = 0;
      root.classList.add("v16on"); sheet.style.display = "none"; pad.replaceChildren(); topB.replaceChildren(); game.style.display = "none"; game.replaceChildren(); hud.style.display = "none"; radar.style.display = "none"; win.style.display = "none"; dash.style.display = "none";
      S.fly = mode === "plane" || mode === "drive" || (mode === "staff" && sub === "atc"); flyBox.style.display = "none";
      tapBtn("🚶 Exit", () => leave(), "x");
      if (mode === "plane") startPlane(); else if (mode === "drive") startDrive(sub); else if (mode === "staff") startStaff(sub);
    };
    const leave = (quiet) => {
      if (!V.mode) return; const sv = V.saved; V.mode = ""; V.sub = ""; V.keys = {}; root.classList.remove("v16on"); pad.style.display = "none"; topB.style.display = "none"; hud.style.display = "none"; game.style.display = "none"; radar.style.display = "none"; win.style.display = "none"; dash.style.display = "none";
      sg("jet", 0); sg("sir", 0); V.siren = false; clearTimeout(V.gTimer);
      if (sv) { S.x = sv.x; S.y = sv.y; S.z = sv.z; S.yaw = sv.yaw; S.pitch = sv.pitch; S.fly = sv.fly; if (S.fly) flyBox.style.display = "flex"; }
      if (!quiet) toast("🚶 Back to walking" + (V.pts ? " · ⭐ " + V.pts + " points this session" : ""));
    };
    // ---------- ✈️ FLY A PLANE ----------
    const PL = { x: 0, z: 0, y: 0, h: 0, v: 0, pitch: 0, roll: 0, thr: 0, gear: true, flaps: 1, phase: "gate", pushT: 0, cam: 0, wp: 0, landed: 0, air: 0 };
    const TAXI = [[30, -150], [30, -280], [300, -280], [860, -280], [900, -262]];
    const startPlane = () => {
      Object.assign(PL, { x: 30, z: -112, y: 0, h: Math.PI, v: 0, pitch: 0, roll: 0, thr: 0, gear: true, flaps: 1, phase: "gate", pushT: 0, cam: 0, wp: 0, air: 0 });
      pad.style.display = "block"; topB.style.display = "flex"; hud.style.display = "block";
      holdBtn("◀", "steer", "left:10px;bottom:0;width:66px;height:66px", "L"); holdBtn("▶", "steer", "left:84px;bottom:0;width:66px;height:66px", "R");
      holdBtn("▲", "nose up", "left:10px;bottom:76px;width:66px;height:58px", "U"); holdBtn("▼", "nose dn", "left:84px;bottom:76px;width:66px;height:58px", "D");
      holdBtn("＋", "throttle", "right:10px;bottom:76px;width:76px;height:58px", "T+"); holdBtn("－", "throttle", "right:10px;bottom:0;width:76px;height:66px", "T-");
      holdBtn("⏪", "pushback", "right:94px;bottom:0;width:66px;height:66px", "P");
      const camB = tapBtn("🎥 Chase", (b) => { PL.cam = (PL.cam + 1) % 3; b.textContent = ["🎥 Chase", "🧑‍✈️ Cockpit", "💺 Cabin"][PL.cam]; });
      const gB = tapBtn("⚙️ Gear ↓", (b) => { if (PL.y < 1 && PL.gear) { toast("Can't raise the gear on the ground!"); return; } PL.gear = !PL.gear; b.textContent = PL.gear ? "⚙️ Gear ↓" : "⚙️ Gear ↑"; tone(200, 0, 0.6, "sawtooth", 0.05, 120); });
      const fB = tapBtn("🪶 Flaps 1", (b) => { PL.flaps = (PL.flaps + 1) % 4; b.textContent = "🪶 Flaps " + PL.flaps; });
      tapBtn("⏩ Runway", () => { Object.assign(PL, { x: 900, z: -250, y: 0, h: Math.PI, v: 0, pitch: 0, thr: 0, phase: "taxi", wp: TAXI.length }); toast("🛫 Lined up on runway 19 — full throttle!"); });
      tapBtn("🛬 Approach", () => { Object.assign(PL, { x: 900, z: -3000, y: 160, h: Math.PI, v: 70, pitch: -0.05, thr: 0.45, phase: "air", gear: true, flaps: 3, air: 1 }); gB.textContent = "⚙️ Gear ↓"; fB.textContent = "🪶 Flaps 3"; toast("🛬 On final for runway 19 — keep it steady and touch down gently"); });
      void camB; toast("✈️ You're the captain! Tap ⏪ to push back from the gate");
    };
    const planeStep = (dt) => {
      const steer = (kd("R") || kd("ArrowRight") || kd("KeyD") ? 1 : 0) - (kd("L") || kd("ArrowLeft") || kd("KeyA") ? 1 : 0);
      const pin = (kd("U") || kd("ArrowDown") || kd("KeyS") ? 1 : 0) - (kd("D") || kd("ArrowUp") || kd("KeyW") ? 1 : 0);
      if (kd("T+") || kd("ShiftLeft")) PL.thr = Math.min(1, PL.thr + dt * 0.45); if (kd("T-") || kd("ControlLeft")) PL.thr = Math.max(0, PL.thr - dt * 0.6);
      const f = fwd(PL.h); const ground = PL.y <= 0.01;
      if (kd("P") && ground && (PL.phase === "gate" || PL.phase === "push")) { if (PL.phase === "gate") { PL.phase = "push"; toast("🚜 Pushback started — steer to turn the tail"); tone(90, 0, 1.2, "sawtooth", 0.05); } }
      if (PL.phase === "push") { PL.pushT += dt; PL.v = -2.4; PL.h += (0.36 - steer * 0.12) * dt; if (PL.pushT > 9 || (PL.pushT > 2 && !kd("P") && PL.pushT > 6)) { PL.phase = "taxi"; PL.v = 0; PL.h = 0; addPts(100, "✅ Pushback complete! Throttle up ＋ and taxi to runway 19"); } }
      else if (PL.phase === "gate") { PL.v = 0; if (PL.thr > 0.05) { PL.thr = 0; toast("Push back first with ⏪!"); } }
      else if (ground) {
        const acc = PL.thr * 3.4 - (PL.thr < 0.05 ? 1.2 : 0.15) - 0.0002 * PL.v * PL.v - (PL.landed > 0 ? 1.5 : 0); PL.v = Math.max(0, PL.v + acc * dt);
        PL.h -= steer * dt * (PL.v < 25 ? 0.45 * Math.min(1, PL.v / 4) : 0.06);
        if (PL.v > 64 && pin > 0) { PL.phase = "air"; PL.y = 0.2; PL.pitch = 0.12; PL.air = 1; addPts(300, "🛫 Rotate! You're flying! Raise the gear ⚙️"); }
        if (PL.landed > 0) { PL.landed -= dt; }
      }
      if (PL.phase === "air") {
        PL.pitch = Math.max(-0.3, Math.min(0.32, PL.pitch + pin * dt * 0.35)); PL.roll += (steer * 0.45 - PL.roll) * Math.min(1, dt * 2.5);
        const drag = 0.00028 + (PL.gear ? 0.00008 : 0) + PL.flaps * 0.00005; PL.v = Math.max(30, PL.v + (PL.thr * 3.6 - drag * PL.v * PL.v - Math.sin(PL.pitch) * 9.8 * 0.6) * dt);
        PL.h -= PL.roll * 0.55 * dt; let vs = PL.v * Math.sin(PL.pitch) * (0.85 + PL.flaps * 0.05); if (PL.v < 58 - PL.flaps * 4) vs -= (58 - PL.flaps * 4 - PL.v) * 0.6; PL.vs = vs; PL.y = Math.min(3500, PL.y + vs * dt);
        if (PL.y <= 0) { PL.y = 0; const onRw = Math.abs(PL.x - RW1.x) < 32 && PL.z > RW1.zN && PL.z < RW1.zS || Math.abs(PL.z - RW2.z) < 32 && PL.x > RW2.xW && PL.x < RW2.xE;
          if (PL.gear && vs > -7 && onRw) { PL.phase = "taxi"; PL.pitch = 0; PL.roll = 0; PL.landed = 25; PL.thr = 0; addPts(vs > -3.6 ? 800 : 500, vs > -3.6 ? "🧈 Butter landing! Welcome to Keflavík" : "🛬 Landed! A bit firm, but safe"); ding(); }
          else { buzz(); toast(!PL.gear ? "💥 Belly landing — you forgot the gear! Try again" : !onRw ? "💥 That's not a runway! Back to the approach" : "💥 Too hard! Back to the approach", 3); Object.assign(PL, { x: 900, z: -3000, y: 160, h: Math.PI, v: 70, pitch: -0.05, thr: 0.45, phase: "air", gear: true, flaps: 3, roll: 0 }); }
        }
      }
      { const nx = PL.x + f[0] * PL.v * dt * Math.cos(PL.pitch), nz = PL.z + f[1] * PL.v * dt * Math.cos(PL.pitch); if (PL.y <= 0.01 && PL.phase !== "push" && !limitOK(nx, nz)) { if (PL.v > 3) { buzz(); toast("🛑 Stop! Edge of the taxiway — steer back", 1.6); } PL.v = 0; } else { PL.x = nx; PL.z = nz; } }
      if (PL.phase === "taxi" && PL.wp < TAXI.length && ground) { const t = TAXI[PL.wp]; if (Math.hypot(t[0] - PL.x, t[1] - PL.z) < 22) PL.wp++; }
      // camera
      const cy = PL.y + 3.9; const sp = Math.sin(PL.pitch);
      if (PL.cam === 0) { const back = 52 + PL.v * 0.12; look(PL.x - f[0] * back, Math.max(1.5, PL.y + 14 - sp * back), PL.z - f[1] * back, PL.x + f[0] * 10, cy + 2, PL.z + f[1] * 10); }
      else if (PL.cam === 1) { S.x = PL.x + f[0] * 23.4; S.z = PL.z + f[1] * 23.4; S.y = cy + 0.9 + sp * 22; S.yaw = PL.h; S.pitch = PL.pitch - 0.08; }
      else { const r = [-f[1], f[0]]; const sd = -1; S.x = PL.x + r[0] * 3.2 * sd + f[0] * 3; S.z = PL.z + r[1] * 3.2 * sd + f[1] * 3; S.y = cy + 0.9; S.yaw = PL.h + Math.PI / 2 + 0.12; S.pitch = PL.pitch - 0.3; }
      win.style.display = PL.cam === 2 ? "block" : "none"; dash.style.display = PL.cam === 1 ? "block" : "none";
      // HUD
      const kt = Math.round(Math.abs(PL.v) * 1.944), ft = Math.round(PL.y * 3.281), hdg = ((Math.round((-PL.h * 180 / Math.PI) % 360) + 360) % 360 || 360);
      const cell = (l, v) => "<div>" + v + "<small>" + l + "</small></div>";
      inst.innerHTML = cell("SPEED kt", kt) + cell("ALT ft", ft) + cell("HDG", String(hdg).padStart(3, "0")) + cell("THR", Math.round(PL.thr * 100) + "%") + cell("GEAR", PL.gear ? "↓" : "↑");
      let ht = ""; if (PL.phase === "gate") ht = "Tap and hold ⏪ to push back"; else if (PL.phase === "push") ht = "Pushing back… steer ◀ ▶ to swing the tail";
      else if (PL.phase === "taxi" && PL.landed > 0) ht = "Slow down: throttle to 0% — great flying!";
      else if (PL.phase === "taxi" && PL.wp < TAXI.length) { const t = TAXI[PL.wp]; const ang = Math.atan2(t[0] - PL.x, -(t[1] - PL.z)) + PL.h; const a = ((ang % 6.283) + 6.283) % 6.283; const dir = a < 0.4 || a > 5.88 ? "⬆️ straight" : a < 3.14 ? "➡️ turn right" : "⬅️ turn left"; ht = "Taxi to runway 19: " + dir + " · " + Math.round(Math.hypot(t[0] - PL.x, t[1] - PL.z)) + " m (or ⏩ Runway)"; }
      else if (PL.phase === "taxi") ht = kt < 125 ? "Full throttle ＋! Pull ▲ at 125 kt to take off" : "PULL ▲ NOW to rotate!";
      else if (PL.phase === "air") ht = PL.y < 120 && PL.vs < 0 ? (PL.gear ? "Gear down ✓ Touch down gently (sink slowly)" : "⚠️ GEAR! Tap ⚙️ to lower the gear") : PL.y > 400 ? "Look at KEF below! Tap 🛬 Approach to land" : "Climb ▲, turn ◀ ▶ and fly over the airport";
      hint.textContent = ht;
      sg("jet", 0.03 + PL.thr * 0.16 * (PL.cam === 1 ? 0.6 : 1)); if (SND.jet && SND.ready) SND.jet.fl.frequency.value = 500 + PL.thr * 1400;
    };
    // ---------- 🚒 DRIVE ----------
    const DV = { x: 0, z: 0, h: 0, v: 0, kind: "follow" };
    const drops = []; let cannon = false;
    const DEF = { follow: { max: 24, name: "Follow-Me Car", acc: 6, back: 12 }, bus: { max: 14, name: "Airport Bus", acc: 2.8, back: 27 }, fire: { max: 20, name: "Fire Truck", acc: 4, back: 17 } };
    const startDrive = (k) => { if (k === "fire") banner.style.display = "none";
      const P0 = { follow: [262, -66, 0.6 + Math.PI], bus: [40, -125, -Math.PI / 2], fire: [255, -95, Math.PI / 2] }[k]; Object.assign(DV, { x: P0[0], z: P0[1], h: P0[2], v: 0, kind: k });
      pad.style.display = "block"; topB.style.display = "flex"; hud.style.display = "block";
      holdBtn("◀", "", "left:10px;bottom:0;width:70px;height:70px", "L"); holdBtn("▶", "", "left:88px;bottom:0;width:70px;height:70px", "R");
      holdBtn("⛽", "gas", "right:10px;bottom:0;width:80px;height:84px", "G"); holdBtn("🛑", "brake/rev", "right:98px;bottom:0;width:70px;height:70px", "B");
      if (k === "fire") { holdBtn("💦", "water", "right:10px;bottom:94px;width:80px;height:66px", "W"); }
      tapBtn(k === "fire" ? "🚨 Siren" : k === "follow" ? "🟡 Beacon" : "🔔 Bell", () => { V.siren = !V.siren; if (k !== "fire") { ding(); V.siren = false; } });
      tapBtn("📯 Horn", () => horn());
      if (k === "fire") tapBtn("🔥 Start engine fire", () => trigger("fire"));
      toast({ follow: "🟡 Follow-Me car: lead the planes around the apron!", bus: "🚌 Airport bus: drive passengers to the remote stands", fire: "🚒 Fire truck: hold 💦 for the water cannon" }[k]);
    };
    const limitOK = (x, z) => { if (x < -295 || x > 960 || z < -345 || z > 2750) return false; if (x < 82 && z > -49) return false; if (x < 312 && z > 9) return false; if (Math.abs(x - 330) < 19 && Math.abs(z + 10) < 13) return false; return true; };
    const driveStep = (dt) => {
      const d = DEF[DV.kind]; const steer = (kd("R") || kd("ArrowRight") || kd("KeyD") ? 1 : 0) - (kd("L") || kd("ArrowLeft") || kd("KeyA") ? 1 : 0);
      const gas = kd("G") || kd("ArrowUp") || kd("KeyW"), brk = kd("B") || kd("ArrowDown") || kd("KeyS");
      if (gas) DV.v = Math.min(d.max, DV.v + d.acc * dt); else if (brk) DV.v = DV.v > 0.3 ? Math.max(0, DV.v - 12 * dt) : Math.max(-5, DV.v - 3 * dt); else DV.v *= Math.pow(0.6, dt);
      DV.h -= steer * dt * DV.v / (d.back * 0.45) * 1.0; const f = fwd(DV.h); const nx = DV.x + f[0] * DV.v * dt, nz = DV.z + f[1] * DV.v * dt;
      if (limitOK(nx, nz)) { DV.x = nx; DV.z = nz; } else { if (Math.abs(DV.v) > 6) { buzz(); toast("💥 Bonk! Careful around the terminal", 1.5); } DV.v = 0; }
      look(DV.x - f[0] * d.back, 5.5 + d.back * 0.28, DV.z - f[1] * d.back, DV.x + f[0] * 6, 2.2, DV.z + f[1] * 6);
      cannon = DV.kind === "fire" && !!(kd("W") || kd("Space"));
      if (cannon) for (let i = 0; i < 3; i++) { const sx = (Math.random() - 0.5) * 2.2; drops.push({ x: DV.x + f[0] * 3.2, y: 3.5, z: DV.z + f[1] * 3.2, vx: f[0] * 26 + (-f[1]) * sx + DV.v * f[0], vy: 5 + Math.random() * 2.5, vz: f[1] * 26 + f[0] * sx + DV.v * f[1], t: 0 }); }
      if (drops.length > 180) drops.splice(0, drops.length - 180);
      const kmh = Math.round(Math.abs(DV.v) * 3.6); const cell = (l, v) => "<div>" + v + "<small>" + l + "</small></div>";
      inst.innerHTML = cell("km/h", kmh) + cell("VEHICLE", { follow: "🟡", bus: "🚌", fire: "🚒" }[DV.kind]) + (DV.kind === "fire" ? cell("FIRE", FIRE.on ? Math.ceil(FIRE.hp) + "%" : "—") : cell("⭐", V.pts));
      let ht = d.name + ": ⛽ gas · 🛑 brake · ◀ ▶ steer"; if (DV.kind === "fire" && FIRE.on) { const dd = Math.hypot(FIRE.x - DV.x, FIRE.z - DV.z); const ang = Math.atan2(FIRE.x - DV.x, -(FIRE.z - DV.z)) + DV.h; const a = ((ang % 6.283) + 6.283) % 6.283; ht = dd > 30 ? "🔥 Fire at stand — " + (a < 0.35 || a > 5.93 ? "⬆️ ahead" : a < 3.14 ? "➡️ right" : "⬅️ left") + " · " + Math.round(dd) + " m" : "💦 HOLD the water cannon on the flames!"; }
      else if (DV.kind === "bus") ht = "🚌 Drive to the planes on the remote stands (east apron)"; hint.textContent = ht;
      sg("jet", 0.02 + Math.abs(DV.v) / d.max * 0.05); if (SND.jet && SND.ready) SND.jet.fl.frequency.value = 250 + Math.abs(DV.v) * 20;
      if (DV.kind === "bus") { for (const st of [[200, -150], [250, -150], [150, -220], [210, -230], [-150, -260], [-220, -110]]) { const key = "bus" + st[0]; if (Math.hypot(DV.x - st[0] + 16, DV.z - st[1] + 6) < 14 && Math.abs(DV.v) < 2 && !V[key]) { V[key] = 1; addPts(150, "🚌 Passengers delivered to the plane!"); ding(); } } }
    };
    // ---------- 🔥 ENGINE FIRE ----------
    const FIRE = { on: false, hp: 100, x: 205.9, y: 1.85, z: -152.4 };
    // ---------- AI traffic for ATC ----------
    const AT = { list: [], t: 0, next: 4, seq: 0 };
    const codes = ["FI204 London", "BA801 Heathrow", "OG110 Copenhagen", "SK596 Oslo", "FI614 New York", "LH859 Frankfurt", "U22340 Gatwick", "DL239 New York", "FI450 Manchester", "OG901 Boston", "BA803 Heathrow", "FI318 Stockholm"];
    const AI17 = (c) => { const k = ({ FI: 0, OG: 2, U2: 3, BA: 4, SK: 5, DL: 6, LH: 7 })[c.slice(0, 2)]; return k === undefined ? 1 : k; };
    const atNew = () => { const dep = Math.random() < 0.55 && !AT.list.some(a => a.ph === "gate" || a.ph === "reqPush"); const code = codes[AT.seq++ % codes.length]; const sx = [-120, -40, 60, 120][AT.seq % 4];
      if (dep) AT.list.push({ code, dep: true, ph: "reqPush", t: 0, wait: 0, x: sx, z: -110, y: 0, h: Math.PI, v: 0, i: AI17(code), wp: 0, path: [[sx, -150], [sx, -280], [300, -280], [860, -280]] });
      else AT.list.push({ code, dep: false, ph: "reqLand", t: 0, wait: 0, x: RW1.x, z: -5200, y: 300, h: Math.PI, v: 75, i: AI17(code), wp: 0 }); };
    const rwBusy = (me) => AT.list.some(a => a !== me && (a.ph === "roll" || a.ph === "final" && a.z > -1500 || a.ph === "rollout"));
    const atStep = (dt) => {
      AT.t += dt; if (V.mode === "staff" && V.sub === "atc") { AT.next -= dt; if (AT.next <= 0 && AT.list.length < 4) { atNew(); AT.next = 14 + Math.random() * 10; tone(880, 0, 0.1, "sine", 0.08); } }
      for (let i = AT.list.length - 1; i >= 0; i--) { const a = AT.list[i]; a.t += dt; const f = fwd(a.h);
        if (a.ph === "reqPush" || a.ph === "reqTO" || a.ph === "reqLand") { a.wait += dt; if (a.wait > 32 && !a.warned) { a.warned = 1; addPts(-50, "😠 " + a.code.split(" ")[0] + " is tired of waiting!"); } }
        if (a.ph === "reqLand" || a.ph === "final" || a.ph === "around") { a.z += a.v * dt; const gs = Math.max(0, (RW1.zN + 80 - a.z) * 0.052); a.y = a.ph === "around" ? a.y + 12 * dt : a.ph === "reqLand" ? Math.max(gs, Math.min(a.y, 300)) : gs;
          if (a.ph === "reqLand" && a.z > -1300) { a.ph = "around"; addPts(-100, "🔄 " + a.code.split(" ")[0] + " going around — no landing clearance"); }
          if (a.ph === "final" && a.z > RW1.zN + 80) { a.ph = "rollout"; a.y = 0; }
          if (a.ph === "around" && a.y > 500) { AT.list.splice(i, 1); continue; } }
        else if (a.ph === "rollout") { a.v = Math.max(9, a.v - 3.2 * dt); a.z += a.v * dt; if (a.v <= 9.2) { a.ph = "exit"; } }
        else if (a.ph === "exit") { a.h = Math.PI / 2; a.x -= 12 * dt; a.z += 2 * dt; if (a.x < RW1.x - 110) { addPts(150, "✅ " + a.code.split(" ")[0] + " landed and vacated the runway"); AT.list.splice(i, 1); continue; } }
        else if (a.ph === "push") { a.z -= 2.4 * dt; a.h += 0.08 * dt; if (a.t > 9) { a.ph = "taxi"; a.t = 0; a.h = Math.PI; } }
        else if (a.ph === "taxi") { const t = a.path[a.wp]; if (!t) { a.ph = "reqTO"; a.wait = 0; a.warned = 0; tone(880, 0, 0.1, "sine", 0.08); continue; } const dx = t[0] - a.x, dz = t[1] - a.z, d = Math.hypot(dx, dz); if (d < 3) { a.wp++; continue; } const th = Math.atan2(-dx, -dz); let da = th - a.h; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; a.h += da * Math.min(1, dt * 2); a.x += dx / d * 14 * dt; a.z += dz / d * 14 * dt; }
        else if (a.ph === "lineup") { const dx = RW1.x - a.x, dz = -262 - a.z, d = Math.hypot(dx, dz); if (d < 2) { a.ph = "roll"; a.h = Math.PI; a.v = 0; } else { a.h = Math.atan2(-dx, -dz); a.x += dx / d * 10 * dt; a.z += dz / d * 10 * dt; } }
        else if (a.ph === "roll") { a.v += 2.6 * dt; a.z += a.v * dt; if (a.v > 70) a.y += (a.v - 70) * 0.6 * dt + a.y * 0.12 * dt + 0.5 * dt; if (a.y > 600) { addPts(200, "🛫 " + a.code.split(" ")[0] + " airborne — nice work, controller!"); AT.list.splice(i, 1); continue; } }
        void f; }
    };
    const atClear = (a) => {
      if (a.ph === "reqPush") { a.ph = "push"; a.t = 0; addPts(100, "✅ " + a.code.split(" ")[0] + " pushback approved"); }
      else if (a.ph === "reqTO") { if (rwBusy(a)) { addPts(-150, "⚠️ RUNWAY CONFLICT! Someone is landing — wait next time"); buzz(); return; } a.ph = "lineup"; addPts(100, "✅ " + a.code.split(" ")[0] + " cleared for takeoff runway 19"); }
      else if (a.ph === "reqLand") { if (AT.list.some(b => b !== a && (b.ph === "roll" || b.ph === "lineup"))) { addPts(-150, "⚠️ RUNWAY CONFLICT! A plane is taking off"); buzz(); return; } a.ph = "final"; addPts(100, "✅ " + a.code.split(" ")[0] + " cleared to land runway 19"); }
      ding(); renderATC(true);
    };
    let atcHtml = "";
    const renderATC = (force) => { if (!(V.mode === "staff" && V.sub === "atc")) return; const reqs = AT.list.filter(a => a.ph === "reqPush" || a.ph === "reqTO" || a.ph === "reqLand");
      const key = reqs.map(a => a.code + a.ph).join("|") + "|" + AT.list.length + "|" + V.pts; if (!force && key === atcHtml) return; atcHtml = key;
      const head = mk("div", "v16ghead"); head.innerHTML = "<span>🗼 KEF Tower · " + AT.list.length + " planes</span><span>⭐ " + V.pts + "</span>"; const kids = [head];
      if (!reqs.length) kids.push(mk("div", "v16req", "📻 Quiet frequency… watch your planes. New calls coming."));
      for (const a of reqs.slice(0, 3)) { const r = mk("div", "v16req"); const t = mk("div"); t.innerHTML = "<b>" + a.code + "</b><br>" + (a.ph === "reqPush" ? "At the gate · requests pushback" : a.ph === "reqTO" ? "Holding short rwy 19 · ready for takeoff" : "On final rwy 19 · requests landing"); const b = mk("button", "ok", a.ph === "reqPush" ? "Approve" : a.ph === "reqTO" ? "Cleared ✈️" : "Land 🛬"); b.addEventListener("click", (e) => { e.stopPropagation(); audio(); atClear(a); }); r.appendChild(mk("span", "", a.ph === "reqLand" ? "🛬" : a.ph === "reqTO" ? "🛫" : "🚜")); r.appendChild(t); r.appendChild(b); kids.push(r); }
      game.replaceChildren(...kids); };
    // ---------- 🧑‍✈️ STAFF ----------
    const R = (a) => a[Math.floor(Math.random() * a.length)];
    const NAMES = ["Anna Jónsdóttir", "Ben Carter", "Sofia Rossi", "Lukas Müller", "Emma Smith", "Kenji Sato", "Freya Olsen", "Mateo García", "Chloé Martin", "Omar Haddad", "Mia Kowalska", "Jón Gunnarsson", "Dominik Novak"];
    const FACES = ["🧑", "👩", "👨", "👵", "👴", "🧔", "👱‍♀️", "👩‍🦰", "🧑‍🦱", "👲", "🧕", "👨‍🦳"];
    const DESTS = ["London", "Paris", "New York", "Copenhagen", "Oslo", "Boston", "Berlin", "Tenerife", "Toronto", "Stockholm"];
    let st = { n: 0, score: 0, cur: null, t0: 0, lim: 0 };
    const startStaff = (k) => { st = { n: 0, score: 0, cur: null, t0: 0, lim: 0 }; game.style.display = "block";
      if (k === "checkin") { S.x = -96.5; S.y = L2; S.z = 36.5; S.yaw = 0.62; S.pitch = -0.05; S.fly = false; }
      if (k === "xray") { S.x = -28; S.y = L2; S.z = 37; S.yaw = 1.1; S.pitch = -0.08; S.fly = false; }
      if (k === "pass") { S.x = -24; S.y = L2; S.z = -183.4; S.yaw = Math.PI; S.pitch = -0.04; S.fly = false; }
      if (k === "atc") { AT.list.length = 0; AT.next = 1.5; atNew(); setTimeout(() => { if (V.sub === "atc") atNew(); }, 6000); radar.style.display = "block"; V.cam = 0; tapBtn("👀 Apron / Runway", () => { V.cam = (V.cam + 1) % 3; }); topB.style.display = "flex"; atcHtml = ""; renderATC(true); toast("🗼 You're in the KEF control tower! Clear planes for pushback, takeoff and landing"); return; }
      topB.style.display = "flex"; nextRound(); };
    const finishShift = () => { const k = V.sub; game.replaceChildren(); const h3 = mk("h3", "", "🏁 Shift complete!"); const p = mk("p", "", "You scored " + st.score + " points as " + { checkin: "Check-in Agent", xray: "Security Officer", pass: "Passport Officer" }[k] + "."); const row = mk("div", "row"); const a = mk("button", "ok", "▶ Another shift"); a.addEventListener("click", (e) => { e.stopPropagation(); startStaff(k); }); const b = mk("button", "no", "🚶 Exit"); b.addEventListener("click", (e) => { e.stopPropagation(); leave(); }); row.appendChild(a); row.appendChild(b); game.appendChild(h3); game.appendChild(p); game.appendChild(row); chime(); };
    const judge = (good, msgOk, msgBad) => { clearTimeout(V.gTimer); st.onTimeout = null; if (good) { st.score += 100; addPts(100, msgOk); ding(); } else { st.score -= 50; addPts(-50, msgBad); buzz(); } st.n++; V.gTimer = setTimeout(() => { if (V.mode === "staff") nextRound(); }, 900); game.querySelectorAll(".row button").forEach(b => { b.disabled = true; b.style.opacity = "0.5"; }); };
    const nextRound = () => { const k = V.sub; if (st.n >= 8) { finishShift(); return; } game.replaceChildren(); const head = mk("div", "v16ghead"); head.innerHTML = "<span>" + { checkin: "🧳 Check-in desk", xray: "🛃 X-ray scanner", pass: "🛂 Passport control" }[k] + " · " + (st.n + 1) + "/8</span><span>⭐ " + st.score + "</span>"; game.appendChild(head);
      const row = mk("div", "row"); const btn = (cls, t, fn) => { const b = mk("button", cls, t); b.addEventListener("click", (e) => { e.stopPropagation(); audio(); fn(); }); row.appendChild(b); };
      if (k === "checkin") { const name = R(NAMES); const bad = Math.random(); const kg = bad < 0.3 ? 24 + Math.floor(Math.random() * 9) : 8 + Math.floor(Math.random() * 15); const wrong = bad > 0.8; const tk = wrong ? R(NAMES.filter(n => n !== name)) : name; const dest = R(DESTS); const fl = "FI" + (200 + Math.floor(Math.random() * 700));
        const c = mk("div", "v16card"); c.innerHTML = "<div class='ph'>" + R(FACES) + "</div><div><b>🎫 " + fl + " → " + dest + "</b><br>Ticket name: <b>" + tk + "</b><br>Passport: <b>" + name + "</b><br>🧳 Bag on scale: <b style='color:" + (kg > 23 ? "#c8102e" : "#1c7a3a") + "'>" + kg + " kg</b> <small>(max 23 kg)</small></div>"; game.appendChild(c);
        btn("ok", "✅ Check in", () => judge(!wrong && kg <= 23, "🏷️ Bag tagged to " + dest + "!", wrong ? "❌ Names didn't match!" : "❌ That bag was too heavy!")); btn("mid", "💳 Heavy fee", () => judge(!wrong && kg > 23, "💳 Overweight fee paid, bag tagged", "❌ Wrong choice")); btn("no", "⛔ Names differ", () => judge(wrong, "👮 Good catch — wrong ticket!", "❌ The names matched")); }
      else if (k === "xray") { const ok = ["👕", "👟", "📚", "🎧", "🧸", "📷", "🕶️", "🧦", "🪥", "💻", "🍫", "🧢", "👗", "🎮"]; const bad = ["🔪", "✂️", "🔫", "🧨", "🪓", "🔨"]; const isBad = Math.random() < 0.42; const items = []; const n = 4 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) items.push(R(ok)); if (isBad) items[Math.floor(Math.random() * n)] = R(bad);
        const xr = mk("div", "v16xray"); const bag = mk("div", "v16bag"); bag.style.left = "-230px"; items.forEach((it, i) => { const s = mk("span", "", it); s.style.left = (12 + (i % 3) * 58 + Math.random() * 14) + "px"; s.style.top = (8 + Math.floor(i / 3) * 48 + Math.random() * 10) + "px"; s.style.transform = "rotate(" + Math.round(Math.random() * 80 - 40) + "deg)"; bag.appendChild(s); }); xr.appendChild(bag); game.appendChild(xr); setTimeout(() => { bag.style.left = "calc(50% - 100px)"; }, 30);
        const tb = mk("div", "v16timer"); tb.style.width = "100%"; game.appendChild(tb); st.t0 = performance.now(); st.lim = 7000; st.tb = tb; st.onTimeout = () => judge(false, "", "⏰ Too slow — the belt jammed!");
        tone(120, 0, 0.8, "sawtooth", 0.03); btn("ok", "✅ Clear bag", () => judge(!isBad, "🟢 Bag cleared", "🔴 You missed a forbidden item!")); btn("no", "🔍 Search bag", () => judge(isBad, "🚫 Forbidden item found! Confiscated", "😅 Nothing bad in there — passenger missed the flight")); }
      else if (k === "pass") { const name = R(NAMES); const face = R(FACES); const r = Math.random(); const expired = r < 0.25, mism = r >= 0.25 && r < 0.45; const yr = expired ? 2019 + Math.floor(Math.random() * 7) : 2027 + Math.floor(Math.random() * 8); const pf = mism ? R(FACES.filter(f => f !== face)) : face; const flag = R(["🇮🇸", "🇬🇧", "🇺🇸", "🇩🇪", "🇵🇱", "🇫🇷", "🇯🇵", "🇪🇸", "🇳🇴", "🇨🇦"]);
        const c = mk("div", "v16card"); c.innerHTML = "<div style='text-align:center'><div class='ph'>" + face + "</div><small>traveller</small></div><div style='flex:1;background:#14306b;color:#fff;border-radius:10px;padding:8px'><b>" + flag + " PASSPORT</b><div style='display:flex;gap:8px;align-items:center;margin-top:4px'><span style='font-size:34px;background:#e8e2d4;border-radius:6px;padding:0 3px'>" + pf + "</span><div style='font-size:12px'>" + name + "<br>Expires: <b>12 / " + yr + "</b><br><small>Today: 17 Dec 2026</small></div></div></div>"; game.appendChild(c);
        btn("ok", "🛂 STAMP", () => { stampSfx(); judge(!expired && !mism, "✅ Stamped! Have a good trip", expired ? "❌ That passport was expired!" : "❌ The photo didn't match!"); }); btn("no", "⛔ DENY", () => judge(expired || mism, expired ? "👮 Expired passport stopped!" : "👮 Photo mismatch caught!", "😢 That passport was fine")); }
      game.appendChild(row); };
    // ---------- 🚨 EVENTS ----------
    let snowSave = null;
    const BLIZ = PRESETS.findIndex(p => p.name === "Blizzard");
    const trigger = (k) => { initSnd();
      if (k === "evac") { if (!S.alarm) setAlarm(true); V.ev.evac = true; red.style.display = "block"; showBanner("🚨 FIRE EVACUATION · Shutters down · Everyone to the exits!", null, null, 6); }
      else if (k === "snow") { if (!V.ev.snow) { V.ev.snow = true; snowSave = { preset: S.preset, msg: S.boardMsg, est: flights.map(f => f.est) }; S.preset = BLIZ >= 0 ? BLIZ : 3; bWx.textContent = PRESETS[S.preset].icon; for (const f of flights) if (f.time > S.clock - 10) f.est = f.time + 20 + Math.floor(Math.random() * 6) * 10; S.boardMsg = "❄️ SNOWSTORM · De-icing · Delays expected"; refresh(false); chime(); showBanner("🌨️ Blizzard! Visibility is low — flights delayed for de-icing", null, null, 5); } }
      else if (k === "gate") { const up = sorted().filter(f => fTime(f) > S.clock + 15); const f = S.mode === "mission" ? myFlight() : (up.length ? R(up.slice(0, 8)) : flights[0]); const old = f.gate; const opts = gateIds.filter(g => g !== old); f.gate = R(opts); refresh(false); save(); chime(); setTimeout(() => chime(), 900); showBanner("📢 GATE CHANGE: " + f.code + " to " + f.dest + " now departs from gate " + f.gate + " (was " + old + ")", null, null, 7); S.score += 25; }
      else if (k === "fire") { FIRE.on = true; FIRE.hp = 100; bell(); showBanner("🔥 ENGINE FIRE on the PLAY plane at the east remote stand!", V.mode === "drive" && V.sub === "fire" ? "" : "🚒 Drive the Fire Truck", () => enter("drive", "fire"), 9); }
    };
    const clearAll = () => { if (S.alarm) setAlarm(false); V.ev.evac = false; red.style.display = "none"; if (V.ev.snow && snowSave) { S.preset = snowSave.preset; S.boardMsg = snowSave.msg; flights.forEach((f, i) => { if (i < snowSave.est.length) f.est = snowSave.est[i]; }); bWx.textContent = PRESETS[S.preset].icon; refresh(false); } V.ev.snow = false; FIRE.on = false; banner.style.display = "none"; toast("✅ All events cleared"); };
    // ---------- 🎮 sheet ----------
    const openSheet = () => { initSnd(); sheet.replaceChildren(); const add = (e) => { sheet.appendChild(e); return e; };
      const hd = mk("div", "v16ghead"); hd.innerHTML = "<h3>🎮 Play</h3><span>⭐ " + S.score + "</span>"; add(hd); add(mk("p", "", "Jump straight into the action. Tap 🚶 Exit any time to walk again."));
      const grid = (items) => { const g = mk("div", "v16grid"); for (const [t, s, fn, cls] of items) { const b = mk("button", "v16b " + (cls || "")); b.innerHTML = t + (s ? "<small>" + s + "</small>" : ""); b.addEventListener("click", (e) => { e.stopPropagation(); audio(); fn(); }); g.appendChild(b); } add(g); };
      grid([["✈️ Fly a Plane", "Pushback · taxi · takeoff · land", () => enter("plane"), "big"]]);
      add(mk("div", "v16sec", "🧑‍✈️ Work as staff")); grid([["🧳 Check-in Agent", "bags & tickets", () => enter("staff", "checkin")], ["🛃 X-Ray Security", "spot forbidden items", () => enter("staff", "xray")], ["🛂 Passport Officer", "stamp or deny", () => enter("staff", "pass")], ["🗼 ATC Tower", "clear planes", () => enter("staff", "atc")]]);
      add(mk("div", "v16sec", "🚒 Drive an apron vehicle")); grid([["🟡 Follow-Me Car", "", () => enter("drive", "follow")], ["🚌 Airport Bus", "", () => enter("drive", "bus")], ["🚒 Fire Truck", "siren & water cannon", () => enter("drive", "fire"), "red"], ["🔊 Sounds: " + (V.sound ? "ON" : "OFF"), "chimes · jets · wind", () => { setSound(!V.sound); openSheet(); }, V.sound ? "on" : ""]]);
      add(mk("div", "v16sec", "🚨 Events & emergencies")); grid([["🚨 Fire Evacuation", "alarm · shutters", () => { closeSheet(); trigger("evac"); }, "red"], ["🌨️ Snowstorm", "blizzard · delays", () => { closeSheet(); trigger("snow"); }], ["📢 Gate Change", "sudden PA call", () => { closeSheet(); trigger("gate"); }], ["🔥 Engine Fire", "put it out!", () => { closeSheet(); trigger("fire"); }, "red"], ["🎲 Random events: " + (V.random ? "ON" : "OFF"), "surprises every ~2 min", () => { V.random = !V.random; V.randT = 60; openSheet(); }, V.random ? "on" : ""], ["✅ Clear all events", "", () => { closeSheet(); clearAll(); }]]);
      { const K7 = window.__kef.V17; const g7 = (m, s2) => () => { closeSheet(); K7.enter(m, s2); }; const tp7 = (x, z, yaw) => () => { closeSheet(); leave(true); if (K7.mode) K7.leave(true); try { bFly.classList.remove("on"); } catch (e) { /* */ } S.fly = false; flyBox.style.display = "none"; S.x = x; S.y = L2; S.z = z; S.yaw = yaw; S.pitch = 0; S.vy = 0; toast("🚀 Welcome!"); };
        add(mk("div", "v16sec", "✨ New in v17")); grid([["🚶 Walk inside a Plane", "cabin · seats · cockpit", g7("cabin", "A2"), "big"], ["🛬 Arriving Passenger", "land → passport → bags → Flybus", g7("arr")], ["📡 Live Radar", "tap a blip · follow it", g7("radar")], ["📸 Airline Spotting", "BA · SAS · Delta · Lufthansa", g7("spot")], ["🛋️ Saga Lounge", "Icelandair lounge", tp7(-52.5, -36.5, 0.92)]]);
        add(mk("div", "v16sec", "🦺 Ramp jobs")); grid([["🧳 Baggage Handler", "sort bags · belt loader", g7("bag")], ["🌉 Jet Bridge", "extend & retract", g7("bridge")], ["❄️ De-icing Truck", "spray off the ice", g7("deice")], ["🚜 Pushback Tug", "push onto the taxiway", g7("push")]]);
        add(mk("div", "v16sec", "🌌 Sky shows")); grid([["🌠 Northern Lights", "aurora night", () => { closeSheet(); K7.skyLook("Northern Lights"); }], ["🌋 Volcanic Eruption", "Reykjanes", () => { closeSheet(); K7.skyLook("Volcanic eruption"); }, "red"], ["⚡ Fast Track", "security lane", tp7(-37.6, 37, 0)]]); }
      grid([["🚶 Back to Walking", "", () => { closeSheet(); leave(); }, "big"]]);
      sheet.style.display = "block"; sheet.scrollTop = 0; };
    const closeSheet = () => { sheet.style.display = "none"; };
    root.addEventListener("pointerdown", (e) => { if (sheet.style.display === "block" && !sheet.contains(e.target) && e.target !== bPlay) closeSheet(); }, true);
    // ---------- busier terminal: extra crowds, boarding queues, arrivals walk-in ----------
    { const qr = rnd(1616); const P = (x, y, z, ry, bag) => { const p = mkP(x, y, z, 2); p.ry = ry; if (!bag) p.bag = null; return p; };
      for (const id of ["D15", "D16", "D24", "C13", "A11", "A6", "A2"]) { const g = w.gates.find(q => q.id === id); if (!g) continue; let fx = g.door[0] - g.x, fz = g.door[2] - g.z; const L = Math.hypot(fx, fz) || 1; fx /= L; fz /= L; for (let i = 0; i < 10; i++) { const d = 4.2 + i * 0.62; P(g.x - fx * d + (qr() - 0.5) * 0.25 + (Math.abs(fz) > Math.abs(fx) ? 1.6 : 0), g.y, g.z - fz * d + (Math.abs(fx) > Math.abs(fz) ? 1.6 : 0), Math.atan2(fx, fz) + Math.PI, qr() < 0.6); } }
      for (let i = 0; i < 70; i++) { const n = 14 + Math.floor(qr() * 15); const nd = NODES[n]; mkP(nd[0] + (qr() - 0.5) * 5, nd[1], nd[2] + (qr() - 0.5) * 5, 0, n); }
      for (let i = 0; i < 24; i++) { const n = [14, 15, 16, 56, 57][Math.floor(qr() * 5)]; const nd = NODES[n]; mkP(nd[0] + (qr() - 0.5) * 4, nd[1], nd[2] + (qr() - 0.5) * 4, 0, n); }
      const AP = [[52.8, -49], [53, -44], [53.5, -36], [52.5, -27], [50, -17], [48, -12.6], [48, -7], [54, 2], [60, 9], [66, 14]];
      for (let i = 0; i < 34; i++) { const p = mkP(52.8, 0, -49, 0); p.pth = AP; p.pi = Math.floor(qr() * (AP.length - 1)); const a = AP[p.pi], b = AP[p.pi + 1], f = qr(); p.x = a[0] + (b[0] - a[0]) * f + (qr() - 0.5) * 1.5; p.z = a[1] + (b[1] - a[1]) * f; p.pox = (qr() - 0.5) * 2.4; p.pi++; p.bag = qr() < 0.8 ? p.bag || pick(bags) : null; p.belt = qr() < 0.5; }
    }
    const walkPath = (p, dt) => { if (p.wait > 0) { p.wait -= dt; return; } const t = p.pth[p.pi]; const tx = t[0] + p.pox, tz = t[1]; const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz); if (d < 0.35) { p.pi++; if (p.pi === 4 && p.belt) p.wait = 4 + Math.random() * 6; if (p.pi >= p.pth.length) { p.pi = 1; p.x = p.pth[0][0] + p.pox * 0.6; p.z = p.pth[0][1]; } return; } const sp = (p.evac ? 2.4 : p.speed) * dt; p.x += dx / d * sp; p.z += dz / d * sp; const tr = Math.atan2(-dx, -dz); let da = tr - p.ry; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; p.ry += da * Math.min(1, dt * 8); p.ph += sp * 3.2; };
    // ---------- apron buses (terminal bus gates <-> remote stands) ----------
    const BUSR = [[[-60, -207], [-60, -232], [140, -232], [140, -214], [136, -214]], [[55, -57], [55, -120], [184, -120], [184, -144]], [[-30, -207], [-30, -250], [-166, -250], [-166, -266]], [[70, -57], [70, -100], [234, -100], [234, -144]], [[-100, -207], [-100, -120], [-236, -120], [-236, -116]]];
    const pathAt = (pts, s) => { let L = 0; const seg = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); seg.push([a, b, l]); L += l; } const per = 2 * L + 120; let u = ((s % per) + per) % per; let rev = false; if (u < 60) u = 0; else if (u < L + 60) u -= 60; else if (u < L + 120) u = L; else { u = 2 * L + 120 - u; rev = true; } for (const [a, b, l] of seg) { if (u <= l) { const f = u / l; const dx = (b[0] - a[0]) * (rev ? -1 : 1), dz = (b[1] - a[1]) * (rev ? -1 : 1); return [a[0] + (b[0] - a[0]) * f, b[1] - (b[1] - a[1]) * (1 - f), Math.atan2(-dx, -dz)]; } u -= l; } const e = seg[seg.length - 1]; return [e[1][0], e[1][1], Math.atan2(-(e[1][0] - e[0][0]) * (rev ? -1 : 1), -(e[1][1] - e[0][1]) * (rev ? -1 : 1))]; };
    // ---------- per-frame ----------
    V.ctl = () => !!V.mode;
    V.walk = walkPath;
    V.update = (dt) => {
      if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) banner.style.display = "none"; }
      if (V.ev.evac && !S.alarm) { V.ev.evac = false; red.style.display = "none"; }
      atStep(dt);
      if (V.mode === "plane") planeStep(dt); else if (V.mode === "drive") driveStep(dt);
      else if (V.mode === "staff" && V.sub === "atc") { const views = [[322, 46, -10, 60, 0, -170], [338, 46, -10, 900, 0, 450], [338, 47, -16, 900, 0, -800]]; const v = views[V.cam]; look(v[0], v[1], v[2], v[3], v[4], v[5]); renderATC(false);
        const dots = [mk("i", "rw")]; dots[0].style.cssText = "left:" + (66 + (RW1.x - 330) / 40) + "px;top:" + (66 + (-327 + 10) / 40) + "px;height:" + (3054 / 40) + "px"; for (const a of AT.list) { const d = mk("i"); const px = 66 + (a.x - 330) / 40, pz = 66 + (a.z + 10) / 40; if (px < 0 || px > 132 || pz < 0 || pz > 132) continue; d.style.left = px + "px"; d.style.top = pz + "px"; if (a.ph.indexOf("req") === 0) d.style.background = "#ffd23a"; dots.push(d); } if ((S.t * 4 | 0) % 2 === 0) radar.replaceChildren(...dots); }
      else if (V.mode === "staff" && st.tb && st.lim && st.onTimeout && game.contains(st.tb)) { const r = 1 - (performance.now() - st.t0) / st.lim; st.tb.style.width = Math.max(0, r * 100) + "%"; if (r <= 0) { const fn = st.onTimeout; st.onTimeout = null; fn(); } }
      if (V.random && S.phase === "play") { V.randT -= dt; if (V.randT <= 0) { V.randT = 80 + Math.random() * 60; const k = R(["gate", "gate", "fire", "snow", "evac"]); if (k === "snow" && V.ev.snow) clearAll(); else if (k === "evac") { trigger("evac"); setTimeout(() => { if (V.ev.evac) { setAlarm(false); V.ev.evac = false; red.style.display = "none"; } }, 20000); } else trigger(k); } }
      // fire / water
      if (FIRE.on && FIRE.hp <= 0) { FIRE.on = false; addPts(500, "🔥➡️💨 FIRE OUT! You saved the plane, firefighter!"); ding(); showBanner("✅ Engine fire extinguished — great job!", null, null, 4); }
      for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.t += dt; d.vy -= 9.8 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.y < 0 || d.t > 2.2) { drops.splice(i, 1); continue; } if (FIRE.on && Math.abs(d.x - FIRE.x) < 5 && Math.abs(d.z - FIRE.z) < 5 && d.y < 7) { FIRE.hp -= dt * 1.1 * 10; drops.splice(i, 1); } }
      // sounds
      if (SND.ready) { const indoor = !S.fly && S.y < 12 && !V.mode || (V.mode === "staff" && V.sub !== "atc"); sg("mur", indoor ? 0.05 + Math.min(0.03, people.length / 30000) : 0.004); sg("wind", PRESETS[S.preset].snow > 0 ? (indoor ? 0.025 : 0.11) : 0); if (V.mode !== "plane" && V.mode !== "drive") sg("jet", indoor ? 0.004 : 0.018);
        if (V.siren || (FIRE.on && V.mode === "drive" && V.sub === "fire" && V.siren)) { sg("sir", 0.05); try { SND.sir.o.frequency.setValueAtTime(700 + 400 * (0.5 + 0.5 * Math.sin(S.t * 5)), ac.currentTime); } catch (e) { /* */ } } else sg("sir", 0); }
      V.wind = PRESETS[S.preset].name === "Blizzard" ? 1 : 0;
    };
    V.dyn = (dyn) => { if (V.mode === "plane") dyn.push({ i: 0, m: mC(mT(PL.x, PL.y, PL.z), mRY(PL.h), mRX(PL.pitch), mRZ(-PL.roll)) }); for (const a of AT.list) { if (a.ph === "gate") continue; dyn.push({ i: a.i, m: mC(mT(a.x, a.y, a.z), mRY(a.h), mRX(a.y > 0 && (a.ph === "roll") ? -0.12 : 0)) }); } };
    V.draw = (draw) => {
      const near = (x, z, R2) => S.fly || Math.hypot(x - S.x, z - S.z) < R2;
      for (let i = 0; i < BUSR.length; i++) { const p = pathAt(BUSR[i], S.t * 6.5 + i * 57); if (near(p[0], p[1], 260)) draw(M.bus, mC(mT(p[0], 0, p[1]), mRY(p[2]))); }
      if (V.mode === "drive") { const m = mC(mT(DV.x, 0, DV.z), mRY(DV.h)); draw(M[DV.kind], m); if ((V.siren || DV.kind === "follow") && Math.sin(S.t * 14) > 0) draw(M.core, mC(m, mT(DV.kind === "fire" ? 0.6 : 0, DV.kind === "fire" ? 3.3 : 2.6, DV.kind === "fire" ? -3.3 : 0.3), mS(0.4, 0.25, 0.45))); }
      else if (near(255, -95, 300)) draw(M.fire, mC(mT(255, 0, -95), mRY(Math.PI / 2)));
      for (const d of drops) draw(M.drop, mC(mT(d.x, d.y, d.z), mS(0.55, 0.55, 0.55)));
      if (FIRE.on && near(FIRE.x, FIRE.z, 900)) { const s = 0.35 + 0.65 * Math.max(0, FIRE.hp) / 100; for (let i = 0; i < 16; i++) { const ph = (S.t * 1.6 + i * 0.37) % 1; const jx = Math.sin(i * 7.1 + S.t * 3) * 1.1 * s, jz = Math.cos(i * 3.7 + S.t * 2.6) * 1.1 * s; const sz = (1 - ph) * 1.7 * s + 0.2; draw(i % 3 ? M.flame : M.core, mC(mT(FIRE.x + jx, FIRE.y + ph * 4.5 * s, FIRE.z + jz), mRY(i + S.t), mS(sz, sz * 1.3, sz))); }
        for (let i = 0; i < 12; i++) { const ph = (S.t * 0.35 + i / 12) % 1; const sz = 1 + ph * 5 * s; draw(M.smoke, mC(mT(FIRE.x + Math.sin(i * 2.3) * 2 + ph * 9, FIRE.y + 4 + ph * 28 * s, FIRE.z + Math.cos(i * 1.7) * 2 + ph * 4), mRY(i), mS(sz, sz * 0.8, sz))); } }
      else if (!FIRE.on && FIRE.hp <= 0 && near(FIRE.x, FIRE.z, 300)) { for (let i = 0; i < 6; i++) draw(M.foam, mC(mT(FIRE.x + Math.sin(i * 2.1) * 2.2, 0.15, FIRE.z + Math.cos(i * 1.3) * 2.2), mS(2.2, 0.3, 1.6))); }
    };
    V.trigger = trigger; V.enter = enter; V.leave = leave; V.openSheet = openSheet; V.clearAll = clearAll; V.PL = PL; V.DV = DV; V.FIRE = FIRE; V.AT = AT; V.atClear = atClear; V.st = () => st; V.setSound = setSound;
    return V;
  })();
  (window).__kef.V16 = V16;

  // ===================== v17: walk inside planes, de-icing & pushback, aurora & volcano skies, more airlines, live radar, working jet bridges, Saga lounge, baggage handler, arriving passenger =====================
  const V17 = (() => {
    const V = { mode: "", sub: "", saved: null, keys: {}, pts: 0, VP: null, seat: null };
    const mkM = (f) => { const m = new MB(); f(m); return mkMesh(gl, m); };
    const dk = hex("#1c1d20");
    const M = {
      c8: mkM(m => m.cb(0, 0, 0, 1, 1, 1, [1, 1, 1], 8)), c1: mkM(m => m.cb(0, 0, 0, 1, 1, 1, [1, 1, 1], 1)), c0: mkM(m => m.cb(0, 0, 0, 1, 1, 1, [1, 1, 1], 0)),
      jb: mkM(m => { const fr = hex("#5d6266"), gr = hex("#7fa39a"), rf = hex("#c9cbcc"); m.box(-1.75, -0.08, -3.0, 1.75, 0.04, 0, hex("#555a5f"), 1); for (const s of [-1, 1]) { m.box(s * 1.75 - 0.08, 0, -3.0, s * 1.75 + 0.08, 2.6, 0, fr, 1); m.box(s * 1.75 - 0.09, 0.9, -2.7, s * 1.75 + 0.09, 2.3, -0.3, gr, 7); }
        m.box(-1.85, 2.6, -3.0, 1.85, 2.85, 0, rf, 1); for (let i = 0; i < 5; i++) { const z = -3.0 + i * 0.1, g = i % 2 ? 0.12 : 0.05; m.box(-1.85 - g, -0.15 - g, z - 0.05, 1.85 + g, 2.9 + g, z, hex("#24262a"), 0); }
        m.box(-1.6, -0.12, -3.12, 1.6, 0.02, -3.0, hex("#f5c518"), 1); m.box(-0.35, -2.6, -1.6, 0.35, -0.08, -1.0, fr, 19); m.box(-1.0, -3.4, -1.7, 1.0, -2.6, -0.9, hex("#333"), 0); }),
      deice: mkM(m => { const or = hex("#f26a1b"), wt = hex("#f2f2f2"); m.cb(0, 0.7, 0, 2.5, 0.4, 8.6, dk, 0); m.cb(0, 1.85, -3.1, 2.5, 2.0, 2.3, wt, 1); m.cb(0, 2.25, -4.27, 2.2, 0.85, 0.06, hex("#1c2b36"), 1); m.cb(0, 1.9, 1.0, 2.5, 1.9, 5.2, or, 1); m.cb(0, 2.0, 1.0, 2.54, 0.25, 5.2, wt, 1); m.cb(0, 3.0, 1.6, 1.2, 0.3, 1.2, hex("#9aa0a6"), 19); m.cb(0, 3.1, -3.1, 1.6, 0.16, 0.4, hex("#ff9a00"), 8); for (const x of [-1.2, 1.2]) for (const z of [-3.0, 0.4, 2.8]) m.cb(x, 0.55, z, 0.45, 1.1, 1.1, dk, 0); }),
      basket: mkM(m => { m.cb(0, 0, 0, 1.4, 1.0, 1.4, hex("#f2f2f2"), 1); m.cb(0, 0.7, 0, 1.3, 0.5, 1.3, hex("#2a3a4a"), 7); m.cb(0, 0.98, 0, 1.45, 0.08, 1.45, hex("#f26a1b"), 1); m.cb(0, -0.1, -0.85, 0.25, 0.25, 0.4, hex("#9aa0a6"), 19); }),
      tug: mkM(m => { const y = hex("#f5c518"); m.cb(0, 0.75, 0, 2.8, 0.9, 5.2, y, 1); m.cb(0, 1.5, 1.3, 1.6, 0.8, 1.5, hex("#1c2b36"), 1); m.cb(0, 1.95, 1.3, 1.7, 0.1, 1.6, y, 1); m.cb(0, 2.05, 1.3, 0.5, 0.12, 0.3, hex("#ff9a00"), 8); m.cb(0, 0.5, -2.75, 1.2, 0.3, 0.4, dk, 0); for (const x of [-1.25, 1.25]) for (const z of [-1.6, 1.6]) m.cb(x, 0.5, z, 0.5, 1.0, 1.0, dk, 0); }),
      bus: R15M.bus, bag: R15M.bag,
      flybus: null, arrow: mkM(m => { m.tri([0, 0, 0], [-0.9, 1.1, 0], [0.9, 1.1, 0], [1, 1, 1], 8); m.tri([0, 0, 0], [0, 1.1, -0.9], [0, 1.1, 0.9], [1, 1, 1], 8); m.cb(0, 1.7, 0, 0.5, 1.2, 0.5, [1, 1, 1], 8); }),
      vol: mkM(m => { const rr = rnd(4242); const N = 28, R0 = 950, H0 = 340; const ring = (r, y, jit) => { const a = []; for (let i = 0; i < N; i++) { const t = i / N * 6.283; const rj = r * (1 + (rr() - 0.5) * jit); a.push([Math.cos(t) * rj, y + (rr() - 0.5) * jit * 30, Math.sin(t) * rj]); } return a; };
        const r0 = ring(R0, 0, 0.35), r1 = ring(R0 * 0.55, H0 * 0.55, 0.3), r2 = ring(R0 * 0.16, H0, 0.15); const rock = hex("#231e1c"), rock2 = hex("#2e2522");
        for (const [a, b, col] of [[r0, r1, rock], [r1, r2, rock2]]) for (let i = 0; i < N; i++) { const j = (i + 1) % N; m.quad(a[i], a[j], b[j], b[i], col, 0); }
        for (let i = 0; i < N; i++) { const j = (i + 1) % N; m.tri(r2[i], r2[j], [0, H0 - 40, 0], hex("#ff5a10"), 8); }
        for (let k = 0; k < 7; k++) { const i = (k * 4 + 1) % N; const p = [r2[i], r1[i], r0[i]]; for (let s = 0; s < 2; s++) { const a = p[s], b = p[s + 1]; const w = 14 - s * 4; m.quad([a[0] - w, a[1] + 3, a[2]], [a[0] + w, a[1] + 3, a[2]], [b[0] + w * 2, b[1] + 3, b[2]], [b[0] - w * 2, b[1] + 3, b[2]], hex(k % 2 ? "#ff7a1a" : "#ffb02a"), 8); } }
        for (let i = 0; i < 18; i++) m.cb(-600 + i * 70, 6, R0 * 0.9 + Math.sin(i) * 40, 50, 12, 18, hex(i % 2 ? "#ff6a10" : "#ffc040"), 8); }),
    };
    // ---------- textures (one reused scratch canvas, shrunk to 0x0 after upload) ----------
    const scratch = document.createElement("canvas"); scratch.width = 512; scratch.height = 128;
    { const c = scratch.getContext("2d"); c.fillStyle = "#ffffff"; c.fillRect(0, 0, 512, 128); c.fillStyle = "#0b3d91"; c.fillRect(0, 92, 512, 36); c.fillStyle = "#0b3d91"; font(c, 74, 900); c.textAlign = "center"; c.fillText("FLYBUS", 256, 78); c.fillStyle = "#ffffff"; font(c, 22, 700); c.fillText("Reykjavík Excursions · Keflavík Airport ⇄ BSÍ", 256, 118);
      const tx = mkTex(gl, scratch); const fm = new MB(); const wt = hex("#f4f5f7"), bl = hex("#0b3d91"); fm.cb(0, 1.75, 0, 2.55, 2.7, 12.2, wt, 1); fm.cb(0, 2.25, 0, 2.58, 0.95, 11.4, hex("#26323f"), 1); fm.cb(0, 0.7, 0, 2.58, 0.5, 12.22, bl, 1); fm.cb(0, 2.1, -6.11, 2.2, 1.3, 0.05, hex("#1b2733"), 1); fm.cb(0, 2.1, 6.11, 2.0, 0.9, 0.05, hex("#1b2733"), 1);
      for (const s of [-0.95, 0.95]) { fm.cb(s, 0.95, -6.12, 0.35, 0.18, 0.04, hex("#fff6d8"), 8); fm.cb(s, 1.0, 6.12, 0.3, 0.35, 0.04, hex("#ff2020"), 8); } fm.cb(0, 0.45, 6.15, 2.6, 0.25, 0.2, hex("#2a2c30"), 1); fm.cb(1.29, 1.5, -4.6, 0.04, 2.2, 1.1, hex("#1b2733"), 1);
      for (const x of [-1.2, 1.2]) for (const z of [-4, 4]) fm.cb(x, 0.5, z, 0.4, 1.0, 1.0, dk, 0); const flyB = mkMesh(gl, fm);
      const dm = new MB(); for (const s of [-1, 1]) { const x = s * 1.3; if (s > 0) dm.quad([x, 0.95, 3.6], [x, 0.95, -3.6], [x, 2.75, -3.6], [x, 2.75, 3.6], [1, 1, 1], 14); else dm.quad([x, 0.95, -3.6], [x, 0.95, 3.6], [x, 2.75, 3.6], [x, 2.75, -3.6], [1, 1, 1], 14); } M.flybus = { body: flyB, dec: mkMesh(gl, dm, tx) };
      scratch.width = 0; scratch.height = 0; }
    // ---------- UI ----------
    const css = document.createElement("style"); css.textContent = [
      ".kef.v17on .mission,.kef.v17on .compass,.kef.v17on .mm,.kef.v17on .side,.kef.v17on .act,.kef.v17on .fly{display:none!important}",
      ".kef.v17walk .mission,.kef.v17walk .compass,.kef.v17walk .mm,.kef.v17walk .fly{display:none!important}",
      ".kef.v17arr .v16top{top:calc(max(10px,env(safe-area-inset-top)) + 240px)}",
      ".kef .v17obj{position:absolute;left:8px;right:8px;top:calc(max(10px,env(safe-area-inset-top)) + 54px);z-index:44;padding:8px 11px;display:none;pointer-events:auto;font-size:12.5px;line-height:1.35}",
      ".kef .v17obj .st{display:flex;gap:6px;opacity:.55}.kef .v17obj .st.on{opacity:1;font-weight:800;color:#ffe27a}.kef .v17obj .st.ok{opacity:.8;text-decoration:line-through}.kef .v17obj .hd{display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:13.5px;margin-bottom:3px}",
      ".kef .v17obj .hd button{border:none;border-radius:10px;background:rgba(255,255,255,.16);font-size:12px;font-weight:800;padding:5px 9px;min-height:30px}.kef .v17obj .tip{margin-top:4px;font-weight:750;color:#9fe8ff}",
      ".kef .v17near{position:absolute;left:10px;top:calc(max(10px,env(safe-area-inset-top)) + 112px);z-index:41;display:none;border-radius:14px;border:1px solid rgba(255,255,255,.3);background:linear-gradient(135deg,#f5a623,#d9531e);font-size:14px;font-weight:800;padding:10px 12px;min-height:44px;pointer-events:auto}",
      ".kef .v17rad{position:absolute;left:8px;right:8px;top:max(8px,env(safe-area-inset-top));bottom:max(8px,env(safe-area-inset-bottom));z-index:62;display:none;flex-direction:column;padding:10px;gap:8px;pointer-events:auto;overflow:hidden}",
      ".kef .v17rad .rh{display:flex;justify-content:space-between;align-items:center;gap:6px;font-weight:800;font-size:15px}.kef .v17rad .rh button,.kef .v17rad .rb button{border:none;border-radius:11px;background:rgba(255,255,255,.14);font-weight:800;font-size:12.5px;padding:7px 10px;min-height:36px}",
      ".kef .v17rad canvas{width:100%;max-width:440px;align-self:center;aspect-ratio:1/1;border-radius:18px;background:#021208;touch-action:none}",
      ".kef .v17rad .rc{background:rgba(255,255,255,.08);border-radius:14px;padding:9px 11px;font-size:12.5px;line-height:1.45;min-height:92px;overflow-y:auto;flex:1}.kef .v17rad .rc b{font-size:16px}.kef .v17rad .rc .rg{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;margin-top:5px}.kef .v17rad .rc .rg div{background:rgba(0,0,0,.25);border-radius:8px;padding:4px 6px;font-size:11px}.kef .v17rad .rc .rg div b{display:block;font-size:14px}",
      ".kef .v17rad .rb{display:flex;gap:8px}.kef .v17rad .rb button{flex:1;min-height:44px;font-size:14px}.kef .v17rad .rb button.go{background:linear-gradient(135deg,#2453d6,#7a3be0)}",
      ".kef .v17rad .fl{display:flex;align-items:center;gap:8px;padding:5px 2px;border-bottom:1px solid rgba(255,255,255,.08)}.kef .v17rad .fl i{width:10px;height:10px;border-radius:50%;display:inline-block}",
      ".kef .v17cel{position:absolute;inset:0;z-index:70;display:none;align-items:center;justify-content:center;pointer-events:auto;background:rgba(5,10,30,.45);overflow:hidden}",
      ".kef .v17cel .card{position:relative;z-index:2;max-width:330px;margin:16px;padding:18px;text-align:center}.kef .v17cel h2{margin:4px 0;font-size:24px}.kef .v17cel p{font-size:13.5px;opacity:.9}.kef .v17cel button{width:100%;margin-top:8px;min-height:46px;border:none;border-radius:14px;font-weight:800;font-size:15px;background:linear-gradient(135deg,#2453d6,#e0218a)}",
      ".kef .v17cel i{position:absolute;top:-20px;width:9px;height:14px;border-radius:2px;animation:v17cf linear infinite}@keyframes v17cf{to{transform:translateY(110vh) rotate(720deg)}}",
      ".kef .v17fade{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;z-index:65;transition:opacity .45s}",
      ".kef .v16dash.v17ck{height:36%;background:linear-gradient(#17191d,#0d0e10);clip-path:polygon(0 14%,26% 0,74% 0,100% 14%,100% 100%,0 100%)}",
      ".kef .v17gs{position:absolute;left:18%;right:18%;top:0;height:13%;background:#22252b;border-bottom:2px solid #000;display:flex;justify-content:center;gap:8px;align-items:center}.kef .v17gs span{background:#000;color:#ffb000;font:800 11px/1 ui-monospace,monospace;padding:3px 5px;border-radius:3px;text-shadow:0 0 6px #ffb000}",
      ".kef .v17sc{position:absolute;top:17%;height:50%;width:22.5%;background:#030405;border:2px solid #2c2f35;border-radius:6px;overflow:hidden;box-shadow:0 0 14px rgba(80,160,255,.35)}",
      ".kef .v17hz{position:absolute;left:-60%;top:-100%;width:220%;height:300%;background:linear-gradient(#2c7fe0 50%,#8a5428 50%)}.kef .v17hz:after{content:'';position:absolute;left:0;right:0;top:50%;height:1px;background:#fff}",
      ".kef .v17ac{position:absolute;left:30%;right:30%;top:48%;height:4px;background:#ffd23a;box-shadow:0 0 4px #000}.kef .v17ac:after{content:'';position:absolute;left:44%;width:12%;top:-3px;height:10px;background:#ffd23a}",
      ".kef .v17tp{position:absolute;top:36%;width:28%;height:28%;background:#000;border:1px solid #fff;color:#fff;font:800 11px/1 ui-monospace,monospace;display:flex;align-items:center;justify-content:center}",
      ".kef .v17rose{position:absolute;left:50%;top:72%;width:150%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;border:2px solid #fff;background:repeating-conic-gradient(from -2deg,#fff 0 4deg,transparent 4deg 30deg)}.kef .v17rose:after{content:'';position:absolute;inset:6%;border-radius:50%;background:#030405}",
      ".kef .v17nd{position:absolute;left:0;right:0;color:#2ee0e0;font:800 10px/1.2 ui-monospace,monospace;text-align:center}.kef .v17mag{position:absolute;left:49%;width:2%;top:15%;height:55%;background:#e040fb}",
      ".kef .v17e{color:#fff;font:800 10px/1.25 ui-monospace,monospace;padding:4px;text-align:center}.kef .v17e .g{width:40px;height:40px;border-radius:50%;margin:2px auto;background:conic-gradient(from 225deg,#2ee07a var(--p),#333 0 270deg,transparent 0)}.kef .v17e .row{display:flex;justify-content:space-around}",
    ].join("\n"); root.appendChild(css);
    const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
    const stop = (e) => e.stopPropagation(); const shield = (e) => { for (const t of ["pointerdown", "pointermove", "pointerup", "touchstart", "mousedown", "click", "wheel"]) e.addEventListener(t, stop); };
    const hud = mk("div", "v16hud glass"); const inst = mk("div", "v16inst"); const hint = mk("div", "v16hint"); hud.appendChild(inst); hud.appendChild(hint); root.appendChild(hud);
    const pad = mk("div", "v16pad"); root.appendChild(pad); const topB = mk("div", "v16top"); root.appendChild(topB); shield(topB);
    const game = mk("div", "v16game glass"); shield(game); root.appendChild(game);
    const obj = mk("div", "v17obj glass"); shield(obj); root.appendChild(obj);
    const nearB = mk("button", "v17near", "🌉 Retract jet bridge"); shield(nearB); root.appendChild(nearB);
    const rad = mk("div", "v17rad glass"); shield(rad); root.appendChild(rad);
    const cel = mk("div", "v17cel"); shield(cel); root.appendChild(cel);
    const fade = mk("div", "v17fade"); root.appendChild(fade);
    const fadeTo = (fn) => { fade.style.opacity = "1"; setTimeout(() => { try { fn(); } catch (e) { (window).__kefErr = String(e); } setTimeout(() => { fade.style.opacity = "0"; }, 120); }, 480); };
    const holdBtn = (label, sub, cssT, key) => { const b = mk("button", ""); b.innerHTML = label + (sub ? "<small>" + sub + "</small>" : ""); b.style.cssText = cssT; const on = (e) => { e.stopPropagation(); e.preventDefault(); audio(); V.keys[key] = 1; b.classList.add("hold"); }; const off = (e) => { e.stopPropagation(); V.keys[key] = 0; b.classList.remove("hold"); }; b.addEventListener("pointerdown", on); for (const t of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(t, off); b.addEventListener("click", stop); b.addEventListener("touchstart", stop); pad.appendChild(b); return b; };
    const tapBtn = (label, fn, cls) => { const b = mk("button", cls || "", label); b.addEventListener("click", (e) => { e.stopPropagation(); audio(); fn(b); }); topB.appendChild(b); return b; };
    const kd = (k) => V.keys[k] || keys[k];
    const fwd = (h) => [-Math.sin(h), -Math.cos(h)];
    const look = (fx, fy, fz, tx, ty, tz) => { S.x = fx; S.y = fy; S.z = fz; S.yaw = Math.atan2(-(tx - fx), -(tz - fz)); S.pitch = Math.atan2(ty - fy, Math.hypot(tx - fx, tz - fz)); };
    const addPts = (n, msg) => { V.pts += n; S.score += n; if (msg) toast(msg + (n ? "  " + (n > 0 ? "+" : "") + n + " ⭐" : ""), 2.4); };
    const ding = () => { tone(988, 0, 0.12, "sine", 0.12); tone(1319, 0.1, 0.18, "sine", 0.1); }; const buzz = () => tone(150, 0, 0.35, "square", 0.12, 110);
    const cellH = (l, v) => "<div>" + v + "<small>" + l + "</small></div>";
    const wrapA = (a) => { while (a > Math.PI) a -= 6.283; while (a < -Math.PI) a += 6.283; return a; };
    const dirTxt = (tx, tz, x, z, h) => { const a = wrapA(Math.atan2(-(tx - x), -(tz - z)) - h); return Math.abs(a) < 0.35 ? "⬆️ ahead" : a > 0 ? (a > 2.6 ? "⬇️ behind" : "⬅️ left") : (a < -2.6 ? "⬇️ behind" : "➡️ right"); };
    // ---------- enter / leave ----------
    const resetUI = () => { pad.replaceChildren(); topB.replaceChildren(); game.replaceChildren(); for (const e of [pad, topB, game, hud, obj, rad, cel]) e.style.display = "none"; root.classList.remove("v17on"); root.classList.remove("v17walk"); root.classList.remove("v17arr"); };
    const enter = (mode, sub) => {
      if (S.phase !== "play") start("explore");
      if (V16.mode) V16.leave(true); if (V.mode) leave(true);
      try { closeOvl(); } catch (e) { /* */ } { const sh = root.querySelector(".v16sheet"); if (sh) sh.style.display = "none"; }
      V.saved = { x: S.x, y: S.y, z: S.z, yaw: S.yaw, pitch: S.pitch, fly: S.fly }; V.mode = mode; V.sub = sub || ""; V.keys = {}; V.seat = null; resetUI(); flyBox.style.display = "none";
      if (mode === "cabin" || mode === "arr") root.classList.add("v17walk"); else root.classList.add("v17on"); if (mode === "arr") root.classList.add("v17arr"); V.pts = 0;
      if (mode !== "radar") tapBtn("🚶 Exit", () => leave(), "x");
      ({ cabin: startCabin, deice: startDeice, push: startPush, bag: startBag, bridge: startBridge, radar: startRadar, follow: startFollow, arr: startArr, spot: startSpot })[mode](sub);
    };
    const leave = (quiet) => {
      if (!V.mode) return; const sv = V.saved; const was = V.mode; V.mode = ""; V.sub = ""; V.keys = {}; V.seat = null; resetUI(); clearTimeout(V.gTimer);
      if (sv) { S.x = sv.x; S.y = sv.y; S.z = sv.z; S.yaw = sv.yaw; S.pitch = sv.pitch; S.fly = sv.fly; flyBox.style.display = S.fly ? "flex" : "none"; }
      if (!quiet) toast((was === "cabin" ? "🚶 Stepped back out to the gate" : "🚶 Back to walking") + (V.pts ? " · ⭐ " + V.pts + " points" : ""));
    };
    // ---------- 1. WALK INSIDE THE PLANE ----------
    const CB = CAB17;
    const startCabin = (gate) => { S.fly = false; S.x = CB.x; S.y = CB.y; S.z = CB.z + 3.0; S.yaw = Math.PI; S.pitch = -0.05; topB.style.display = "flex";
      tapBtn("🧑‍✈️ Cockpit", () => { V.seat = null; S.x = CB.x; S.y = CB.y; S.z = CB.z - 0.2; S.yaw = 0; S.pitch = -0.18; toast("🧑‍✈️ Flight deck — look at the glowing screens!"); });
      tapBtn("💺 Sit: Captain", () => { V.seat = { x: CB.x - 0.62, y: CB.y + 1.12, z: CB.z - 0.95 }; S.yaw = 0; S.pitch = -0.2; toast("💺 You're in the captain's seat — drag to look around"); });
      tapBtn("☕ Galley", () => { V.seat = null; S.x = CB.x; S.y = CB.y; S.z = CB.z + 33.0; S.yaw = Math.PI; S.pitch = -0.1; toast("☕ Rear galley: coffee makers, ovens and the trolley"); });
      tapBtn("🪟 Window 10A", () => { V.seat = { x: CB.x - 1.43, y: CB.y + 1.05, z: CB.z + 8.9 + 6 * 0.8 }; S.yaw = Math.PI / 2 + 0.25; S.pitch = -0.05; toast("🪟 Seat 10A — a window seat!"); });
      toast("✈️ Welcome aboard" + (gate ? " at gate " + gate : "") + "! Walk the aisle, visit the galley and the cockpit", 3.2); };
    V.walkPlane = (gate) => { enter("cabin", gate); };
    // ---------- 2a. DE-ICING ----------
    const DI = { x: 0, z: 0, h: 0, v: 0, by: -Math.PI / 2, be: 0.55, fluid: 0, done: false, ice: [] };
    const DP = { x: 250, z: -150 };
    const ICE0 = []; for (const s of [-1, 1]) for (const f of [0.22, 0.45, 0.68, 0.88]) ICE0.push({ x: s * (1.6 + 16 * f), y: 2.9 + f, z: (-4.7 + 16.9 * f) / 2, sx: 3.0 * (1 - 0.4 * f), sy: 0.12, sz: (8.3 - 3.4 * f) * 0.55 });
    for (const s of [-1, 1]) ICE0.push({ x: s * 3.6, y: 4.85, z: 20.2, sx: 3.4, sy: 0.12, sz: 2.0 }); for (const s of [-1, 1]) for (const [y, z] of [[7.6, 19.4], [10.0, 20.8]]) ICE0.push({ x: s * 0.2, y, z, sx: 0.12, sy: 1.8, sz: 2.2, fin: true }); for (const z of [-8, 4]) ICE0.push({ x: 0, y: 5.95, z, sx: 2.0, sy: 0.12, sz: 4 });
    const spray = [];
    const startDeice = () => { Object.assign(DI, { x: 224, z: -136, h: 0, v: 0, by: -Math.PI / 2, be: 0.5, done: false }); DI.ice = ICE0.map(p => Object.assign({ hp: 26 }, p)); spray.length = 0; S.fly = true;
      pad.style.display = "block"; topB.style.display = "flex"; hud.style.display = "block";
      holdBtn("◀", "", "left:10px;bottom:0;width:60px;height:62px", "L"); holdBtn("▶", "", "left:76px;bottom:0;width:60px;height:62px", "R");
      holdBtn("↺", "boom", "left:10px;bottom:70px;width:60px;height:56px", "BL"); holdBtn("↻", "boom", "left:76px;bottom:70px;width:60px;height:56px", "BR");
      holdBtn("⛽", "gas", "right:10px;bottom:0;width:76px;height:62px", "G"); holdBtn("🛑", "brake", "right:94px;bottom:0;width:58px;height:62px", "B");
      holdBtn("⤴", "boom up", "right:94px;bottom:70px;width:58px;height:56px", "BU"); holdBtn("⤵", "boom dn", "right:10px;bottom:70px;width:76px;height:56px", "BD");
      holdBtn("💦", "SPRAY", "left:calc(50% - 40px);bottom:0;width:80px;height:84px", "W");
      tapBtn("🟠 Type I fluid", (b) => { DI.fluid = 1 - DI.fluid; b.textContent = DI.fluid ? "🟢 Type IV fluid" : "🟠 Type I fluid"; });
      tapBtn("❄️ Re-freeze", () => { DI.ice = ICE0.map(p => Object.assign({ hp: 26 }, p)); DI.done = false; toast("❄️ The plane iced up again!"); });
      toast("❄️ De-icing truck: drive to the Icelandair jet, raise the boom ⤴ and hold 💦 on the ice!", 3.4); };
    const iceLeft = () => { let a = 0, t = 0; for (const p of DI.ice) { t += 26; a += Math.max(0, p.hp); } return t ? a / t : 0; };
    const deiceStep = (dt) => {
      const steer = (kd("R") || kd("ArrowRight") || kd("KeyD") ? 1 : 0) - (kd("L") || kd("ArrowLeft") || kd("KeyA") ? 1 : 0); const gas = kd("G") || kd("ArrowUp") || kd("KeyW"), brk = kd("B") || kd("ArrowDown") || kd("KeyS");
      if (gas) DI.v = Math.min(8, DI.v + 3 * dt); else if (brk) DI.v = DI.v > 0.3 ? Math.max(0, DI.v - 9 * dt) : Math.max(-3, DI.v - 2 * dt); else DI.v *= Math.pow(0.5, dt);
      DI.h -= steer * dt * DI.v / 5.5; const f = fwd(DI.h); const nx = DI.x + f[0] * DI.v * dt, nz = DI.z + f[1] * DI.v * dt;
      const inPlane = Math.abs(nx - DP.x) < 2.6 && Math.abs(nz - DP.z) < 22 || Math.abs(nz - DP.z - 1) < 4.5 && Math.abs(nx - DP.x) < 18;
      if (!inPlane && nx > -290 && nx < 309 && nz > -299 && nz < -52) { DI.x = nx; DI.z = nz; } else { if (Math.abs(DI.v) > 2) { buzz(); toast("🛑 Careful — don't hit the plane!", 1.4); } DI.v = 0; }
      if (kd("BL") || kd("KeyQ")) DI.by += dt * 0.8; if (kd("BR") || kd("KeyE")) DI.by -= dt * 0.8; DI.by = Math.max(-2.6, Math.min(2.6, DI.by));
      if (kd("BU") || kd("KeyR")) DI.be = Math.min(1.25, DI.be + dt * 0.5); if (kd("BD") || kd("KeyF")) DI.be = Math.max(0.05, DI.be - dt * 0.5);
      const P0 = [DI.x + f[0] * -1.6, 3.15, DI.z + f[1] * -1.6]; const bd = fwd(DI.h + DI.by); const L = 8.5; const tip = [P0[0] + bd[0] * L * Math.cos(DI.be), P0[1] + L * Math.sin(DI.be), P0[2] + bd[1] * L * Math.cos(DI.be)]; DI.tip = tip; DI.P0 = P0;
      if (kd("W") || kd("Space")) { for (let i = 0; i < 3; i++) { const sx = (Math.random() - 0.5) * 0.25, sp = 13 + Math.random() * 3; const d2 = fwd(DI.h + DI.by + sx); spray.push({ x: tip[0] + d2[0] * 0.8, y: tip[1] - 0.2, z: tip[2] + d2[1] * 0.8, vx: d2[0] * sp, vy: -2.5 + Math.random() * 1.5, vz: d2[1] * sp, t: 0 }); } if (spray.length > 210) spray.splice(0, spray.length - 210); }
      for (let i = spray.length - 1; i >= 0; i--) { const d = spray[i]; d.t += dt; d.vy -= 9.8 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.y < 0 || d.t > 2) { spray.splice(i, 1); continue; }
        for (const p of DI.ice) { if (p.hp <= 0) continue; if (Math.abs(d.x - DP.x - p.x) < p.sx / 2 + 0.9 && Math.abs(d.z - DP.z - p.z) < p.sz / 2 + 0.9 && Math.abs(d.y - p.y) < p.sy / 2 + 0.9) { p.hp -= 1; if (p.hp <= 0) { addPts(40, "💧 Ice patch melted"); tone(660, 0, 0.12, "sine", 0.08); } spray.splice(i, 1); break; } } }
      const left = iceLeft(); if (!DI.done && left <= 0) { DI.done = true; addPts(600, "✈️ Plane fully de-iced — cleared for departure!"); ding(); setTimeout(ding, 300); }
      const back = 15; look(DI.x - f[0] * back + bd[0] * -3, 9.5, DI.z - f[1] * back + bd[1] * -3, (tip[0] + DI.x) / 2 + bd[0] * 4, 3.2, (tip[2] + DI.z) / 2 + bd[1] * 4);
      inst.innerHTML = cellH("ICE LEFT", Math.round(left * 100) + "%") + cellH("CLEAN", Math.round((1 - left) * 100) + "%") + cellH("BOOM", Math.round(tip[1]) + " m") + cellH("⭐", V.pts);
      const dd = Math.hypot(DP.x - DI.x, DP.z - DI.z); hint.innerHTML = DI.done ? "✅ All clean! Tap ❄️ Re-freeze to play again" : dd > 30 ? "Drive to the Icelandair jet: " + dirTxt(DP.x, DP.z, DI.x, DI.z, DI.h) + " · " + Math.round(dd) + " m" : "Aim the boom ↺ ↻ ⤴ ⤵ and hold 💦 on the white ice patches";
      hint.innerHTML += "<div style='height:6px;border-radius:3px;margin-top:5px;background:linear-gradient(90deg,#2ee07a " + Math.round((1 - left) * 100) + "%,rgba(255,255,255,.2) 0)'></div>";
    };
    // ---------- 2b. PUSHBACK TUG ----------
    const PB = { ph: "drive", tx: 0, tz: 0, th: 0, tv: 0, cx: 280, cz: -205, ph2: Math.PI, pv: 0, a: 0, t: 0 };
    const LINE_Z = -280;
    const pbNose = () => { const f = fwd(PB.ph2); return [PB.cx + f[0] * 17, PB.cz + f[1] * 17]; };
    const startPush = () => { Object.assign(PB, { ph: "drive", tx: 292, tz: -168, th: 0.56, tv: 0, cx: 280, cz: -205, ph2: Math.PI, pv: 0, a: 0, t: 0 }); S.fly = true; pad.style.display = "block"; topB.style.display = "flex"; hud.style.display = "block"; pushUI(); toast("🚜 Pushback tug: drive to the plane's nose wheel and hook up the towbar", 3.2); };
    const pushUI = () => { pad.replaceChildren(); topB.replaceChildren(); tapBtn("🚶 Exit", () => leave(), "x");
      if (PB.ph === "drive") { holdBtn("◀", "", "left:10px;bottom:0;width:70px;height:70px", "L"); holdBtn("▶", "", "left:88px;bottom:0;width:70px;height:70px", "R"); holdBtn("⛽", "gas", "right:10px;bottom:0;width:80px;height:84px", "G"); holdBtn("🛑", "brake/rev", "right:98px;bottom:0;width:70px;height:70px", "B"); V.conB = tapBtn("🔗 Connect towbar", () => pbConnect()); }
      else if (PB.ph === "tow") { holdBtn("↶", "tail left", "left:10px;bottom:0;width:70px;height:70px", "L"); holdBtn("↷", "tail right", "left:88px;bottom:0;width:70px;height:70px", "R"); holdBtn("⏪", "PUSH back", "right:10px;bottom:0;width:84px;height:84px", "G"); holdBtn("⏩", "pull fwd", "right:102px;bottom:0;width:66px;height:70px", "B"); tapBtn("🔓 Disconnect towbar", () => pbDisconnect()); }
      else { tapBtn("▶ Push another plane", () => { startPush(); }); } };
    const pbConnect = () => { const n = pbNose(); const f = fwd(PB.th); const hx = PB.tx + f[0] * 2.8, hz = PB.tz + f[1] * 2.8; const d = Math.hypot(hx - n[0], hz - n[1]); if (d > 4.5 || Math.abs(PB.tv) > 1.5) { buzz(); toast("🔗 Drive closer to the nose wheel (" + Math.round(d) + " m) and stop", 1.8); return; } PB.ph = "tow"; PB.pv = 0; PB.a = 0; tone(220, 0, 0.25, "square", 0.08); tone(330, 0.2, 0.2, "square", 0.08); addPts(100, "🔗 Towbar connected! Hold ⏪ to push the plane back onto the yellow line"); pushUI(); };
    const pbMain = () => { const f = fwd(PB.ph2); return [PB.cx - f[0] * 1.2, PB.cz - f[1] * 1.2]; };
    const pbAligned = () => { const m = pbMain(); return Math.abs(m[1] - LINE_Z) < 6 && Math.abs(Math.sin(PB.ph2)) > 0.95; };
    const pbDisconnect = () => { if (Math.abs(PB.pv) > 0.3) { toast("Stop first!"); return; } if (!pbAligned()) { buzz(); const m = pbMain(); toast(Math.abs(m[1] - LINE_Z) >= 6 ? "↕️ Not on the taxiway line yet — keep pushing (" + Math.round(Math.abs(m[1] - LINE_Z)) + " m)" : "↪️ Straighten the plane along the yellow line first", 2.2); return; } PB.ph = "taxi"; PB.t = 0; tone(330, 0, 0.2, "square", 0.08); addPts(300, "🔓 Disconnected! Perfect pushback — the pilots wave thanks 👋"); ding(); pushUI(); };
    const pushStep = (dt) => {
      const steer = (kd("R") || kd("ArrowRight") || kd("KeyD") ? 1 : 0) - (kd("L") || kd("ArrowLeft") || kd("KeyA") ? 1 : 0); const gas = kd("G") || kd("ArrowUp") || kd("KeyW"), brk = kd("B") || kd("ArrowDown") || kd("KeyS");
      if (PB.ph === "drive") { if (gas) PB.tv = Math.min(7, PB.tv + 3 * dt); else if (brk) PB.tv = PB.tv > 0.3 ? Math.max(0, PB.tv - 9 * dt) : Math.max(-3, PB.tv - 2 * dt); else PB.tv *= Math.pow(0.4, dt);
        PB.th -= steer * dt * PB.tv / 4; const f = fwd(PB.th); const nx = PB.tx + f[0] * PB.tv * dt, nz = PB.tz + f[1] * PB.tv * dt;
        const lx = (nx - PB.cx), lz = (nz - PB.cz); const pf = fwd(PB.ph2); const along = lx * pf[0] + lz * pf[1], across = Math.abs(lx * pf[1] - lz * pf[0]);
        if ((along > -22 && along < 15.5 && across < 2.4) || (Math.abs(along) < 6 && across < 17.5)) { if (Math.abs(PB.tv) > 1.5) { buzz(); toast("🛑 Don't bump the plane!", 1.2); } PB.tv = 0; } else if (nx > -290 && nx < 309 && nz > -299 && nz < -52) { PB.tx = nx; PB.tz = nz; } else PB.tv = 0;
        look(PB.tx - f[0] * 13, 7.5, PB.tz - f[1] * 13, PB.tx + f[0] * 6, 1.5, PB.tz + f[1] * 6);
        const n = pbNose(); const hx = PB.tx + f[0] * 2.8, hz = PB.tz + f[1] * 2.8; const d = Math.hypot(hx - n[0], hz - n[1]); if (V.conB) V.conB.style.background = d < 4.5 && Math.abs(PB.tv) < 1.5 ? "#1c9a4a" : "";
        inst.innerHTML = cellH("km/h", Math.round(Math.abs(PB.tv) * 3.6)) + cellH("NOSE WHEEL", Math.round(d) + " m") + cellH("⭐", V.pts); hint.textContent = d < 4.5 ? "✅ In position! Stop and tap 🔗 Connect towbar" : "Drive to the nose wheel: " + dirTxt(n[0], n[1], PB.tx, PB.tz, PB.th) + " · " + Math.round(d) + " m"; return; }
      if (PB.ph === "tow") { const tgt = gas ? -1.9 : brk ? 0.9 : 0; PB.pv += Math.max(-dt * 1.2, Math.min(dt * 1.2, tgt - PB.pv)); PB.a += Math.max(-dt * 0.6, Math.min(dt * 0.6, steer * 0.62 - PB.a));
        const m = pbMain(); const f0 = fwd(PB.ph2); let mx = m[0] + f0[0] * PB.pv * dt, mz = m[1] + f0[1] * PB.pv * dt; PB.ph2 += PB.pv * Math.tan(PB.a) / 18.2 * dt; const f1 = fwd(PB.ph2);
        if (mz < -296 || mz > -60 || mx < -280 || mx > 305) { PB.pv = 0; mx = m[0]; mz = m[1]; } PB.cx = mx + f1[0] * 1.2; PB.cz = mz + f1[1] * 1.2;
        const n = pbNose(); const ta = fwd(PB.ph2 + PB.a); PB.tx = n[0] + ta[0] * 4.6; PB.tz = n[1] + ta[1] * 4.6; PB.th = PB.ph2 + PB.a + Math.PI;
        look(n[0] + f1[0] * 26, 19, n[1] + f1[1] * 26, PB.cx - f1[0] * 10, 2, PB.cz - f1[1] * 10);
        const mm = pbMain(); const dz = Math.round(Math.abs(mm[1] - LINE_Z)); const hdg = Math.abs(Math.sin(PB.ph2)); inst.innerHTML = cellH("TO LINE", dz + " m") + cellH("ALIGN", Math.round(hdg * 100) + "%") + cellH("NOSE °", Math.round(PB.a * 57)) + cellH("⭐", V.pts);
        hint.textContent = pbAligned() ? "✅ Lined up on the taxiway! Stop and tap 🔓 Disconnect" : dz > 18 ? "Hold ⏪ to push back · steer ↶ ↷ to swing the tail east or west" : "Swing the tail so the plane lines up with the yellow line"; return; }
      if (PB.ph === "taxi") { PB.t += dt; PB.pv = Math.min(9, PB.pv + dt * 1.2); const f1 = fwd(PB.ph2); PB.cx += f1[0] * PB.pv * dt; PB.cz += f1[1] * PB.pv * dt; look(PB.tx + 14, 16, PB.tz + 18, PB.cx, 3, PB.cz);
        inst.innerHTML = cellH("PLANE", Math.round(PB.pv * 1.94) + " kt") + cellH("⭐", V.pts); hint.textContent = "🛫 The plane is taxiing to the runway — great work!"; if (PB.t > 22 && PB.ph !== "done") { PB.ph = "done"; addPts(200, "🛫 Your plane reached the runway!"); pushUI(); } }
      if (PB.ph === "done") { look(PB.tx + 14, 16, PB.tz + 18, PB.tx, 1, PB.tz); hint.textContent = "🏁 Pushback complete! Tap ▶ to push another plane"; }
    };
    // ---------- 6. WORKING JET BRIDGES ----------
    const JB = (w.jb17 || []).map(j => Object.assign({ ext: 1, tgt: 1, snd: 0 }, j));
    const jbNear = () => { let best = null, bd = 9; for (const j of JB) { const d = Math.hypot(j.x - S.x, j.z - S.z); if (d < bd && Math.abs(j.y - S.y) < 1.6) { bd = d; best = j; } } return best; };
    const jbToggle = (j) => { if (!j) return; j.tgt = j.tgt > 0.5 ? 0 : 1; tone(160, 0, 0.5, "sawtooth", 0.05, 120); toast(j.tgt ? "🌉 Gate " + j.gate + ": extending the jet bridge to the L1 door…" : "🌉 Gate " + j.gate + ": retracting the jet bridge…"); };
    nearB.addEventListener("click", (e) => { e.stopPropagation(); audio(); jbToggle(jbNear()); });
    let jbI = 0;
    const startBridge = () => { S.fly = true; topB.style.display = "flex"; hud.style.display = "block"; jbI = Math.max(0, JB.findIndex(j => j.gate === "A2"));
      tapBtn("🌉 Connect", () => { const j = JB[jbI]; if (j && j.tgt < 0.5) jbToggle(j); }); tapBtn("↩ Retract", () => { const j = JB[jbI]; if (j && j.tgt > 0.5) jbToggle(j); }); tapBtn("◀ Gate", () => { jbI = (jbI + JB.length - 1) % JB.length; }); tapBtn("Gate ▶", () => { jbI = (jbI + 1) % JB.length; });
      toast("🌉 Jet bridge operator: connect and retract the bridge at the gate", 3); };
    const bridgeStep = () => { const j = JB[jbI]; if (!j) return; const f = fwd(j.rot); const r = [-f[1], f[0]]; look(j.x - f[0] * 4 + r[0] * 18, j.y + 6, j.z - f[1] * 4 + r[1] * 18, j.x + f[0] * 3, j.y + 0.5, j.z + f[1] * 3);
      inst.innerHTML = cellH("GATE", j.gate) + cellH("BRIDGE", Math.round(j.ext * 100) + "%") + cellH("STATUS", j.ext > 0.98 ? "DOCKED" : j.ext < 0.02 ? "PARKED" : "MOVING"); hint.textContent = j.ext > 0.98 ? "✅ Docked at the L1 door — passengers can board" : j.ext < 0.02 ? "↩ Retracted — the plane is clear for pushback" : "⚠️ Bridge moving · beacon flashing"; };
    // ---------- 8. BAGGAGE HANDLER ----------
    const BF = [["FI450", "LHR", "#e53935", "🔴"], ["OG110", "CPH", "#8e24aa", "🟣"], ["SK596", "OSL", "#1e88e5", "🔵"], ["BA801", "LHR", "#1a2a5e", "⚫"], ["LH859", "FRA", "#f9b000", "🟡"], ["DL249", "JFK", "#2e7d32", "🟢"]];
    let bg = { ph: "sort", n: 0, score: 0, set: [], cur: null, t0: 0, belt: 0, loaded: 0, bags: [] };
    const BL = { a: [251.9, 2.55, -142], b: [259.6, 0.75, -142] };
    const startBag = () => { S.fly = true; topB.style.display = "flex"; game.style.display = "block"; const pool = BF.slice().sort(() => Math.random() - 0.5); bg = { ph: "sort", n: 0, score: 0, set: pool.slice(0, 3), cur: null, t0: 0, belt: 0, loaded: 0, bags: [] }; bagRound(); toast("🧳 Baggage handler: sort the suitcases to the right flight cart!", 3); };
    const bagRound = () => { game.replaceChildren(); if (bg.n >= 8) { bagLoadUI(); return; } const f = bg.set[Math.floor(Math.random() * 3)]; bg.cur = f; const head = mk("div", "v16ghead"); head.innerHTML = "<span>🧳 Sorting belt · bag " + (bg.n + 1) + "/8</span><span>⭐ " + bg.score + "</span>"; game.appendChild(head);
      const belt = mk("div", ""); belt.style.cssText = "position:relative;height:92px;border-radius:12px;background:repeating-linear-gradient(90deg,#2a2c30 0 18px,#33363b 18px 36px);overflow:hidden;border:2px solid #555"; const bag = mk("div", ""); bag.style.cssText = "position:absolute;top:10px;left:-120px;transition:left 1.2s ease-out;font-size:50px;line-height:1"; bag.innerHTML = "🧳<span style='position:absolute;left:44px;top:6px;font:800 11px/1.1 system-ui;background:" + f[2] + ";color:#fff;padding:4px 5px;border-radius:6px;border:2px solid #fff;white-space:nowrap'>" + f[0] + "<br>" + f[1] + "</span>"; belt.appendChild(bag); game.appendChild(belt); setTimeout(() => { bag.style.left = "calc(50% - 50px)"; }, 30);
      const tb = mk("div", "v16timer"); tb.style.width = "100%"; game.appendChild(tb); bg.tb = tb; bg.t0 = performance.now(); bg.lim = 6000;
      const row = mk("div", "row"); for (const c of bg.set) { const b = mk("button", ""); b.style.cssText = "background:" + c[2] + ";color:#fff;font-size:13px;line-height:1.2"; b.innerHTML = "🛒 " + c[0] + "<br><small>" + c[1] + "</small>"; b.addEventListener("click", (e) => { e.stopPropagation(); audio(); bagJudge(c === f); }); row.appendChild(b); } game.appendChild(row); };
    const bagJudge = (ok) => { if (!bg.cur) return; bg.cur = null; if (ok) { bg.score += 100; addPts(100, "✅ Bag on the right cart!"); ding(); } else { bg.score -= 50; addPts(-50, "❌ Wrong flight — that bag would get lost!"); buzz(); } bg.n++; game.querySelectorAll(".row button").forEach(b => { b.disabled = true; b.style.opacity = "0.5"; }); V.gTimer = setTimeout(() => { if (V.mode === "bag") bagRound(); }, 800); };
    const bagLoadUI = () => { bg.ph = "load"; bg.loaded = 0; bg.bags = []; bg.spawn = 0; game.replaceChildren(); const head = mk("div", "v16ghead"); head.innerHTML = "<span>🚚 Belt loader · aft cargo hold</span><span>⭐ " + bg.score + "</span>"; game.appendChild(head);
      const p = mk("div", ""); p.style.cssText = "font-size:13px;margin-bottom:6px"; p.textContent = "Hold ⬆ LOAD to run the belt and load 10 bags into the hold!"; game.appendChild(p); const bar = mk("div", "v16timer"); bar.style.width = "0%"; bar.style.background = "#2ee07a"; game.appendChild(bar); bg.bar = bar;
      const row = mk("div", "row"); const b = mk("button", "ok", "⬆ HOLD TO LOAD"); b.style.minHeight = "64px"; const on = (e) => { e.stopPropagation(); e.preventDefault(); audio(); V.keys.LOAD = 1; }; const off = (e) => { e.stopPropagation(); V.keys.LOAD = 0; }; b.addEventListener("pointerdown", on); for (const t of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(t, off); row.appendChild(b); game.appendChild(row); toast("🚚 Now load the plane with the belt loader!"); };
    const bagFinish = () => { bg.ph = "done"; game.replaceChildren(); const h3 = mk("h3", "", "🏁 Flight loaded!"); const p = mk("p", "", "You scored " + bg.score + " points as a Baggage Handler. The cargo door is closed — ready for departure!"); const row = mk("div", "row"); const a = mk("button", "ok", "▶ Another shift"); a.addEventListener("click", (e) => { e.stopPropagation(); startBag(); }); const b = mk("button", "no", "🚶 Exit"); b.addEventListener("click", (e) => { e.stopPropagation(); leave(); }); row.appendChild(a); row.appendChild(b); game.appendChild(h3); game.appendChild(p); game.appendChild(row); chime(); };
    const bagStep = (dt) => { look(268, 7.5, -125, 254.5, 1.6, -142.5);
      if (bg.ph === "sort" && bg.cur && bg.tb) { const r = 1 - (performance.now() - bg.t0) / bg.lim; bg.tb.style.width = Math.max(0, r * 100) + "%"; if (r <= 0) { bg.cur = null; bg.score -= 50; addPts(-50, "⏰ Too slow — the bag fell off the belt!"); buzz(); bg.n++; V.gTimer = setTimeout(() => { if (V.mode === "bag") bagRound(); }, 700); } }
      if (bg.ph === "load") { const run = kd("LOAD") || kd("Space"); if (run) { bg.spawn -= dt; if (bg.spawn <= 0 && bg.loaded + bg.bags.length < 10) { bg.spawn = 0.85; bg.bags.push({ u: 0, c: [[0.85, 0.1, 0.15], [0.1, 0.3, 0.8], [0.2, 0.2, 0.22], [0.9, 0.6, 0.1], [0.3, 0.6, 0.3]][Math.floor(Math.random() * 5)] }); } }
        for (let i = bg.bags.length - 1; i >= 0; i--) { const b = bg.bags[i]; if (run) b.u += dt * 0.32; if (b.u >= 1) { bg.bags.splice(i, 1); bg.loaded++; bg.score += 30; addPts(30, ""); tone(520 + bg.loaded * 30, 0, 0.08, "sine", 0.08); } }
        if (bg.bar) bg.bar.style.width = (bg.loaded * 10) + "%"; if (run && SND17.ok) { } if (bg.loaded >= 10) { addPts(200, "✅ All bags loaded into the hold!"); bagFinish(); } } };
    const SND17 = { ok: false };
    // ---------- 5. LIVE RADAR + traffic ----------
    const AL = { Icelandair: [0, "#3a7bff", "FI"], PLAY: [2, "#f0145a", "OG"], "British Airways": [4, "#e8eef9", "BA"], SAS: [5, "#5aa0ff", "SK"], Delta: [6, "#ff4a5a", "DL"], Lufthansa: [7, "#f9b000", "LH"] };
    const ARR = [["Icelandair", "FI614", "New York JFK → KEF", "Boeing 757-200"], ["Icelandair", "FI451", "London Heathrow → KEF", "Boeing 737 MAX 8"], ["PLAY", "OG901", "Boston → KEF", "Airbus A321neo"], ["British Airways", "BA800", "London Heathrow → KEF", "Airbus A320neo"], ["SAS", "SK595", "Oslo → KEF", "Airbus A320neo"], ["Delta", "DL248", "New York JFK → KEF", "Boeing 757-200"], ["Lufthansa", "LH858", "Frankfurt → KEF", "Airbus A320neo"], ["Icelandair", "FI205", "Copenhagen → KEF", "Airbus A321LR"]];
    const DEP = [["Icelandair", "FI450", "KEF → London Heathrow", "Boeing 737 MAX 8"], ["PLAY", "OG110", "KEF → Copenhagen", "Airbus A321neo"], ["British Airways", "BA801", "KEF → London Heathrow", "Airbus A320neo"], ["SAS", "SK596", "KEF → Oslo", "Airbus A320neo"], ["Delta", "DL249", "KEF → New York JFK", "Boeing 757-200"], ["Lufthansa", "LH859", "KEF → Frankfurt", "Airbus A320neo"], ["Icelandair", "FI615", "KEF → New York JFK", "Boeing 757-200"]];
    const OVF = [["British Airways", "BA286", "London → San Francisco", "Airbus A380"], ["Lufthansa", "LH400", "Frankfurt → New York", "Boeing 747-8"], ["Delta", "DL41", "Amsterdam → Seattle", "Airbus A330neo"], ["SAS", "SK909", "Copenhagen → Newark", "Airbus A330"], ["Icelandair", "FI681", "Toronto → KEF (holding)", "Boeing 767-300"]];
    const TR = { list: [], seq: 0, nA: 8, nD: 4, nO: 3 };
    const RC = { x: 900, z: 1200 };
    const pickR = (a) => a[Math.floor(Math.random() * a.length)];
    const trNew = (kind, prog) => { const d = kind === "arr" ? pickR(ARR) : kind === "dep" ? pickR(DEP) : pickR(OVF); if (TR.list.some(t => t.cs === d[1])) return; const t = { id: ++TR.seq, kind, al: d[0], cs: d[1], route: d[2], type: d[3], idx: AL[d[0]][0], col: AL[d[0]][1], x: 0, y: 0, z: RW2.z, h: Math.PI / 2, v: 0, pitch: 0, st: "", t: 0 };
      if (kind === "arr") { const dist = prog != null ? prog : 9500; t.x = RW2.xE - 300 + dist; t.v = 74; t.st = "Approach RWY 28"; }
      else if (kind === "dep") { t.x = RW2.xE - 120; t.v = 0; t.st = "Holding short RWY 28"; t.hold = 3 + Math.random() * 4; if (prog) { t.x -= prog; t.v = 70; t.hold = 0; t.st = "Departing RWY 28"; } }
      else { const a = Math.random() * 6.283, off = (Math.random() - 0.5) * 5000; t.h = a; const f = fwd(a); const r = [-f[1], f[0]]; const back = prog != null ? prog : 11000; t.x = RC.x - f[0] * back + r[0] * off; t.z = RC.z - f[1] * back + r[1] * off; t.y = 2500 + Math.floor(Math.random() * 4) * 250; t.fl = 330 + Math.floor(Math.random() * 6) * 10; t.v = 235; t.st = "Overflight · FL" + t.fl; }
      TR.list.push(t); return t; };
    trNew("arr", 6500); trNew("arr", 1800); trNew("dep", 1400); trNew("ovf", 6000); trNew("ovf", 2000); trNew("dep");
    const rwyBusy = (me) => TR.list.some(t => t !== me && (t.kind === "arr" && t.x - RW2.xE < 3500 && t.y < 250 && t.v > 20 || t.kind === "dep" && t.st === "Departing RWY 28" && t.y < 60));
    const trStep = (dt) => {
      TR.nA -= dt; TR.nD -= dt; TR.nO -= dt;
      if (TR.nA <= 0) { TR.nA = 45 + Math.random() * 30; if (TR.list.filter(t => t.kind === "arr").length < 3) trNew("arr"); }
      if (TR.nD <= 0) { TR.nD = 40 + Math.random() * 30; if (TR.list.filter(t => t.kind === "dep").length < 2) trNew("dep"); }
      if (TR.nO <= 0) { TR.nO = 30 + Math.random() * 25; if (TR.list.filter(t => t.kind === "ovf").length < 3) trNew("ovf"); }
      for (let i = TR.list.length - 1; i >= 0; i--) { const t = TR.list[i]; t.t += dt; const f = fwd(t.h);
        if (t.kind === "arr") { const td = RW2.xE - 300; if (t.x > td) { t.y = Math.max(0, (t.x - td) * 0.052); t.pitch = 0.04; } else { t.y = 0; t.pitch = 0; if (t.st.indexOf("Approach") === 0) t.st = "Landed · rolling out"; t.v = Math.max(14, t.v - 2.6 * dt); if (t.v <= 14.2) t.st = "Taxiing to gate"; }
          t.x += f[0] * t.v * dt; if (t.x < RW2.xE - 2300) { TR.list.splice(i, 1); continue; } }
        else if (t.kind === "dep") { if (t.st === "Holding short RWY 28") { t.hold -= dt; if (t.hold <= 0 && !rwyBusy(t)) t.st = "Departing RWY 28"; continue; } t.v = Math.min(95, t.v + 2.4 * dt); t.x += f[0] * t.v * dt; if (t.v > 72) { t.y += (t.v - 70) * 0.35 * dt + t.y * 0.06 * dt; t.pitch = Math.max(-0.16, -0.003 * t.y - 0.06); } if (t.y > 60) t.st = "Climbing · " + (t.route.split("→")[1] || "").trim(); if (t.y > 2200 || t.x < RW2.xE - 16000) { TR.list.splice(i, 1); continue; } }
        else { t.x += f[0] * t.v * dt; t.z += f[1] * t.v * dt; if (Math.hypot(t.x - RC.x, t.z - RC.z) > 12500) { TR.list.splice(i, 1); continue; } } } };
    const trAlt = (t) => t.kind === "ovf" ? t.fl * 100 : Math.round(t.y * 3.281 / 10) * 10;
    let rcv = null, rctx = null, rsel = 0, rzoom = 1, rcard = null, rT = 0;
    const ZR = [3500, 7000, 12000];
    const radXY = (x, z, cw) => { const R = ZR[rzoom]; return [cw / 2 + (x - RC.x) / R * cw * 0.48, cw / 2 + (z - RC.z) / R * cw * 0.48]; };
    const buildRad = () => { rad.replaceChildren(); const hd = mk("div", "rh"); const ttl = mk("span", "", "📡 KEF Live Radar"); const zb = mk("button", "", "🔍 Zoom"); zb.addEventListener("click", (e) => { e.stopPropagation(); rzoom = (rzoom + 1) % 3; }); const xb = mk("button", "", "✖ Close"); xb.addEventListener("click", (e) => { e.stopPropagation(); leave(); }); const bx = mk("div", ""); bx.style.cssText = "display:flex;gap:6px"; bx.appendChild(zb); bx.appendChild(xb); hd.appendChild(ttl); hd.appendChild(bx); rad.appendChild(hd);
      if (!rcv) { rcv = document.createElement("canvas"); rcv.width = 640; rcv.height = 640; rctx = rcv.getContext("2d"); rcv.addEventListener("click", (e) => { e.stopPropagation(); const r = rcv.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width * rcv.width, py = (e.clientY - r.top) / r.height * rcv.height; let best = null, bd = 60; for (const t of TR.list) { const p = radXY(t.x, t.z, rcv.width); const d = Math.hypot(p[0] - px, p[1] - py); if (d < bd) { bd = d; best = t; } } if (best) { rsel = best.id; tone(1200, 0, 0.06, "sine", 0.06); renderCard(true); } }); }
      rad.appendChild(rcv); rcard = mk("div", "rc"); rad.appendChild(rcard); const rb = mk("div", "rb"); const fb = mk("button", "go", "🎥 Follow Camera"); fb.addEventListener("click", (e) => { e.stopPropagation(); const t = TR.list.find(q => q.id === rsel); if (!t) { toast("Tap a plane on the radar first"); return; } const sv = V.saved; enter("follow", t.id); if (sv) V.saved = sv; }); const wb = mk("button", "", "🚶 Exit"); wb.addEventListener("click", (e) => { e.stopPropagation(); leave(); }); rb.appendChild(fb); rb.appendChild(wb); rad.appendChild(rb); };
    let cardKey = "";
    const renderCard = (force) => { if (!rcard) return; const t = TR.list.find(q => q.id === rsel); const key = t ? t.id + t.st + Math.round(t.y / 30) + Math.round(t.v) : "L" + TR.list.map(q => q.id).join(","); if (!force && key === cardKey) return; cardKey = key;
      if (t) { rcard.innerHTML = "<div style='display:flex;justify-content:space-between;align-items:center'><b>✈️ " + t.cs + "</b><span style='background:" + t.col + ";color:#111;border-radius:8px;padding:2px 8px;font-weight:800'>" + t.al + "</span></div><div style='font-size:14px;font-weight:750;margin-top:2px'>" + t.route + "</div><div style='opacity:.8'>" + t.type + "</div><div class='rg'><div>ALT<b>" + (t.kind === "ovf" ? "FL" + t.fl : trAlt(t).toLocaleString() + " ft") + "</b></div><div>SPEED<b>" + Math.round(t.v * 1.944) + " kt</b></div><div>HDG<b>" + String(((Math.round(-t.h * 57.3) % 360) + 360) % 360 || 360).padStart(3, "0") + "</b></div></div><div style='margin-top:5px;color:#7dffb0;font-weight:800'>● " + t.st + "</div>"; }
      else { rcard.replaceChildren(); const p = mk("div", "", "Tap a blip on the radar — or a flight below:"); p.style.cssText = "opacity:.8;margin-bottom:3px"; rcard.appendChild(p); for (const q of TR.list) { const r = mk("div", "fl"); r.innerHTML = "<i style='background:" + q.col + "'></i><b style='font-size:13px'>" + q.cs + "</b><span style='flex:1;opacity:.8'>" + q.route + "</span>"; r.addEventListener("click", (e) => { e.stopPropagation(); rsel = q.id; renderCard(true); }); rcard.appendChild(r); } } };
    const drawRad = () => { if (!rctx) return; const c = rctx, cw = rcv.width; c.clearRect(0, 0, cw, cw); const g = c.createRadialGradient(cw / 2, cw / 2, 10, cw / 2, cw / 2, cw * 0.55); g.addColorStop(0, "#06331c"); g.addColorStop(1, "#010d06"); c.fillStyle = g; c.fillRect(0, 0, cw, cw);
      c.save(); c.beginPath(); c.arc(cw / 2, cw / 2, cw * 0.49, 0, 7); c.clip();
      c.fillStyle = "rgba(20,70,110,.45)"; c.beginPath(); const coast = [[-30000, -2300], [-6000, -2300], [-2600, -2500], [-1200, -2050], [600, -2350], [2600, -2650], [5200, -2400], [30000, -2700], [30000, -30000], [-30000, -30000]]; coast.forEach((p, i) => { const q = radXY(p[0], p[1], cw); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.fill();
      c.strokeStyle = "rgba(46,224,122,.35)"; c.lineWidth = 1.5; c.fillStyle = "rgba(125,255,176,.7)"; font(c, 15, 700); c.textAlign = "left"; for (let k = 1; k <= 4; k++) { const rr = cw * 0.48 * k / 4; c.beginPath(); c.arc(cw / 2, cw / 2, rr, 0, 7); c.stroke(); c.fillText((ZR[rzoom] * k / 4000).toFixed(ZR[rzoom] < 5000 ? 1 : 0) + " km", cw / 2 + rr * 0.72, cw / 2 - rr * 0.7); }
      c.strokeStyle = "rgba(220,240,230,.9)"; c.lineWidth = Math.max(3, 60 / ZR[rzoom] * 40); const ln = (a, b) => { const p = radXY(a[0], a[1], cw), q = radXY(b[0], b[1], cw); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); };
      ln([RW1.x, RW1.zN], [RW1.x, RW1.zS]); ln([RW2.xW, RW2.z], [RW2.xE, RW2.z]); c.strokeStyle = "rgba(200,200,200,.45)"; c.lineWidth = 2; ln([-280, -280], [RW1.x, -280]); ln([RW1.x - 110, -280], [RW1.x - 110, RW1.zS]);
      c.fillStyle = "rgba(150,170,200,.75)"; { const p = radXY(-134, -200, cw), q = radXY(250, 46, cw); c.fillRect(p[0], p[1], q[0] - p[0], q[1] - p[1]); } c.fillStyle = "rgba(255,255,255,.8)"; font(c, 15, 800); { const p = radXY(RW1.x + 60, RW1.zN - 120, cw); c.fillText("19", p[0], p[1]); const q = radXY(RW1.x + 60, RW1.zS + 200, cw); c.fillText("01", q[0], q[1]); const s = radXY(RW2.xW - 300, RW2.z - 60, cw); c.fillText("10", s[0], s[1]); const u = radXY(RW2.xE + 120, RW2.z - 60, cw); c.fillText("28", u[0], u[1]); const tm = radXY(-80, 120, cw); c.fillText("KEF", tm[0], tm[1]); }
      const sw = (S.t * 1.6) % 6.283; for (let i = 0; i < 18; i++) { const a = sw - i * 0.03; c.strokeStyle = "rgba(46,224,122," + (0.5 * (1 - i / 18)).toFixed(3) + ")"; c.lineWidth = 4; c.beginPath(); c.moveTo(cw / 2, cw / 2); c.lineTo(cw / 2 + Math.cos(a) * cw * 0.49, cw / 2 + Math.sin(a) * cw * 0.49); c.stroke(); }
      for (const t of TR.list) { const p = radXY(t.x, t.z, cw); const sel = t.id === rsel; c.save(); c.translate(p[0], p[1]); c.rotate(-t.h); c.fillStyle = t.col; c.strokeStyle = "#000"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -13); c.lineTo(9, 9); c.lineTo(0, 4); c.lineTo(-9, 9); c.closePath(); c.fill(); c.stroke(); c.restore();
        if (sel) { c.strokeStyle = "#ffe27a"; c.lineWidth = 3; c.beginPath(); c.arc(p[0], p[1], 20 + Math.sin(S.t * 6) * 3, 0, 7); c.stroke(); }
        c.fillStyle = sel ? "#ffe27a" : "#bfffd8"; font(c, 15, 800); c.textAlign = "left"; c.fillText(t.cs, p[0] + 14, p[1] - 4); font(c, 13, 600); c.fillText((t.kind === "ovf" ? "FL" + t.fl : String(Math.round(trAlt(t) / 100)).padStart(3, "0")) + " " + Math.round(t.v * 1.944), p[0] + 14, p[1] + 12); }
      c.restore(); c.strokeStyle = "#2ee07a"; c.lineWidth = 3; c.beginPath(); c.arc(cw / 2, cw / 2, cw * 0.49, 0, 7); c.stroke(); };
    const startRadar = () => { rad.style.display = "flex"; buildRad(); renderCard(true); toast("📡 Tap any plane blip to see its flight card", 2.6); };
    // follow camera
    const startFollow = (id) => { V.fol = id; S.fly = true; topB.style.display = "flex"; hud.style.display = "block"; tapBtn("📡 Radar", () => { const sv = V.saved; enter("radar"); if (sv) V.saved = sv; }); V.fcam = 0; tapBtn("🎥 View", () => { V.fcam = (V.fcam + 1) % 3; }); };
    const followStep = () => { const t = TR.list.find(q => q.id === V.fol); if (!t) { hint.textContent = "That flight has left the radar — pick another"; return; } const f = fwd(t.h); const r = [-f[1], f[0]];
      if (V.fcam === 0) look(t.x - f[0] * 70 + r[0] * 18, t.y + 18, t.z - f[1] * 70 + r[1] * 18, t.x, t.y + 3, t.z); else if (V.fcam === 1) look(t.x + r[0] * 55 + f[0] * 10, t.y + 6, t.z + r[1] * 55 + f[1] * 10, t.x, t.y + 3, t.z); else look(t.x + f[0] * 120, Math.max(3, t.y - 4), t.z + f[1] * 120, t.x, t.y + 3, t.z);
      inst.innerHTML = cellH("FLIGHT", t.cs) + cellH("ALT", t.kind === "ovf" ? "FL" + t.fl : trAlt(t) + " ft") + cellH("SPEED", Math.round(t.v * 1.944) + " kt"); hint.textContent = t.al + " · " + t.route + " · " + t.st; };
    // ---------- 4. AIRLINE SPOTTING ----------
    const SPOTS = [["British Airways", 140, -82, Math.PI, "A2 · Airbus A320neo"], ["Lufthansa", 220, -82, Math.PI, "A4 · Airbus A320neo"], ["SAS", -150, -260, 0, "Remote stand · A320neo"], ["Delta", -220, -110, 0, "Remote stand · Boeing 757 look"], ["PLAY", 200, -150, 0, "Remote stand · A321neo"], ["Icelandair", 250, -150, 0, "Remote stand · 737 MAX look"], ["British Airways", 150, -220, 0, "Remote stand"], ["Lufthansa", 210, -230, 0, "Remote stand"]];
    let spI = 0;
    const startSpot = () => { S.fly = true; topB.style.display = "flex"; hud.style.display = "block"; spI = 0; tapBtn("◀ Prev", () => { spI = (spI + SPOTS.length - 1) % SPOTS.length; }); tapBtn("Next ▶", () => { spI = (spI + 1) % SPOTS.length; }); tapBtn("📡 Live Radar", () => enter("radar")); toast("✈️ Airline spotting: tap Next ▶ to see every livery", 2.6); };
    const spotStep = () => { const s = SPOTS[spI]; const f = fwd(s[3]); const r = [-f[1], f[0]]; const sw = Math.sin(S.t * 0.25) * 6; look(s[1] + r[0] * 26 - f[0] * 6 + f[0] * sw, 7.5, s[2] + r[1] * 26 - f[1] * 6 + f[1] * sw, s[1] - f[0] * 6, 4.6, s[2] - f[1] * 6);
      inst.innerHTML = cellH("AIRLINE", s[0]) + cellH("SPOT", (spI + 1) + "/" + SPOTS.length); hint.textContent = s[4] + " · also flying in Live Radar & ATC"; };
    // ---------- 9. ARRIVING PASSENGER ----------
    const AR = { step: 0, t: 0, px: 0, py: 0, pz: 0, pv: 0, bag: 0, grabbed: false, customs: false, done: false };
    const ARRSTEPS = ["Land at KEF on FI614 from New York", "Step off · walk in through Arrivals · Komur", "Passport control → baggage reclaim belt 1", "Tap YOUR pink suitcase on the carousel", "Green customs → Arrivals Hall → Flybus 🚌"];
    const BUSF = { x: 62, z: 53, h: Math.PI / 2 };
    const arrTarget = () => AR.step === 2 ? [52.8, 0.05, -48.6] : AR.step === 3 ? (AR.pass ? [44.6, 0, -34] : null) : AR.step === 4 ? arrBag() : AR.step === 5 ? (AR.customs ? [56.6, 0, 50.4] : [49, 0, -12]) : null;
    const renderObj = () => { obj.replaceChildren(); const hd = mk("div", "hd"); const tt = mk("span", "", "🧳 Arriving Passenger · ⭐ " + V.pts); const sk = mk("button", "", "⏩ Skip step"); sk.addEventListener("click", (e) => { e.stopPropagation(); audio(); arrSkip(); }); hd.appendChild(tt); if (AR.step < 6) hd.appendChild(sk); obj.appendChild(hd);
      ARRSTEPS.forEach((s, i) => { const r = mk("div", "st" + (i + 1 === AR.step ? " on" : i + 1 < AR.step ? " ok" : "")); r.textContent = (i + 1 < AR.step ? "✅ " : i + 1 === AR.step ? "👉 " : "⬜ ") + s; obj.appendChild(r); }); V.tip = mk("div", "tip"); obj.appendChild(V.tip); };
    const startArr = () => { Object.assign(AR, { step: 1, t: 0, px: RW1.x, py: 70, pz: -1350, pv: 78, bag: Math.random() * 30, grabbed: false, customs: false, done: false, pass: false }); S.fly = true; obj.style.display = "block"; topB.style.display = "flex"; renderObj(); toast("🛬 Icelandair FI614 from New York is landing at Keflavík!", 3); };
    const arrGo = (n) => { AR.step = n; AR.t = 0; renderObj(); ding();
      if (n === 2) fadeTo(() => { S.fly = false; S.x = 55; S.y = 0.05; S.z = -57.5; S.yaw = Math.PI; S.pitch = -0.04; toast("🚌 The apron bus dropped you at Arrivals · Komur — walk in!", 3); });
      if (n === 3) { game.style.display = "block"; game.replaceChildren(); const c = mk("div", "v16card"); c.innerHTML = "<div class='ph'>👮</div><div><b>🛂 Passport control</b><br>You arrived from New York (non-Schengen). Show your passport to the officer!</div>"; game.appendChild(c); const row = mk("div", "row"); const b = mk("button", "ok", "🛂 Show passport"); b.addEventListener("click", (e) => { e.stopPropagation(); audio(); tone(180, 0, 0.12, "square", 0.15); AR.pass = true; game.style.display = "none"; addPts(100, "🛂 Stamped! Welcome to Iceland — now find baggage belt 1"); renderObj(); }); row.appendChild(b); game.appendChild(row); }
      if (n === 4) toast("🧳 Your pink suitcase with the yellow ribbon is coming round — tap it!", 3);
      if (n === 5) toast("🟢 Nothing to declare: walk through the green Customs channel", 3);
      if (n === 6) arrFinish(); };
    const arrSkip = () => { if (AR.step === 1) arrGo(2); else if (AR.step === 2) { S.fly = false; S.x = 52.8; S.y = 0.02; S.z = -46; S.yaw = Math.PI; arrGo(3); } else if (AR.step === 3) { AR.pass = true; game.style.display = "none"; S.x = 44.8; S.y = 0.02; S.z = -36; S.yaw = Math.PI / 2; arrGo(4); } else if (AR.step === 4) arrGrab(); else if (AR.step === 5) { S.x = 56; S.y = 0.05; S.z = 49; S.yaw = Math.PI; arrGo(6); } };
    const arrBag = () => { const cx = 42.5, r = 1.2, za = -42.3, zb = -25.7, Ls = zb - za, Lc = Math.PI * r, L = 2 * Ls + 2 * Lc; let u = ((S.t * 0.55 + AR.bag) % L + L) % L; let x, z; if (u < Ls) { x = cx + r; z = za + u; } else if ((u -= Ls) < Lc) { const a = u / r; x = cx + r * Math.cos(a); z = zb + r * Math.sin(a); } else if ((u -= Lc) < Ls) { x = cx - r; z = zb - u; } else { u -= Ls; const a = Math.PI + u / r; x = cx + r * Math.cos(a); z = za + r * Math.sin(a); } return [x, 0.66, z]; };
    const arrGrab = () => { if (AR.step !== 4 || AR.grabbed) return; AR.grabbed = true; addPts(200, "🧳 Got it! That's your bag"); arrGo(5); };
    const proj = (x, y, z) => { const P = V.VP; if (!P) return null; const r = root.getBoundingClientRect(); const cx = P[0] * x + P[4] * y + P[8] * z + P[12], cy = P[1] * x + P[5] * y + P[9] * z + P[13], cw = P[3] * x + P[7] * y + P[11] * z + P[15]; if (cw <= 0.01) return null; return [(cx / cw * 0.5 + 0.5) * r.width, (0.5 - cy / cw * 0.5) * r.height]; };
    let tdown = null;
    root.addEventListener("pointerdown", (e) => { tdown = [e.clientX, e.clientY, performance.now()]; }, true);
    root.addEventListener("pointerup", (e) => { if (!tdown || V.mode !== "arr" || AR.step !== 4) return; const d = Math.hypot(e.clientX - tdown[0], e.clientY - tdown[1]); if (d > 14 || performance.now() - tdown[2] > 600) return; const b = arrBag(); if (Math.hypot(b[0] - S.x, b[2] - S.z) > 11) { toast("👀 Walk closer to the belt first"); return; } const p = proj(b[0], b[1] + 0.25, b[2]); const r = root.getBoundingClientRect(); if (p && Math.hypot(p[0] - (e.clientX - r.left), p[1] - (e.clientY - r.top)) < 70) arrGrab(); }, true);
    const arrFinish = () => { AR.done = true; obj.style.display = "none"; cel.replaceChildren(); for (let i = 0; i < 70; i++) { const s = mk("i"); s.style.cssText = "left:" + Math.random() * 100 + "%;background:" + ["#ffd23a", "#e0218a", "#2ee07a", "#3a7bff", "#ff6a10", "#fff"][i % 6] + ";animation-duration:" + (2.2 + Math.random() * 2.5) + "s;animation-delay:" + (-Math.random() * 3) + "s"; cel.appendChild(s); }
      const card = mk("div", "card glass"); card.innerHTML = "<div style='font-size:46px'>🎉🚌🇮🇸</div><h2>Velkomin til Íslands!</h2><p>You landed, cleared passport control, grabbed your suitcase, walked through green customs and boarded the Flybus to Reykjavík.</p><p style='font-size:18px;font-weight:800'>Journey complete · +1000 ⭐</p>"; const a = mk("button", "", "🔁 Arrive again"); a.addEventListener("click", (e) => { e.stopPropagation(); cel.style.display = "none"; const sv = V.saved; enter("arr"); if (sv) V.saved = sv; }); const b = mk("button", "", "🚶 Keep exploring"); b.style.background = "rgba(255,255,255,.16)"; b.addEventListener("click", (e) => { e.stopPropagation(); cel.style.display = "none"; V.saved = null; leave(true); toast("🚌 Bless bless! See you in Reykjavík"); }); card.appendChild(a); card.appendChild(b); cel.appendChild(card); cel.style.display = "flex"; addPts(1000, ""); chime(); setTimeout(chime, 500); BUSF.go = S.t; };
    const arrStep = (dt) => { AR.t += dt;
      if (AR.step === 1) { const sp = 1.6; if (AR.pz < -60) { AR.pz += AR.pv * dt * sp; AR.py = Math.max(0, (-60 - AR.pz) * 0.052); } else { AR.py = 0; AR.pv = Math.max(12, AR.pv - 4.2 * dt * sp); AR.pz += AR.pv * dt * sp; if (!AR.td) { AR.td = 1; tone(90, 0, 0.5, "sawtooth", 0.06); toast("🛬 Touchdown! Welcome to Keflavík", 2); } }
        const back = 48; look(AR.px - 14, AR.py + 9, AR.pz - back, AR.px, AR.py + 3, AR.pz + 6); if (V.tip) V.tip.textContent = AR.py > 1 ? "🛬 On final for runway 19 · " + Math.round(AR.py * 3.281) + " ft" : "Slowing down… " + Math.round(AR.pv * 1.944) + " kt"; if (AR.pv <= 12.5 && AR.pz > 300) arrGo(2); return; }
      if (AR.step === 2) { if (S.z > -49.3 && Math.abs(S.x - 52.8) < 4.5 && S.y < 2) arrGo(3); }
      if (AR.step === 3 && AR.pass) { if (Math.abs(S.x - 42.5) < 4.6 && S.z > -45 && S.z < -23 && S.y < 2) arrGo(4); }
      if (AR.step === 5) { if (!AR.customs && S.z > -13.5 && S.x > 42 && S.x < 56 && S.y < 2) { AR.customs = true; addPts(100, "🟢 Customs: nothing to declare — welcome to the Arrivals Hall!"); renderObj(); } if (AR.customs && Math.hypot(S.x - 56.6, S.z - 50.4) < 3.6) arrGo(6); }
      const tg = arrTarget(); if (V.tip && tg && AR.step > 1) { const d = Math.hypot(tg[0] - S.x, tg[2] - S.z); V.tip.textContent = (AR.step === 4 ? "Tap the glowing pink bag · " : AR.step === 3 && !AR.pass ? "" : "Follow the yellow arrow: " + dirTxt(tg[0], tg[2], S.x, S.z, S.yaw) + " · ") + Math.round(d) + " m"; }
      if (AR.step === 4 && V.tip) { const b = arrBag(); const d = Math.hypot(b[0] - S.x, b[2] - S.z); if (d < 2.4 && !V.grabB) { V.grabB = tapBtn("🧳 Grab my bag!", () => arrGrab()); V.grabB.style.background = "#e0218a"; } } else if (V.grabB) { V.grabB.remove(); V.grabB = null; } };
    // ---------- cockpit instruments for Fly a Plane (v16 cockpit view) ----------
    const dash = root.querySelector(".v16dash"); let ckB = null;
    const buildCk = () => { if (!dash || ckB) return; dash.classList.add("v17ck"); const gs = mk("div", "v17gs"); gs.innerHTML = "<span id='m1'>SPD 140</span><span id='m2'>HDG 190</span><span id='m3'>ALT 5000</span><span>A/P</span>"; dash.appendChild(gs);
      const sc = (left) => { const d = mk("div", "v17sc"); d.style.left = left; dash.appendChild(d); return d; };
      const pf = sc("2%"); const hz = mk("div", "v17hz"); pf.appendChild(hz); pf.appendChild(mk("div", "v17ac")); const spd = mk("div", "v17tp"); spd.style.left = "0"; const alt = mk("div", "v17tp"); alt.style.right = "0"; pf.appendChild(spd); pf.appendChild(alt);
      const nd = sc("26.3%"); const rose = mk("div", "v17rose"); nd.appendChild(rose); nd.appendChild(mk("div", "v17mag")); const ndt = mk("div", "v17nd"); ndt.style.top = "3px"; nd.appendChild(ndt);
      const ei = sc("50.7%"); ei.classList.add("v17e"); const pf2 = sc("75.4%"); const hz2 = mk("div", "v17hz"); pf2.appendChild(hz2); pf2.appendChild(mk("div", "v17ac")); const sys = mk("div", "v17nd"); sys.style.bottom = "3px"; sys.style.color = "#2ee07a"; pf2.appendChild(sys);
      ckB = { gs, hz, hz2, spd, alt, rose, ndt, ei, sys }; };
    const updCk = () => { const P = V16.PL; if (!ckB) buildCk(); if (!ckB) return; const kt = Math.round(Math.abs(P.v) * 1.944), ft = Math.round(P.y * 3.281), hdg = ((Math.round((-P.h * 180 / Math.PI) % 360) + 360) % 360 || 360);
      const tr = "translateY(" + (P.pitch * 160).toFixed(1) + "%) rotate(" + (P.roll * 57.3).toFixed(1) + "deg)"; ckB.hz.style.transform = tr; ckB.hz2.style.transform = tr; ckB.spd.textContent = kt; ckB.alt.textContent = ft; ckB.rose.style.transform = "translate(-50%,-50%) rotate(" + (-hdg) + "deg)"; ckB.ndt.textContent = "HDG " + String(hdg).padStart(3, "0") + " · GS " + kt;
      const n1 = Math.round(20 + P.thr * 78); ckB.ei.innerHTML = "<div class='row'><div><div class='g' style='--p:" + (n1 * 2.7) + "deg'></div>" + n1 + "%</div><div><div class='g' style='--p:" + (n1 * 2.7) + "deg'></div>" + n1 + "%</div></div><div style='color:#2ee0e0'>N1</div><div style='color:" + (P.gear ? "#2ee07a" : "#fff") + "'>GEAR " + (P.gear ? "DOWN" : "UP") + "</div><div>FLAPS " + P.flaps + "</div>";
      ckB.sys.textContent = "ALT " + ft + " · VS " + Math.round((P.vs || 0) * 197); const g = ckB.gs.children; g[0].textContent = "SPD " + kt; g[1].textContent = "HDG " + String(hdg).padStart(3, "0"); g[2].textContent = "ALT " + Math.max(0, Math.round(ft / 100) * 100); };
    // ---------- volcano embers & aurora state ----------
    const VOL = { x: 1900, z: 4600 }; const emb = [];
    const presetIdx = (n) => PRESETS.findIndex(p => p.name === n);
    const setSky = (n) => { const i = presetIdx(n); if (i < 0) return; S.preset = i; bWx.textContent = PRESETS[i].icon; save(); toast(PRESETS[i].icon + "  " + PRESETS[i].name + (n === "Northern Lights" ? " — look up!" : n === "Volcanic eruption" ? " — look south-east toward Reykjanes!" : ""), 3); };
    const skyLook = (n) => { if (V.mode) leave(true); if (V16.mode) V16.leave(true); setSky(n); S.fly = true; flyBox.style.display = "flex"; if (n === "Volcanic eruption") look(160, 60, -120, 1900, 260, 4600); else look(120, 45, -150, 400, 400, -900); };
    // ---------- per frame ----------
    V.ctl = () => !!V.mode && (V.mode !== "cabin" || !!V.seat) && !(V.mode === "arr" && AR.step > 1);
    V.update = (dt) => {
      if (!(dt > 0)) return; dt = Math.min(dt, 0.1);
      trStep(dt);
      for (const j of JB) { const was = j.ext; j.ext = Math.max(0, Math.min(1, j.ext + Math.max(-dt * 0.3, Math.min(dt * 0.3, j.tgt - j.ext)))); if (was !== j.ext) { j.snd -= dt; if (j.snd <= 0) { j.snd = 0.7; tone(880, 0, 0.12, "square", 0.04); } if ((j.ext >= 1 && was < 1) || (j.ext <= 0 && was > 0)) { tone(140, 0, 0.3, "sawtooth", 0.06); addPts(25, j.ext >= 1 ? "✅ Jet bridge docked at the L1 door (" + j.gate + ")" : "↩ Jet bridge parked (" + j.gate + ")"); } } }
      if (!V.mode && !V16.mode && S.phase === "play" && !S.fly) { const j = jbNear(); if (j) { nearB.style.display = "block"; nearB.textContent = j.tgt > 0.5 ? "🌉 Retract jet bridge " + j.gate : "🌉 Connect jet bridge " + j.gate; } else nearB.style.display = "none"; } else nearB.style.display = "none";
      if (V.mode === "deice") deiceStep(dt); else if (V.mode === "push") pushStep(dt); else if (V.mode === "bag") bagStep(dt); else if (V.mode === "bridge") bridgeStep(dt); else if (V.mode === "follow") followStep(dt); else if (V.mode === "spot") spotStep(dt); else if (V.mode === "arr") arrStep(dt);
      else if (V.mode === "radar") { rT -= dt; if (rT <= 0) { rT = 0.06; drawRad(); renderCard(false); } }
      if (V.mode === "cabin" && V.seat) { S.x = V.seat.x; S.y = V.seat.y - 1.62; S.z = V.seat.z; }
      if (V16.mode === "plane" && V16.PL.cam === 1) updCk();
      const P = PRESETS[S.preset]; if (P.volc) { for (let i = 0; i < 3; i++) if (emb.length < 90) emb.push({ x: VOL.x + (Math.random() - 0.5) * 60, y: 320, z: VOL.z + (Math.random() - 0.5) * 60, vx: (Math.random() - 0.5) * 40, vy: 60 + Math.random() * 90, vz: (Math.random() - 0.5) * 40, t: 0 }); for (let i = emb.length - 1; i >= 0; i--) { const e = emb[i]; e.t += dt; e.vy -= 30 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; if (e.y < 0 || e.t > 7) emb.splice(i, 1); } } else if (emb.length) emb.length = 0;
    };
    V.dyn = (dyn) => {
      for (const t of TR.list) dyn.push({ i: t.idx, m: mC(mT(t.x, t.y, t.z), mRY(t.h), mRX(t.pitch)) });
      if (V.mode === "push" || (PB.ph !== "drive" && PB.ph !== "done" && false)) dyn.push({ i: 0, m: mC(mT(PB.cx, 0, PB.cz), mRY(PB.ph2)) });
      if (V.mode === "arr" && AR.step === 1) dyn.push({ i: 1, m: mC(mT(AR.px, AR.py, AR.pz), mRY(Math.PI), mRX(AR.py > 0 ? 0.04 : 0)) });
    };
    const near = (x, z, R2) => S.fly ? Math.hypot(x - S.x, z - S.z) < R2 * 4 : Math.hypot(x - S.x, z - S.z) < R2;
    V.draw = (draw) => {
      for (const j of JB) { if (!near(j.x, j.z, 140)) continue; const m = mC(mT(j.x, j.y, j.z), mRY(j.rot), mT(0, 0, (1 - j.ext) * 3.0)); draw(M.jb, m); const mv = Math.abs(j.tgt - j.ext) > 0.001; draw(M.c8, mC(m, mT(0, 3.0, -1.5), mS(0.35, 0.3, 0.35)), mv && Math.sin(S.t * 12) > 0 ? [1, 0.6, 0.05, 0.6] : [0.45, 0.28, 0.05, 0]); }
      if (near(BUSF.x, BUSF.z, 260)) { let bx = BUSF.x; if (BUSF.go) { const t = S.t - BUSF.go; bx -= Math.max(0, t - 2) * Math.max(0, t - 2) * 1.2; if (t > 40) BUSF.go = 0; } const m = mC(mT(bx, 0, BUSF.z), mRY(BUSF.h)); draw(M.flybus.body, m); M.flybus.m = m; }
      if (V.mode === "deice") { const f = fwd(DI.h); const m = mC(mT(DI.x, 0, DI.z), mRY(DI.h)); draw(M.deice, m); const P0 = DI.P0, tip = DI.tip; if (P0 && tip) { const L = 8.5; draw(M.c1, mC(mT(P0[0], P0[1], P0[2]), mRY(DI.h + DI.by), mRX(DI.be), mT(0, 0, -L / 2), mS(0.32, 0.32, L)), [0.92, 0.92, 0.92, 0]); draw(M.basket, mC(mT(tip[0], tip[1] - 0.2, tip[2]), mRY(DI.h + DI.by))); }
        const col = DI.fluid ? [0.2, 1.0, 0.35, 0.4] : [1.0, 0.5, 0.08, 0.4]; for (const d of spray) draw(M.c8, mC(mT(d.x, d.y, d.z), mS(0.28, 0.28, 0.28)), col);
        for (const p of DI.ice) { if (p.hp <= 0) continue; const k = 0.35 + 0.65 * p.hp / 26; draw(M.c1, mC(mT(DP.x + p.x, p.y + 0.04, DP.z + p.z), mS(p.fin ? p.sx : p.sx * k, p.fin ? p.sy * k : p.sy, p.sz * k)), [0.9, 0.97, 1.0, 0.15]); } void f; }
      if (V.mode === "push") { draw(M.tug, mC(mT(PB.tx, 0, PB.tz), mRY(PB.th))); if (PB.ph === "tow") { const n = pbNose(); const f = fwd(PB.th); const hx = PB.tx + f[0] * 2.6, hz = PB.tz + f[1] * 2.6; const L = Math.hypot(n[0] - hx, n[1] - hz); draw(M.c0, mC(mT((n[0] + hx) / 2, 0.55, (n[1] + hz) / 2), mRY(Math.atan2(-(n[0] - hx), -(n[1] - hz))), mS(0.18, 0.18, L)), [0.95, 0.75, 0.1, 0]); }
        for (let x = 200; x < 370; x += 6) draw(M.c8, mC(mT(x, 0.06, LINE_Z), mS(3.2, 0.04, 0.45)), pbAligned() ? [0.2, 1, 0.4, 0.3] : [1, 0.85, 0.1, 0.2]); draw(M.arrow, mC(mT(280, 14 + Math.sin(S.t * 3), LINE_Z), mS(2.2, 2.2, 2.2)), [0.2, 1, 0.4, 0.4]); }
      if (V.mode === "bag" || near(255, -142, 60)) { const A = BL.a, B2 = BL.b; if (V.mode === "bag" && bg.ph === "load") for (const b of bg.bags) { const u = b.u; draw(M.bag, mC(mT(B2[0] + (A[0] - B2[0]) * u, B2[1] + (A[1] - B2[1]) * u + 0.15, -142), mRY(Math.PI / 2), mRZ(0.24)), [b.c[0], b.c[1], b.c[2], 0]); } }
      if (V.mode === "arr") { const tg = arrTarget(); if (tg && AR.step !== 4) draw(M.arrow, mC(mT(tg[0], tg[1] + 2.6 + Math.sin(S.t * 4) * 0.25, tg[2]), mRY(S.t * 2), mS(0.5, 0.5, 0.5)), [1, 0.85, 0.1, 0.5]);
        if (AR.step === 4) { const b = arrBag(); draw(M.bag, mC(mT(b[0], b[1], b[2]), mRY(S.t * 0.6), mS(1.15, 1.15, 1.15)), [1, 0.25, 0.65, 0.35 + 0.3 * Math.sin(S.t * 6)]); draw(M.c8, mC(mT(b[0], b[1] + 0.58, b[2]), mS(0.5, 0.06, 0.1)), [1, 0.9, 0.1, 0.4]); draw(M.arrow, mC(mT(b[0], b[1] + 1.0 + Math.sin(S.t * 5) * 0.15, b[2]), mS(0.35, 0.35, 0.35)), [1, 0.3, 0.7, 0.6]); } }
      const P = PRESETS[S.preset]; if (P.volc) { draw(M.vol, mT(VOL.x, 0, VOL.z)); for (const e of emb) { const s = 14 + (e.t < 2 ? 10 : 0); draw(M.c8, mC(mT(e.x, e.y, e.z), mS(s, s, s)), e.t < 2.5 ? [1, 0.75, 0.2, 0.9] : [1, 0.35, 0.05, 0.4]); } }
      if (!S.fly && Math.abs(S.y - L2) < 1.5 && Math.hypot(S.x + 70, S.z + 41) < 30) for (let i = 0; i < 10; i++) { const ph = (S.t * 1.3 + i * 0.29) % 1; const sz = (1 - ph) * 0.32 + 0.06; draw(M.c8, mC(mT(-79.2 + Math.sin(i * 3.1) * 0.08, L2 + 0.5 + ph * 0.7, -41.5 + Math.sin(i * 1.9 + S.t * 2) * 1.1), mRY(i + S.t), mS(sz, sz * 1.5, sz)), i % 3 ? [1, 0.45, 0.08, 0.5] : [1, 0.85, 0.3, 0.6]); }
    };
    V.drawAlpha = (draw) => { if (M.flybus.m) { gl.bindTexture(gl.TEXTURE_2D, M.flybus.dec.tex); draw(M.flybus.dec, M.flybus.m); M.flybus.m = null; } };
    // seated passengers in the cabin and guests in the Saga lounge
    { const qr = rnd(1717); for (const [sx, sz] of (w.cab17 || [])) { if (qr() > 0.42) continue; const p = mkP(CB.x + sx, CB.y + 0.1, CB.z + sz + 0.02, 1); p.ry = Math.PI; p.bag = null; } for (const [cx, cz, ry] of (w.saga17 || [])) { if (qr() > 0.5) continue; const p = mkP(cx, L2 + 0.02, cz, 1); p.ry = ry + Math.PI; p.bag = null; } }
    V.enter = enter; V.leave = leave; V.setSky = setSky; V.skyLook = skyLook; V.TR = TR; V.JB = JB; V.DI = DI; V.PB = PB; V.AR = AR; V.bg = () => bg; V.arrGo = arrGo; V.arrGrab = arrGrab; V.pbConnect = pbConnect; V.pbDisconnect = pbDisconnect; V.jbToggle = jbToggle; V.selRadar = (id) => { rsel = id; renderCard(true); }; V.arrBag = arrBag; V.proj = proj;
    return V;
  })();


  // ===================== v18: clean HUD drawer, Komur apron-bus drop-off with walking arrivals =====================
  const V18 = (() => {
    const V = {};
    const mkM = (f) => { const m = new MB(); f(m); return mkMesh(gl, m); };
    const doorM = mkM(m => { m.box(-0.02, 0.35, 0, 0.02, 2.6, 0.95, hex("#26323f"), 1); m.box(-0.03, 2.6, 0, 0.03, 2.68, 0.95, hex("#d9dde2"), 1); });
    try {
      const css = document.createElement("style");
      css.textContent = [
        ".kef .glass{background:rgba(14,22,44,.4)}",
        ".kef .side{gap:6px!important}",
        ".kef .side .ib.v18p{width:auto!important;height:38px!important;padding:0 12px 0 10px!important;border-radius:19px!important;font-size:16px!important;gap:5px}",
        ".kef .side .ib.v18p::after{content:attr(data-l);font-size:12.5px;font-weight:700;letter-spacing:.2px;color:#fff}",
        ".kef .v18drawer{position:absolute;left:10px;right:10px;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 50px);padding:10px;z-index:40;pointer-events:auto}",
        ".kef .v18dh{font:700 11px system-ui,sans-serif;opacity:.7;margin:0 2px 8px;color:#fff;text-transform:uppercase;letter-spacing:.8px}",
        ".kef .v18dg{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}",
        ".kef .v18cell{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 2px;border-radius:12px;background:rgba(255,255,255,.07);color:#fff;font:600 10.5px system-ui,sans-serif;text-align:center;cursor:pointer}",
        ".kef .v18cell .ib{width:36px!important;height:36px!important}",
        ".kef .compass{opacity:.7}",
        ".kef .hint{display:none!important}"
      ].join("\n");
      document.head.appendChild(css);
      const kids = Array.from(side.children);
      const bPlay = kids.find(b => b.classList.contains("play"));
      const bJump = mkIB("📍", "Jump to…", () => jumpMenu());
      const drawer = el("div", "v18drawer glass"); drawer.style.display = "none"; root.appendChild(drawer);
      drawer.appendChild(el("div", "v18dh", "More tools")); const grid = el("div", "v18dg"); drawer.appendChild(grid);
      const close = () => { drawer.style.display = "none"; bMore.classList.remove("on"); };
      const bMore = mkIB("⚙️", "More", () => { const open = drawer.style.display === "none"; drawer.style.display = open ? "block" : "none"; bMore.classList.toggle("on", open); });
      for (const b of kids) { if (b === bPlay || b === bWx) continue; const c = el("div", "v18cell"); c.appendChild(b); c.appendChild(el("span", "", b.title || "")); c.addEventListener("click", (e) => { if (e.target !== b) b.click(); }); b.addEventListener("click", close); grid.appendChild(c); }
      const core = [bPlay, bJump, bWx, bMore].filter(Boolean); side.replaceChildren(...core);
      if (bPlay) bPlay.dataset.l = "Play"; bJump.dataset.l = "Jump"; bWx.dataset.l = "Sky"; bMore.dataset.l = "More"; for (const b of core) b.classList.add("v18p");
      root.addEventListener("pointerdown", (e) => { if (drawer.style.display !== "none" && !drawer.contains(e.target) && !bMore.contains(e.target)) close(); });
      V.drawer = drawer; V.more = bMore;
    } catch (e) { console.warn("v18 hud", e); }
    try { JUMPS.push(["🛬 Arrivals · Duty Free & belts", 50, 0, -16, -0.9, 0, 0], ["🚌 Komur bus drop-off", 64, 0.05, -67, 2.45, 0, 0], ["🚗 Car rental & Kaffitár", 52, 0, -4, -2.36, 0, 0]); } catch (e) { }
    // Komur drop-off: apron bus #2 (route 55,-57 → remote stands) pauses ~9 s with doors open and passengers walk into baggage reclaim
    const R1 = [[55, -57], [55, -120], [184, -120], [184, -144]]; let L1 = 0; for (let i = 0; i < R1.length - 1; i++) L1 += Math.hypot(R1[i + 1][0] - R1[i][0], R1[i + 1][1] - R1[i][1]);
    const PAL = [[0.12, 0.2, 0.45], [0.75, 0.12, 0.15], [0.15, 0.15, 0.17], [0.85, 0.6, 0.2], [0.2, 0.45, 0.3], [0.9, 0.9, 0.88], [0.45, 0.3, 0.6], [0.3, 0.55, 0.75]];
    const SK = [[0.95, 0.8, 0.68], [0.8, 0.6, 0.45], [0.55, 0.38, 0.28], [0.98, 0.85, 0.75]];
    const c4 = (c, f = 1) => [c[0] * f, c[1] * f, c[2] * f, 0];
    const person = (draw, x, z, hd, k, ph) => { const base = mC(mT(x, 0.05, z), mRY(hd), mS(0.96 + (k % 3) * 0.03, 0.96 + (k % 3) * 0.03, 0.96 + (k % 3) * 0.03)); const jc = PAL[k % 8], pc = PAL[(k * 3 + 2) % 8], sk = SK[k % 4]; const sw = Math.sin(ph) * 0.5;
      draw(PM.torso, base, c4(jc)); draw(PM.hips, base, c4(pc, 0.6)); if (k % 2) draw(PM.coat, base, c4(jc, 0.85)); draw(PM.head, base, c4(sk));
      if (k % 4 === 1) draw(PM.beanie, base, c4(PAL[(k + 5) % 8])); else draw(k % 3 ? PM.hair : PM.hairL, base, c4([0.15 + 0.1 * (k % 3), 0.1 + 0.05 * (k % 2), 0.06])); if (PM.scarf && k % 3 === 0) draw(PM.scarf, base, c4(PAL[(k + 1) % 8]));
      for (const s of [-1, 1]) { draw(PM.leg, mC(base, mT(s * 0.1, 0.86, 0), mRX(sw * s)), c4(pc, 0.6)); const am = mC(base, mT(s * 0.21, 1.4, 0), mRX(-sw * s * 0.7)); draw(PM.arm, am, c4(jc)); draw(PM.hand, am, c4(sk)); }
      if (k % 3 !== 2) draw(PM.bag, mC(base, mT(0.36, 0, 0.42), mRX(0.35)), c4(PAL[(k + 3) % 8])); else draw(PM.pack, base, c4(PAL[(k + 6) % 8])); };
    V.phase = () => { const per = 2 * L1 + 120; return ((S.t * 6.5 + 57) % per + per) % per; };
    V.draw = (draw) => {
      if (!S.fly && Math.hypot(S.x - 55, S.z - 52) > 150) return;
      const u = V.phase(); const ts = u / 6.5;
      if (u < 60) { const op = Math.max(0, Math.min(1, ts / 0.8, (60 - u) / 6.5 / 0.8)); for (const dz of [-55.85, -60.85]) draw(doorM, mC(mT(56.47, 0, dz), mRY(op * 1.4))); }
      for (let k = 0; k < 12; k++) { const tt = ts - (0.8 + k * 0.55); if (tt < 0) continue; const sp = 1.25 + (k % 3) * 0.12; let dl = tt * sp; const z0 = k % 2 ? -55.2 : -60.2; const lx = 55.2 - (k % 3) * 0.7;
        const pts = [[56.2, z0], [57.0, z0], [57.0, -50.7], [lx, -50.1], [lx, -46.5], [53 + (k % 4), -41.5]]; let x = 0, z = 0, hd = 0, done = true;
        for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (dl <= l) { const f = dl / l; x = a[0] + (b[0] - a[0]) * f; z = a[1] + (b[1] - a[1]) * f; hd = Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])); done = false; break; } dl -= l; }
        if (!done) person(draw, x, z, hd, k, tt * sp * 3.3); }
    };
    (window).V18 = V; return V;
  })();
  (window).__kef.V17 = V17;

  raf = requestAnimationFrame(frame);
  return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); if (siren) { try { siren.stop(); } catch (e) { /* */ } } try { if (ac) void ac.close(); } catch (e) { /* */ } host.replaceChildren(); };
}

;(window       ).startGame = startGame;
