(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.U = api;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeIn = t => t * t * t;
  const easeOutBack = t => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  function rotateCW(r, f) {
    return { rotSteps: ((r || 0) + 1) & 3, flipX: !!f };
  }

  function flipH(r, f) {
    return { rotSteps: (4 - ((r || 0) & 3)) & 3, flipX: !f };
  }

  function transformDir(vx0, vy0, flipX, rotSteps) {
    let vx = flipX ? -vx0 : vx0;
    let vy = vy0;
    const steps = (rotSteps || 0) & 3;
    for (let i = 0; i < steps; i++) {
      const nx = -vy;
      const ny = vx;
      vx = nx;
      vy = ny;
    }
    return [vx, vy];
  }

  function normRect(x0, y0, x1, y1) {
    const x = Math.min(x0, x1), y = Math.min(y0, y1);
    return { x, y, w: Math.abs(x1 - x0), h: Math.abs(y1 - y0) };
  }

  function expandRect(r, pad) {
    return { x: r.x - pad, y: r.y - pad, w: r.w + pad * 2, h: r.h + pad * 2 };
  }

  function contains(r, x, y) {
    return !!r && x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
  }

  function overlap(a, b) {
    const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
    const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
    return w > 0 && h > 0 ? w * h : 0;
  }

  function overlapRect(a, b) {
    const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y);
    const x2 = Math.min(a.x + a.w, b.x + b.w), y2 = Math.min(a.y + a.h, b.y + b.h);
    return x2 > x && y2 > y ? { x, y, w: x2 - x, h: y2 - y } : null;
  }

  function center(r) {
    return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function bezier(p0, p1, p2, t) {
    const u = 1 - t;
    return [
      u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
      u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]
    ];
  }

  function lerpRect(a, b, t) {
    return {
      x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t),
      w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t)
    };
  }

  function dist(x0, y0, x1, y1) {
    return Math.hypot(x1 - x0, y1 - y0);
  }

  class Runner {
    constructor() {
      this.q = [];
    }
    tween(ms, fn) {
      this.q.push({ k: 't', d: Math.max(1, ms), t: 0, fn });
      return this;
    }
    wait(fn) {
      this.q.push({ k: 'w', fn });
      return this;
    }
    call(fn) {
      this.q.push({ k: 'c', fn });
      return this;
    }
    update(dtMs) {
      let guard = 0;
      while (this.q.length && guard++ < 80) {
        const s = this.q[0];
        if (s.k === 'c') { this.q.shift(); s.fn(); continue; }
        if (s.k === 'w') {
          if (s.fn()) { this.q.shift(); continue; }
          break;
        }
        s.t += dtMs;
        const p = Math.min(1, s.t / s.d);
        s.fn(p);
        if (p >= 1) { this.q.shift(); continue; }
        break;
      }
    }
    get busy() { return this.q.length > 0; }
  }

  return {
    clamp, lerp, easeInOut, easeOut, easeIn, easeOutBack,
    rotateCW, flipH, transformDir,
    normRect, expandRect, contains, overlap, overlapRect,
    center, mulberry32, bezier, lerpRect, dist, Runner
  };
});
