const n=document.getElementById("smoke"),v=window.matchMedia("(prefers-reduced-motion: reduce)"),G=window.matchMedia("(hover: none)"),Z=navigator.userAgentData?.mobile??/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent),$=`
    attribute vec2 p;
    void main() { gl_Position = vec4(p, 0.0, 1.0); }
  `,ee=`
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    uniform vec2  u_res;
    uniform float u_time;
    uniform float u_dark;
    uniform float u_lift;
    uniform vec2  u_mouse;
    uniform float u_push;
    uniform float u_sun;
    uniform float u_glow;

    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }

    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                 mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
    }

    float fbm(vec2 p) {
      float v = 0.0, a = 0.5;
      for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
      return v;
    }

    // 1 inside a band of half-width w around c, soft edges
    float shaft(float x, float c, float w) { return 1.0 - smoothstep(w * 0.2, w, abs(x - c)); }

    // Light theme: low morning sun through a window up and to the right; its
    // parallel shafts cross the whole hero diagonally, with the panes' soft
    // shadows between them, and swing into place as u_sun rises. Dark theme:
    // a warm lamp hanging above the photo.
    // x: how lit the point is; y: how far the light reaches there.
    vec2 windowLight(vec2 P, float aspect) {
      float swing = (1.0 - u_sun) * 0.45;
      vec2 dir = normalize(vec2(-1.0, -0.72 - swing));
      vec2 nrm = vec2(-dir.y, dir.x);
      vec2 d = P - vec2(aspect + 0.1, 1.15);
      float across = dot(d, nrm);
      float along = dot(d, dir);
      float drift = 0.012 * sin(u_time * 0.21);
      float sun = shaft(across, -0.36 + drift, 0.07) * 0.8
                + shaft(across, -0.17 + drift, 0.09)
                + shaft(across, 0.01 + drift, 0.06) * 0.9
                + shaft(across, 0.17 + drift, 0.1)
                + shaft(across, 0.36 + drift, 0.055) * 0.75;
      float reach = smoothstep(-0.05, 0.35, along) * (1.0 - smoothstep(0.9, 2.3, along))
                  * (1.0 - smoothstep(0.38, 0.58, abs(across)));
      vec2 L = P - vec2(aspect * 0.72, 1.1);
      float cone = (1.0 - smoothstep(0.12, 0.55, abs(atan(L.x, -L.y)))) * (1.0 - smoothstep(0.15, 1.5, length(L)));
      float pool = 1.0 - smoothstep(0.2, 1.7, length(L));
      return mix(vec2(min(sun, 1.0) * reach, reach), vec2(cone, pool), u_dark);
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / u_res.xy;
      // u_lift (touch screens only): the bottom share of the layer that fades
      // to nothing, so the page meets Safari's bottom bar in its flat colour.
      // The picture is drawn above the fade, thick smoke included.
      float fade = u_lift > 0.0 ? smoothstep(0.0, u_lift, uv.y) : 1.0;
      uv.y = (uv.y - u_lift) / (1.0 - u_lift);
      vec2 uv0 = uv;
      float pa = u_res.x / (u_res.y * (1.0 - u_lift));

      // Mouse only: sample the field nearer the pointer, so the smoke around
      // it is pushed outward, and thin it there (u_push eases in and out)
      float aspect = u_res.x / u_res.y;
      vec2 toM = (uv - u_mouse) * vec2(aspect, 1.0);
      float near = u_push * exp(-dot(toM, toM) * 22.0);
      uv -= toM / (length(toM) + 0.001) / vec2(aspect, 1.0) * near * 0.08;

      vec2 p  = uv * vec2(u_res.x / (u_res.y * (1.0 - u_lift)), 1.0) * 1.6;
      float t = u_time * 0.035;

      // Smoke rises: the whole field drifts up, and a slow warp curls it
      vec2 rise = vec2(0.0, -t * 1.6);
      vec2 q = vec2(fbm(p + rise), fbm(p + rise + vec2(5.2, 1.3)));
      vec2 r = vec2(fbm(p + 2.2 * q + vec2(1.7, 9.2) + vec2(0.15 * t, 0.0)),
                    fbm(p + 2.2 * q + vec2(8.3, 2.8) - vec2(0.12 * t, 0.0)));
      float f = fbm(p + 1.8 * r + rise);

      // Light: roasted coffee into caramel (dark enough to read on cream).
      // Dark: caramel into foam.
      vec3 a1 = mix(vec3(0.549, 0.341, 0.188), vec3(0.878, 0.663, 0.427), u_dark);
      vec3 a2 = mix(vec3(0.800, 0.620, 0.431), vec3(0.953, 0.906, 0.843), u_dark);
      vec3 col = mix(a1, a2, smoothstep(0.35, 0.8, r.y));

      // Soft wisps only: wide smoothstep, no hard edges
      float wisp = smoothstep(0.42, 0.85, f);

      // Thicker toward the bottom and the sides, lighter where the text sits
      float base  = mix(1.0, 0.55, clamp(uv.y, 0.0, 1.0));
      float sides = mix(0.65, 1.0, smoothstep(0.15, 0.55, abs(uv.x - 0.5)));
      float strength = mix(0.42, 0.32, u_dark);
      float alpha = clamp(wisp * base * sides * strength, 0.0, 1.0) * fade * (1.0 - 0.6 * near);

      // Window light: steam inside a shaft glows, lighter, warmer and a
      // little denser. It breathes very slowly, like clouds passing.
      vec2 light = windowLight(vec2(uv0.x * pa, uv0.y), pa);
      float room = u_sun * u_glow * (0.86 + 0.14 * sin(u_time * 0.31));
      float lit = light.x * room;
      col = mix(col, mix(vec3(0.97, 0.75, 0.38), vec3(0.99, 0.86, 0.64), u_dark), lit * 0.55);
      alpha = min(1.0, alpha * (1.0 + lit * mix(0.6, 0.9, u_dark)));

      // The air itself, under the steam. Light theme: the panes' soft
      // shadows between the shafts and a golden tint inside them. Dark
      // theme: a warm pool of light under the lamp.
      float reach = light.y * room * fade;
      float shadeA = reach * (1.0 - light.x) * 0.12 * (1.0 - u_dark);
      float sunA = reach * light.x * mix(0.12, 0.14, u_dark);
      vec3 air = vec3(0.36, 0.22, 0.13) * shadeA + mix(vec3(0.95, 0.72, 0.34), vec3(0.88, 0.66, 0.43), u_dark) * sunA;
      gl_FragColor = vec4(col * alpha + air * (1.0 - alpha), alpha + (shadeA + sunA) * (1.0 - alpha));
    }
  `;function N(e,o,m){const r=e.createShader(o);return e.shaderSource(r,m),e.compileShader(r),r}function O(){if(!n)return;const e=n.getContext("webgl",{alpha:!0,antialias:!1,premultipliedAlpha:!0,powerPreference:"low-power"})||n.getContext("experimental-webgl");if(!e)return;const o=e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT);if(!o||o.precision===0)return;const m=N(e,e.VERTEX_SHADER,$),r=N(e,e.FRAGMENT_SHADER,ee),s=e.createProgram();e.attachShader(s,m),e.attachShader(s,r),e.linkProgram(s);const p=e.getExtension("KHR_parallel_shader_compile"),w=()=>{if(p&&!e.getProgramParameter(s,p.COMPLETION_STATUS_KHR)){requestAnimationFrame(w);return}if(!e.getProgramParameter(s,e.LINK_STATUS)){console.warn("[smoke] shader failed:",e.getShaderInfoLog(r)||e.getShaderInfoLog(m)||e.getProgramInfoLog(s));return}te(e,s)};w()}function te(e,o){if(!n)return;e.useProgram(o);const m=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,m),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);const r=e.getAttribLocation(o,"p");e.enableVertexAttribArray(r),e.vertexAttribPointer(r,2,e.FLOAT,!1,0,0);const s=e.getUniformLocation(o,"u_res"),p=e.getUniformLocation(o,"u_time"),w=e.getUniformLocation(o,"u_dark"),Y=e.getUniformLocation(o,"u_lift"),z=e.getUniformLocation(o,"u_mouse"),B=e.getUniformLocation(o,"u_push"),W=e.getUniformLocation(o,"u_sun"),K=e.getUniformLocation(o,"u_glow"),k=()=>e.uniform1f(w,document.documentElement.dataset.theme==="dark"?1:0);k();const S=.35,M=()=>{const t=Math.max(1,Math.round(n.clientWidth*S)),i=Math.max(1,Math.round(n.clientHeight*S));return n.width===t&&n.height===i?!1:(n.width=t,n.height=i,e.viewport(0,0,t,i),e.uniform2f(s,t,i),e.uniform1f(Y,G.matches?Math.min(.5,160/n.clientHeight):0),!0)},g=()=>v.matches||G.matches||Z;let _=40;const x=t=>{_=t,e.uniform1f(p,t),e.drawArrays(e.TRIANGLES,0,3)},P=1800,V=performance.now(),L=t=>1-Math.pow(1-Math.min(1,Math.max(0,t)),3),T=()=>1-Math.min(1,Math.max(0,(window.scrollY/window.innerHeight-.35)/.65)),R=(t,i)=>{e.uniform1f(W,t),e.uniform1f(K,i)},c={sun:0,glow:1};let A=0;const d=(t,i,l)=>{cancelAnimationFrame(A);const f={...c},J=performance.now(),C=_,D=Q=>{const y=l>0&&!v.matches?Math.min(1,(Q-J)/l):1;c.sun=f.sun+(t-f.sun)*L(y),c.glow=f.glow+(i-f.glow)*L(y),R(c.sun,c.glow),x(v.matches?C:C+y*l/2e3),A=y<1?requestAnimationFrame(D):0};A=requestAnimationFrame(D)};let u=T()<.5;window.addEventListener("scroll",()=>{g()&&(A&&c.sun<1&&d(1,u?0:1,0),!u&&window.scrollY>window.innerHeight*.8?(u=!0,d(1,0,400)):u&&window.scrollY<window.innerHeight*.4&&(u=!1,d(1,1,400)))},{passive:!0});const X=window.matchMedia("(hover: hover) and (pointer: fine)"),a={x:.5,y:.5,tx:.5,ty:.5,push:0,target:0,moved:0};window.addEventListener("pointermove",t=>{t.pointerType!=="mouse"||!X.matches||(a.tx=t.clientX/window.innerWidth,a.ty=1-t.clientY/window.innerHeight,a.target=1,a.moved=performance.now())},{passive:!0}),document.addEventListener("pointerout",t=>{t.relatedTarget||(a.target=0)});let h=0,F=performance.now()-4e4,E=0;const I=t=>{t-a.moved>1800&&(a.target=0),a.x+=(a.tx-a.x)*.08,a.y+=(a.ty-a.y)*.08,a.push+=(a.target-a.push)*(a.target>a.push?.06:.025),e.uniform2f(z,a.x,a.y),e.uniform1f(B,a.push),R(L((t-V)/P),T()),x((t-F)/1e3),h=requestAnimationFrame(I)},j=()=>{h||g()||(E&&(F+=performance.now()-E),h=requestAnimationFrame(I))},H=()=>{h&&(cancelAnimationFrame(h),h=0,E=performance.now())};let q=!1;const b=()=>!q&&!document.hidden?j():H(),U=document.querySelectorAll("main > :not([data-band])");if(U.length&&"IntersectionObserver"in window){const t=new Set,i=new IntersectionObserver(l=>{for(const f of l)f.isIntersecting?t.add(f.target):t.delete(f.target);q=t.size===0,b()});U.forEach(l=>i.observe(l))}if(M(),window.addEventListener("resize",()=>{M()&&!h&&x(_)},{passive:!0}),document.addEventListener("visibilitychange",b),v.addEventListener("change",()=>{if(!g())return b();H(),d(1,u?0:1,0)}),window.addEventListener("themechange",()=>{k(),h||x(_)}),g()){c.glow=u?0:1;const t=v.matches||u?0:P;d(1,c.glow,t),t&&window.dispatchEvent(new Event("sunrise"))}else b(),window.dispatchEvent(new Event("sunrise"));n.classList.add("on")}const oe=()=>"requestIdleCallback"in window?requestIdleCallback(()=>O(),{timeout:1200}):setTimeout(O,300);requestAnimationFrame(()=>{const e=(document.getAnimations?.()??[]).filter(o=>o.animationName==="liquid-fill"&&o.timeline===document.timeline).map(o=>o.finished.catch(()=>{}));Promise.race([Promise.all(e),new Promise(o=>setTimeout(o,2500))]).then(oe)});
