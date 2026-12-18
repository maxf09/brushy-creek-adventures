// Finds a way along the streets for the self-driving cab.
import { hyp } from './util.js';
let N = null;
const CELL = 120;
// Builds the street network once (while the game loads), so that asking for a route later is instant.
export function prepRoutes(M) {
  if (N) return; const ids = new Map(), X = [], Z = [], adj = [];
  const id = (x, z) => { const k = Math.round(x * 2) * 100003 + Math.round(z * 2); let i = ids.get(k); if (i === undefined) { i = X.length; ids.set(k, i); X.push(x); Z.push(z); adj.push([]); } return i; };
  for (const r of M.roads) { if (!/residential|tertiary|secondary|primary|service/.test(r.k)) continue; let a = id(r.p[0], r.p[1]);
    for (let i = 2; i < r.p.length; i += 2) { const b = id(r.p[i], r.p[i + 1]); if (a !== b) { const d = hyp(X[a] - X[b], Z[a] - Z[b]) * (r.k === 'service' ? 1.6 : 1); adj[a].push(b, d); adj[b].push(a, d); } a = b; } }
  const n = X.length, grid = new Map(), gk = (x, z) => Math.floor(x / CELL) * 4099 + Math.floor(z / CELL);
  for (let i = 0; i < n; i++) { const k = gk(X[i], Z[i]); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(i); }
  N = { X, Z, adj, grid, gk, n };
  // some side streets and car parks are not joined to the rest in the map data: tie each island to the main network at its closest point
  const comp = new Int32Array(n).fill(-1), size = []; for (let s = 0; s < n; s++) { if (comp[s] >= 0) continue; const st = [s]; comp[s] = size.length; let c = 0; while (st.length) { const u = st.pop(); c++; for (let i = 0; i < adj[u].length; i += 2) { const v = adj[u][i]; if (comp[v] < 0) { comp[v] = size.length; st.push(v); } } } size.push(c); }
  let main = 0; for (let i = 1; i < size.length; i++) if (size[i] > size[main]) main = i;
  const link = size.map(() => [1e9, -1, -1]);
  for (let u = 0; u < n; u++) { if (comp[u] === main) continue; const l = link[comp[u]], v = near(X[u], Z[u], 200, w => comp[w] === main); if (v >= 0) { const d = hyp(X[u] - X[v], Z[u] - Z[v]); if (d < l[0]) { l[0] = d; l[1] = u; l[2] = v; } } }
  for (const [d, u, v] of link) if (u >= 0 && d < 200) { adj[u].push(v, d); adj[v].push(u, d); }
}
// nearest street point within maxR metres (looks only in the grid squares around the spot)
function near(x, z, maxR = 1e9, ok = null) {
  const { X, Z, grid } = N, cx = Math.floor(x / CELL), cz = Math.floor(z / CELL); let s = -1, sd = maxR;
  for (let ring = 0; ring < 60; ring++) { if ((ring - 1) * CELL > sd) break;
    for (let dz = -ring; dz <= ring; dz++) for (let dx = -ring; dx <= ring; dx++) { if (Math.max(Math.abs(dx), Math.abs(dz)) !== ring) continue; const a = grid.get((cx + dx) * 4099 + cz + dz); if (!a) continue;
      for (const i of a) { if (ok && !ok(i)) continue; const d = hyp(X[i] - x, Z[i] - z); if (d < sd) { sd = d; s = i; } } } }
  return s;
}
// Returns { p: [x, z, x, z, …], L: metres } from (x0, z0) to the street nearest (x1, z1), or null.
export function route(M, x0, z0, x1, z1) {
  prepRoutes(M); const { X, Z, adj, n } = N, s = near(x0, z0), goal = near(x1, z1); if (s < 0 || goal < 0) return null;
  // A* with a small binary heap kept in two flat arrays
  const dist = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), done = new Uint8Array(n), hk = [], hv = []; dist[s] = 0; let best = s, bd = hyp(X[s] - x1, Z[s] - z1);
  const push = (k, v) => { let i = hk.length; hk.push(k); hv.push(v); while (i > 0) { const p = (i - 1) >> 1; if (hk[p] <= k) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; };
  const pop = () => { const top = hv[0], k = hk.pop(), v = hv.pop(), m = hk.length; if (m) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= m) break; if (c + 1 < m && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = v; } return top; };
  push(bd, s);
  while (hk.length) { const u = pop(); if (done[u]) continue; done[u] = 1; const h = hyp(X[u] - x1, Z[u] - z1); if (h < bd) { bd = h; best = u; } if (u === goal) { best = u; bd = h; break; }
    const a = adj[u], d = dist[u]; for (let i = 0; i < a.length; i += 2) { const v = a[i], nd = d + a[i + 1]; if (nd < dist[v]) { dist[v] = nd; prev[v] = u; push(nd + hyp(X[v] - x1, Z[v] - z1), v); } } }
  const p = []; for (let u = best; u >= 0; u = prev[u]) p.push(Z[u], X[u]); p.reverse(); if (hyp(p[0] - x0, p[1] - z0) > 12) p.unshift(x0, z0);      // far from any street: drive straight to it first (when close, the cab just merges in) if (p.length < 4) return null;
  // running length at every point, so the cab can find its place on a long route without walking it from the start each frame
  const acc = new Float64Array(p.length / 2); for (let i = 1; i < acc.length; i++) acc[i] = acc[i - 1] + hyp(p[i * 2] - p[i * 2 - 2], p[i * 2 + 1] - p[i * 2 - 1]);
  return { p, acc, L: acc[acc.length - 1], miss: bd };
}
