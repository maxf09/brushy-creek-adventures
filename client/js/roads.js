// Finds a way along the streets for the self-driving cab.
import { hyp } from './util.js';
let N = null;
function build(M) {
  const ids = new Map(), X = [], Z = [], adj = [];
  const id = (x, z) => { const k = Math.round(x * 2) + ',' + Math.round(z * 2); let i = ids.get(k); if (i === undefined) { i = X.length; ids.set(k, i); X.push(x); Z.push(z); adj.push([]); } return i; };
  for (const r of M.roads) { if (!/residential|tertiary|secondary|primary|service/.test(r.k)) continue; let a = id(r.p[0], r.p[1]);
    for (let i = 2; i < r.p.length; i += 2) { const b = id(r.p[i], r.p[i + 1]); if (a !== b) { const d = hyp(X[a] - X[b], Z[a] - Z[b]) * (r.k === 'service' ? 1.6 : 1); adj[a].push(b, d); adj[b].push(a, d); } a = b; } }
  // some side streets and car parks are not joined to the rest in the map data: tie each island to the main network at its closest point
  const comp = new Int32Array(X.length).fill(-1), size = []; for (let s = 0; s < X.length; s++) { if (comp[s] >= 0) continue; const st = [s]; comp[s] = size.length; let c = 0; while (st.length) { const u = st.pop(); c++; for (let i = 0; i < adj[u].length; i += 2) { const v = adj[u][i]; if (comp[v] < 0) { comp[v] = size.length; st.push(v); } } } size.push(c); }
  const main = size.indexOf(Math.max(...size)), link = size.map(() => [1e9, -1, -1]);
  for (let u = 0; u < X.length; u++) { if (comp[u] === main) continue; const l = link[comp[u]]; for (let v = 0; v < X.length; v++) { if (comp[v] !== main) continue; const d = hyp(X[u] - X[v], Z[u] - Z[v]); if (d < l[0]) { l[0] = d; l[1] = u; l[2] = v; } } }
  for (const [d, u, v] of link) if (u >= 0 && d < 200) { adj[u].push(v, d); adj[v].push(u, d); }
  N = { X, Z, adj };
}
const near = (x, z) => { let s = -1, sd = 1e9; for (let i = 0; i < N.X.length; i++) { const d = hyp(N.X[i] - x, N.Z[i] - z); if (d < sd) { sd = d; s = i; } } return s; };
// Returns { p: [x, z, x, z, …], L: metres } from (x0, z0) to the street nearest (x1, z1), or null.
export function route(M, x0, z0, x1, z1) {
  if (!N) build(M); const { X, Z, adj } = N, n = X.length, s = near(x0, z0), goal = near(x1, z1); if (s < 0) return null;
  const dist = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), done = new Uint8Array(n), heap = [[0, s]]; dist[s] = 0; let best = s, bd = hyp(X[s] - x1, Z[s] - z1);
  const push = v => { heap.push(v); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  while (heap.length) { const [d, u] = pop(); if (done[u]) continue; done[u] = 1; const h = hyp(X[u] - x1, Z[u] - z1); if (h < bd) { bd = h; best = u; } if (u === goal) break;
    const a = adj[u]; for (let i = 0; i < a.length; i += 2) { const v = a[i], nd = d + a[i + 1]; if (nd < dist[v]) { dist[v] = nd; prev[v] = u; push([nd, v]); } } }
  const p = []; for (let u = best; u >= 0; u = prev[u]) p.unshift(X[u], Z[u]); if (hyp(p[0] - x0, p[1] - z0) > 1) p.unshift(x0, z0); if (p.length < 4) return null;
  let L = 0; for (let i = 2; i < p.length; i += 2) L += hyp(p[i] - p[i - 2], p[i + 1] - p[i - 1]); return { p, L, miss: bd };
}
