/**
 * The theme switch as a pour (ThemeToggle.astro). A moka pot, or a milk jug
 * on the way back to the light theme, flies out of the toggle, tips over
 * and pours. The liquid falls under gravity, thins as it speeds up and
 * breaks into drops, splashes where it lands and fills the screen from the
 * bottom, its surface rippling out from the impact (a chain of springs).
 *
 * With `reveal` (Chromium on desktop) the rising liquid is the new theme
 * itself: a view transition clips the new page to it, and the pot, the
 * stream and the drops are drawn on a canvas that is a transition group of
 * its own, painted live above both pages. Otherwise (touch screens, where
 * view transitions over fixed layers stutter on iOS; WebKit, which doesn't
 * paint a group like that at all; browsers without view transitions) the
 * liquid is painted in the new theme's colour, the theme switches as soon
 * as it covers the screen, and the canvas fades out over the new page.
 */

export type Theme = 'light' | 'dark';

interface PourOptions {
  /** The toggle: the pot flies out of it */
  from: DOMRect;
  next: Theme;
  apply: (theme: Theme) => void;
  /** Reveal the new page under the liquid with a view transition */
  reveal: boolean;
}

interface Drop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  /** Still part of the unbroken stream: drawn joined to the drop before it */
  joined: boolean;
  /** Below this height the stream breaks into drops */
  breakAt: number;
  dead: boolean;
}

// Timeline, in seconds from the click
const END = 1.85;
const FLY_IN = 0.3;
const POUR_FROM = 0.34;
const POUR_TO = 1.26;
const LEAVE_FROM = 1.3;
const LEAVE_TO = 1.62;
const FILL_FROM = 0.74;
const FILL_TO = 1.76;
/** Physics substep: 240 Hz keeps the springs stable and the stream dense */
const STEP = 1 / 240;

const INK = '#2a1a12';
/** Vessel size against the page (design units are px at S = 1) */
const VESSEL = 1.35;
const LIQUID = {
  dark: { body: '#2a1d16', shine: 'rgba(255, 214, 170, 0.24)', foam: '#c98a4b' },
  light: { body: '#f6eedf', shine: 'rgba(255, 255, 255, 0.9)', foam: '#fffdf7' },
} as const;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (a: number, b: number, t: number) => {
  const p = clamp((t - a) / (b - a), 0, 1);
  return p * p * (3 - 2 * p);
};
const backOut = (p: number) => 1 + 2.6 * (p - 1) ** 3 + 1.6 * (p - 1) ** 2;
const inOutCubic = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);

// Vessels, drawn upright with the spout tip at the origin, pouring to the
// left. Built on first use: Path2D only exists in the browser.
let vessels: ReturnType<typeof buildVessels> | undefined;

function buildVessels() {
  // The glass jug of the Contact pour (Pour.astro), mirrored and enlarged
  const k = 1.7;
  const toJug = new DOMMatrix([-k, 0, 0, k, 100 * k, -57.5 * k]);
  const jug = new Path2D();
  jug.addPath(new Path2D('M58 60h37l5-2.5-3 6.5v44a8 8 0 0 1-8 8H66a8 8 0 0 1-8-8z'), toJug);
  const jugHandle = new Path2D();
  jugHandle.addPath(new Path2D('M58 68h-6a7 7 0 0 0-7 7v14a7 7 0 0 0 7 7h6'), toJug);
  const jugGlint = new Path2D();
  jugGlint.addPath(new Path2D('M63.5 68v36'), toJug);
  return {
    moka: {
      upper: new Path2D('M16 6H66L58 50H24L20 18L0 0Z'),
      upperShade: new Path2D('M41 6H66L58 50H41Z'),
      waist: new Path2D('M23 50H59V56H23Z'),
      lower: new Path2D('M22 56H60L70 100H12Z'),
      lowerShade: new Path2D('M41 56H60L70 100H41Z'),
      lid: new Path2D('M16 6Q41 -5 66 6Z'),
      knob: new Path2D('M37.5 -8H44.5V0H37.5Z'),
      handle: new Path2D('M64 13L85 15.5L81.5 44L59 41.5'),
      facets: new Path2D('M41 7V50M41 56V100'),
      shine: new Path2D('M29 12L32.5 45M24 62L19 94'),
    },
    jug: { body: jug, handle: jugHandle, glint: jugGlint },
  };
}

