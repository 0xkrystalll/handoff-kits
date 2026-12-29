// Turns a flat SVG path (24 x 24) into a rounded 3D surface cut into irregular shards.

export const DAMAGE_RANGE = 1.15; // the damage map covers -1.15..1.15 of a logo
const SIZE = 512;
const PAD = 26;

// Squared distance transform, one line at a time (Felzenszwalb and Huttenlocher).
function edt(grid) {
  const f = new Float64Array(SIZE), v = new Int32Array(SIZE), z = new Float64Array(SIZE + 1);
  const line = (start, step) => {
    for (let q = 0; q < SIZE; q++) f[q] = grid[start + q * step];
    let k = 0;
    v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (let q = 1; q < SIZE; q++) {
      let s;
      do {
        const r = v[k];
        s = (f[q] - f[r] + q * q - r * r) / (2 * (q - r));
      } while (s <= z[k] && --k > -1);
      v[++k] = q; z[k] = s; z[k + 1] = 1e20;
    }
    for (let q = 0, j = 0; q < SIZE; q++) {
      while (z[j + 1] < q) j++;
      grid[start + q * step] = f[v[j]] + (q - v[j]) ** 2;
    }
  };
  for (let x = 0; x < SIZE; x++) line(x, SIZE);
  for (let y = 0; y < SIZE; y++) line(y * SIZE, 1);
  return grid;
}

function boxBlur(src, r) {
  for (const [a, b] of [[1, SIZE], [SIZE, 1]]) {
    const out = new Float32Array(src.length);
    for (let i = 0; i < SIZE; i++) {
      let sum = 0;
      for (let k = -r; k < SIZE; k++) {
        if (k + r < SIZE) sum += src[i * b + (k + r) * a];
        if (k - r - 1 >= 0) sum -= src[i * b + (k - r - 1) * a];
        if (k >= 0) out[i * b + k * a] = sum / (2 * r + 1);
      }
    }
    src = out;
  }
  return src;
}

/** Vertices as position(3) normal(3) shard centre(3) random(4). */
export function buildLogo(path, cells) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const k = (SIZE - PAD * 2) / 24;
  ctx.setTransform(k, 0, 0, k, PAD, PAD);
  ctx.fill(new Path2D(path));
  const alpha = ctx.getImageData(0, 0, SIZE, SIZE).data;

  const inside = new Float64Array(SIZE * SIZE), outside = new Float64Array(SIZE * SIZE);
  for (let i = 0; i < inside.length; i++) {
    const on = alpha[i * 4 + 3] > 127;
    inside[i] = on ? 1e12 : 0;
    outside[i] = on ? 0 : 1e12;
  }
  edt(inside); edt(outside);
  let sdf = new Float32Array(inside.length);
  for (let i = 0; i < sdf.length; i++) sdf[i] = Math.sqrt(inside[i]) - Math.sqrt(outside[i]);
  sdf = boxBlur(sdf, 1);

  // Rounded profile: steep at the edge, flat in the middle.
  const round = 21, tall = .125;
  let height = new Float32Array(sdf.length);
  for (let i = 0; i < height.length; i++) {
    const t = Math.min(1, Math.max(0, sdf[i] / round));
    height[i] = Math.sqrt(1 - (1 - t) ** 2) * tall;
  }
  height = boxBlur(height, 2);

  const at = (map, x, y) => {
    x = Math.min(SIZE - 2, Math.max(0, x)); y = Math.min(SIZE - 2, Math.max(0, y));
    const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, i = yi * SIZE + xi;
    return (map[i] * (1 - fx) + map[i + 1] * fx) * (1 - fy) + (map[i + SIZE] * (1 - fx) + map[i + SIZE + 1] * fx) * fy;
  };
  const unit = (SIZE - PAD * 2) / 2; // pixels per logo unit; the logo spans -1..1

  // Shard seeds: jittered, with some areas finer than others.
  const seeds = [], B = 32, buckets = Array.from({ length: B * B }, () => []);
  for (let n = 0; n < 2600; n++) {
    const x = Math.random() * SIZE, y = Math.random() * SIZE;
    if (at(sdf, x, y) < -8 || Math.random() < .35 * (1 + Math.sin(x * .03) * Math.cos(y * .027))) continue;
    const seed = { x, y, r: [Math.random(), Math.random(), Math.random(), Math.random()], sum: [[0, 0, 0, 0], [0, 0, 0, 0]] };
    seeds.push(seed);
    buckets[((y / SIZE) * B | 0) * B + ((x / SIZE) * B | 0)].push(seed);
  }
  const nearest = (x, y) => {
    const bx = (x / SIZE) * B | 0, by = (y / SIZE) * B | 0;
    let best = null, d = 1e9;
    for (let r = 1; !best && r < B; r += 2) {
      for (let j = Math.max(0, by - r); j <= Math.min(B - 1, by + r); j++) for (let i = Math.max(0, bx - r); i <= Math.min(B - 1, bx + r); i++) {
        for (const s of buckets[j * B + i]) { const e = (s.x - x) ** 2 + (s.y - y) ** 2; if (e < d) { d = e; best = s; } }
      }
    }
    return best;
  };

  // Cover the logo with small triangles, cutting those that cross its outline.
  const step = SIZE / cells, triangles = [];
  const corner = (i, j) => { const x = i * step, y = j * step; return { x, y, s: at(sdf, x, y) }; };
  for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) {
    const a = corner(i, j), b = corner(i + 1, j), c = corner(i + 1, j + 1), d = corner(i, j + 1);
    for (const tri of (i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) {
      const poly = [];
      tri.forEach((p, n) => {
        const q = tri[(n + 1) % 3];
        if (p.s > 0) poly.push(p);
        if (p.s > 0 !== q.s > 0) { const t = p.s / (p.s - q.s); poly.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, s: 0 }); }
      });
      for (let n = 2; n < poly.length; n++) triangles.push([poly[0], poly[n - 1], poly[n]]);
    }
  }

  const out = new Float32Array(triangles.length * 6 * 13);
  const owners = triangles.map((t) => nearest((t[0].x + t[1].x + t[2].x) / 3, (t[0].y + t[1].y + t[2].y) / 3));
  const point = (p, side) => {
    const z = p.s === 0 ? 0 : at(height, p.x, p.y);
    const gx = (at(height, p.x + 1.5, p.y) - at(height, p.x - 1.5, p.y)) / 3 * unit, gy = (at(height, p.x, p.y + 1.5) - at(height, p.x, p.y - 1.5)) / 3 * unit;
    const l = Math.hypot(gx, gy, 1);
    return [(p.x - SIZE / 2) / unit, (SIZE / 2 - p.y) / unit, z * side, -gx / l, gy / l, side / l];
  };
  const points = [];
  triangles.forEach((t, n) => [1, -1].forEach((side, half) => t.forEach((p) => {
    const v = point(p, side), sum = owners[n].sum[half];
    for (let c = 0; c < 3; c++) sum[c] += v[c];
    sum[3]++;
    points.push([v, owners[n], half]);
  })));
  points.forEach(([v, seed, half], n) => {
    const s = seed.sum[half];
    out.set(v, n * 13);
    out.set([s[0] / s[3], s[1] / s[3], s[2] / s[3]], n * 13 + 6);
    out.set(half ? [seed.r[1], seed.r[2], seed.r[3], seed.r[0]] : seed.r, n * 13 + 9);
  });
  return out;
}