function drawMoka(ctx: CanvasRenderingContext2D) {
  const m = (vessels ??= buildVessels()).moka;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.stroke(m.handle);
  ctx.lineWidth = 2.2;
  ctx.fillStyle = '#d9d4cd';
  ctx.fill(m.lower);
  ctx.fillStyle = 'rgba(70, 48, 36, 0.2)';
  ctx.fill(m.lowerShade);
  ctx.stroke(m.lower);
  ctx.fillStyle = '#8f8981';
  ctx.fill(m.waist);
  ctx.stroke(m.waist);
  ctx.fillStyle = '#e0dbd4';
  ctx.fill(m.upper);
  ctx.fillStyle = 'rgba(70, 48, 36, 0.2)';
  ctx.fill(m.upperShade);
  ctx.stroke(m.upper);
  ctx.fillStyle = '#d2ccc4';
  ctx.fill(m.lid);
  ctx.stroke(m.lid);
  ctx.fillStyle = INK;
  ctx.fill(m.knob);
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(42, 26, 18, 0.35)';
  ctx.stroke(m.facets);
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.stroke(m.shine);
}

/** `full`: how full the jug is (0-1); `spoutY`: the spout tip, device px */
function drawJug(ctx: CanvasRenderingContext2D, full: number, spoutY: number) {
  const j = (vessels ??= buildVessels()).jug;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  // a pale halo, so the glass reads on the dark page it pours over
  ctx.strokeStyle = 'rgba(246, 238, 223, 0.85)';
  ctx.lineWidth = 7;
  ctx.stroke(j.body);
  ctx.stroke(j.handle);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.fill(j.body);
  // The milk stays level however the jug turns, and never above the spout
  ctx.save();
  ctx.clip(j.body);
  const level = ctx.getTransform().transformPoint(new DOMPoint(40, 4 + (1 - full) * 98));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#fffaf2';
  ctx.fillRect(-1e4, Math.max(level.y, spoutY), 2e4, 2e4);
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.stroke(j.body);
  ctx.stroke(j.handle);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = 2.4;
  ctx.stroke(j.glint);
}

export function pourTheme({ from, next, apply, reveal }: PourOptions): Promise<void> {
  const root = document.documentElement;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    apply(next);
    return Promise.resolve();
  }

  // The whole window, scrollbar included, like a view transition's snapshot
  const W = window.innerWidth;
  const H = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.className = 'theme-pour';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  canvas.style.height = `${H}px`;

  const S = clamp(Math.min(W, H) / 900, 0.62, 1.25);
  const g = 9 * H; // the stream falls most of the screen in about 0.4 s
  const liquid = LIQUID[next];
  const start = { x: from.left + from.width / 2, y: from.top + from.height / 2 };
  const spot = { x: clamp(W * 0.6, 120 * S, W - 170 * S), y: clamp(H * 0.2, 140 * S, 250) };
  const r0 = 9 * S;

  // The surface: a chain of springs, one per column. A ripple crosses the
  // screen in under a second. Each column is also held to its rest height
  // firmly enough that the stream only dents the surface where it lands (a
  // soft hold bends the whole surface into a V, like a rope under a weight);
  // the first impact sends out the big wave.
  const M = Math.round(clamp(W / 18, 28, 100));
  const dx = W / (M - 1);
  const h = new Float32Array(M);
  const u = new Float32Array(M);
  const acc = new Float32Array(M);
  const C = (1.1 * (M - 1)) ** 2;
  const K = 160;
  const DAMP = 5;
  const IMPACT = 24 * S;
  let level = 0;
  let landed = false;

  let stream: Drop[] = [];
  let spray: Drop[] = [];

  const flow = (t: number) => smooth(POUR_FROM, POUR_FROM + 0.14, t) * (1 - smooth(POUR_TO - 0.16, POUR_TO, t));

  const pose = (t: number) => {
    // Flies out of the toggle on a small arc, popping to full size...
    const p = clamp(t / FLY_IN, 0, 1);
    const e = 1 - (1 - p) ** 3;
    let x = start.x + (spot.x - start.x) * e;
    let y = start.y + (spot.y - start.y) * e - Math.sin(Math.PI * p) * 36 * S;
    let scale = 0.3 + 0.7 * backOut(p);
    let alpha = clamp(t / 0.08, 0, 1);
    // ...tips over on a damped spring, a little further as it empties...
    const tip = 1 + 0.2 * smooth(POUR_FROM, POUR_TO, t);
    const s = Math.max(0, t - 0.08);
    let angle = tip * (1 - Math.exp(-7 * s) * Math.cos(10 * s));
    y += Math.sin(t * 17) * 1.2 * S * flow(t);
    // ...then rights itself and leaves for the corner it came from
    if (t > LEAVE_FROM) {
      const q = clamp((t - LEAVE_FROM) / (LEAVE_TO - LEAVE_FROM), 0, 1);
      const pull = q * q * q;
      angle = angle * (1 - smooth(0, 0.55, q)) - 0.25 * smooth(0.2, 1, q);
      x += (W + 160 * S - x) * pull;
      y += (-170 * S - y) * pull;
      scale *= 1 - 0.25 * q;
      alpha *= 1 - smooth(0.55, 1, q);
    }
    return { x, y, angle, scale, alpha };
  };

  const surfaceAt = (x: number) => {
    const c = clamp(x / dx, 0, M - 1);
    const i = Math.min(M - 2, Math.floor(c));
    const a = h[i] ?? 0;
    const b = h[i + 1] ?? a;
    return H - level - (a + (b - a) * (c - i));
  };

  // Something lands: the surface dips under it, and the dip travels
  const kick = (x: number, dv: number, spread = 1.5) => {
    const c = x / dx;
    const i0 = Math.round(c);
    const reach = Math.ceil(spread * 1.6);
    for (let i = i0 - reach; i <= i0 + reach; i++) {
      if (i < 0 || i >= M) continue;
      u[i] = (u[i] ?? 0) + dv * Math.exp(-((i - c) ** 2) / spread);
    }
  };

  const land = (d: Drop, splash: boolean) => {
    d.dead = true;
    kick(d.x, (-IMPACT * (d.r / r0) ** 2 * Math.min(d.vy, 4000)) / 1000);
    if (!splash) return;
    if (!landed) {
      landed = true;
      kick(d.x, -420 * S, 3);
    }
    // The first drops hit the bottom of the screen hard; later ones the liquid
    const shallow = level < 40 * S;
    if (Math.random() > (shallow ? 0.85 : 0.42)) return;
    const n = (shallow ? 2 : 1) + Math.floor(Math.random() * 2);
    for (let k = 0; k < n; k++) {
      const up = shallow ? 380 + Math.random() * 620 : 240 + Math.random() * 420;
      spray.push({
        x: d.x,
        y: surfaceAt(d.x) - 1,
        vx: (Math.random() - 0.5) * 2 * (shallow ? 520 : 360) * S,
        vy: -up * S,
        r: (1.2 + Math.random() * 2.4) * S,
        joined: false,
        breakAt: 0,
        dead: false,
      });
    }
  };

  const step = (t: number) => {
    level = H * 1.14 * inOutCubic(clamp((t - FILL_FROM) / (FILL_TO - FILL_FROM), 0, 1));

    // Pour: the liquid leaves the spout along it, gently
    const f = flow(t);
    if (f > 0.02) {
      const P = pose(t);
      const a = -P.angle;
      const speed = (170 + 90 * f) * S;
      // the whole stream sways a little (a hand holds the pot); drops leave
      // with nearly the same speed, or the stream would zigzag
      const sway = Math.sin(t * 9.5) * 9 * S;
      stream.push({
        x: P.x,
        y: P.y,
        vx: (-0.944 * Math.cos(a) + 0.33 * Math.sin(a)) * speed + sway + (Math.random() - 0.5) * 3 * S,
        vy: (-0.944 * Math.sin(a) - 0.33 * Math.cos(a)) * speed + (Math.random() - 0.5) * 3 * S,
        r: r0 * (0.35 + 0.65 * f),
        joined: true,
        breakAt: P.y + (0.78 + 0.17 * Math.random()) * (H - P.y),
        dead: false,
      });
    }

    // (drops that have landed stay listed until the frame ends: skip them)
    for (const d of stream) {
      if (d.dead) continue;
      d.vy += g * STEP;
      d.x += d.vx * STEP;
      d.y += d.vy * STEP;
      if (d.joined && d.y > d.breakAt && Math.random() < 0.05) d.joined = false;
      if (d.y >= surfaceAt(d.x)) land(d, true);
    }
    for (const d of spray) {
      if (d.dead) continue;
      d.vy += g * STEP;
      d.x += d.vx * STEP;
      d.y += d.vy * STEP;
      if (d.vy > 0 && d.y >= surfaceAt(d.x)) land(d, false);
      else if (d.x < -20 || d.x > W + 20) d.dead = true;
    }

    // Springs, semi-implicit Euler: each column is pulled towards its
    // neighbours and its rest height; the ends reflect
    for (let i = 0; i < M; i++) {
      const hi = h[i] ?? 0;
      const left = h[i - 1] ?? hi;
      const right = h[i + 1] ?? hi;
      acc[i] = C * (left + right - 2 * hi) - K * hi - DAMP * (u[i] ?? 0);
    }
    for (let i = 0; i < M; i++) {
      const v = (u[i] ?? 0) + (acc[i] ?? 0) * STEP;
      u[i] = v;
      h[i] = (h[i] ?? 0) + v * STEP;
    }
  };

  const tracePool = () => {
    ctx.beginPath();
    for (let i = 0; i < M; i++) {
      const y = H - level - (h[i] ?? 0);
      if (i === 0) ctx.moveTo(0, y);
      else ctx.lineTo(i * dx, y);
    }
  };

  const draw = (t: number) => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // The pool: painted here, or the new page itself (clipped) when revealed
    if (level > 0 && !reveal) {
      tracePool();
      ctx.lineTo(W, H + 10);
      ctx.lineTo(0, H + 10);
      ctx.closePath();
      ctx.fillStyle = liquid.body;
      ctx.fill();
    }
    if (level > 0 && level < H * 1.1) {
      tracePool();
      ctx.strokeStyle = liquid.foam;
      ctx.globalAlpha = 0.9;
      ctx.lineWidth = 3 * S;
      ctx.stroke();
      ctx.translate(0, 5 * S);
      ctx.globalAlpha = 0.18;
      ctx.lineWidth = 9 * S;
      ctx.stroke();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
    }

    // The stream thins as it speeds up (the flow is the same all the way
    // down), joined drop to drop until it breaks up
    ctx.strokeStyle = liquid.body;
    ctx.fillStyle = liquid.body;
    const width = (d: Drop) => d.r * clamp(Math.sqrt((200 * S) / Math.hypot(d.vx, d.vy)), 0.55, 1);
    let prev: Drop | undefined;
    for (const d of stream) {
      const w = width(d);
      if (prev?.joined && d.joined) {
        ctx.lineWidth = w + width(prev);
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(d.x, d.y);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(d.x, d.y, w, 0, Math.PI * 2);
        ctx.fill();
      }
      prev = d;
    }
    // light down one side of the stream, so it reads as round
    ctx.strokeStyle = liquid.shine;
    prev = undefined;
    for (const d of stream) {
      if (prev?.joined && d.joined) {
        const w = width(d);
        ctx.lineWidth = w * 0.5;
        ctx.beginPath();
        ctx.moveTo(prev.x - w * 0.35, prev.y);
        ctx.lineTo(d.x - w * 0.35, d.y);
        ctx.stroke();
      }
      prev = d;
    }
    for (const d of spray) {
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // The vessel, over the start of its stream
    const P = pose(t);
    if (P.alpha > 0.01) {
      ctx.globalAlpha = P.alpha;
      ctx.translate(P.x, P.y);
      ctx.rotate(-P.angle);
      ctx.scale(S * VESSEL * P.scale, S * VESSEL * P.scale);
      if (next === 'dark') drawMoka(ctx);
      else drawJug(ctx, 0.85 - 0.6 * smooth(POUR_FROM, POUR_TO, t), P.y * dpr + 2 * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
    }
  };

  // Every column of the surface is above the top of the screen
  const covered = () => h.every((dh) => H - level - dh < -1);

  const poolClip = () => {
    const points: string[] = [];
    for (let i = 0; i < M; i++) {
      const y = H - level - (h[i] ?? 0);
      points.push(`${((i * dx * 100) / W).toFixed(2)}% ${((y * 100) / H).toFixed(2)}%`);
    }
    return `polygon(${points.join(',')},100% 120%,0% 120%)`;
  };

  // Runs the pour from its first frame; resolves when the last one is drawn
  const run = (onFrame: (t: number) => boolean) =>
    new Promise<void>((done) => {
      let t0 = 0;
      let simulated = 0;
      const frame = (now: number) => {
        t0 ||= now;
        const t = Math.min(END, (now - t0) / 1000);
        while (simulated + STEP <= t) {
          step(simulated);
          simulated += STEP;
        }
        stream = stream.filter((d) => !d.dead);
        spray = spray.filter((d) => !d.dead);
        draw(t);
        if (onFrame(t) && t < END) requestAnimationFrame(frame);
        else done();
      };
      requestAnimationFrame(frame);
    });

  if (reveal && document.startViewTransition) {
    canvas.style.setProperty('view-transition-name', 'theme-pour');
    root.classList.add('theme-vt');
    const transition = document.startViewTransition(() => {
      apply(next);
      document.body.append(canvas);
    });
    const cleanUp = () => {
      canvas.remove();
      root.classList.remove('theme-vt');
    };
    return transition.ready.then(
      () => {
        // The new page, clipped to the liquid; this animation also sets how
        // long the transition lasts
        const hidden = { clipPath: 'inset(100% 0 0 0)' };
        const clip = root.animate([hidden, hidden], {
          duration: END * 1000,
          fill: 'both',
          pseudoElement: '::view-transition-new(root)',
        });
        const effect = clip.effect as KeyframeEffect | null;
        return run(() => {
          const shape = { clipPath: poolClip() };
          effect?.setKeyframes([shape, shape]);
          return true;
        }).then(() => transition.finished.then(cleanUp, cleanUp));
      },
      // skipped (the page went hidden, say): the theme has changed anyway
      cleanUp
    );
  }

  // Painted liquid: the theme changes under it as soon as it covers the screen
  document.body.append(canvas);
  return run(() => !covered()).then(
    () =>
      new Promise<void>((done) => {
        apply(next);
        canvas.style.transition = 'opacity 320ms ease';
        canvas.style.opacity = '0';
        window.setTimeout(() => {
          canvas.remove();
          done();
        }, 340);
      })
  );
}