/** Random points on a mesh made by buildLogo. */
export function sampleSurface(mesh, count) {
  const S = 13 * 3, n = mesh.length / S, total = new Float64Array(n), out = new Float32Array(count * 3);
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const a = i * S, b = a + 13, c = b + 13;
    const ux = mesh[b] - mesh[a], uy = mesh[b + 1] - mesh[a + 1], uz = mesh[b + 2] - mesh[a + 2];
    const vx = mesh[c] - mesh[a], vy = mesh[c + 1] - mesh[a + 1], vz = mesh[c + 2] - mesh[a + 2];
    total[i] = sum += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
  }
  for (let i = 0; i < count; i++) {
    const r = Math.random() * sum;
    let lo = 0, hi = n - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (total[m] < r) lo = m + 1; else hi = m; }
    let u = Math.random(), v = Math.random();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const a = lo * S;
    for (let k = 0; k < 3; k++) out[i * 3 + k] = mesh[a + k] + (mesh[a + 13 + k] - mesh[a + k]) * u + (mesh[a + 26 + k] - mesh[a + k]) * v;
  }
  return out;
}

/** Points on a sheet of paper with a folded corner and five blocks of text. */
export function sampleFile(count) {
  const out = new Float32Array(count * 3), W = .72, H = .95, F = .34;
  const rows = [[.62, .5], [.34, .95], [.06, .8], [-.22, .95], [-.5, .6]];
  for (let i = 0; i < count; i++) {
    const pick = Math.random();
    let x, y, z = (Math.random() - .5) * .05;
    if (pick < .34) { // outline
      const corners = [[-W, H], [W - F, H], [W, H - F], [W, -H], [-W, -H]];
      const lengths = corners.map((p, n) => { const q = corners[(n + 1) % 5]; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
      let r = Math.random() * lengths.reduce((a, b) => a + b), n = 0;
      while (r > lengths[n]) r -= lengths[n++];
      const p = corners[n], q = corners[(n + 1) % 5], t = r / lengths[n];
      x = p[0] + (q[0] - p[0]) * t + (Math.random() - .5) * .035; y = p[1] + (q[1] - p[1]) * t + (Math.random() - .5) * .035;
      z = (Math.random() - .5) * .16;
    } else if (pick < .42) { // fold
      const t = Math.random(), s = Math.random() < .5;
      x = s ? W - F : W - F + F * t; y = s ? H - F * t : H - F;
      x += (Math.random() - .5) * .03; y += (Math.random() - .5) * .03; z += .05;
    } else if (pick < .82) { // text
      const [ry, w] = rows[Math.random() * 5 | 0];
      x = -.5 + Math.random() * w; y = ry + (Math.random() - .5) * .075; z += .07;
    } else { // paper
      do { x = (Math.random() * 2 - 1) * W; y = (Math.random() * 2 - 1) * H; } while (x - (W - F) + y - (H - F) > F);
      z = Math.random() < .5 ? .05 : -.05;
    }
    out.set([x, y, z], i * 3);
  }
  return out;
}
