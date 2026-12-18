// Thin WebSocket wrapper. If the server can't be reached the game simply runs solo.
// The server is this page's own host unless config.js names another one (needed on GitHub Pages).
export const REMOTE = String(window.BCA_SERVER || '').trim().replace(/\/+$/, '');
function wsUrl() {
  if (REMOTE) return REMOTE.replace(/^http/, 'ws') + '/ws';
  return `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`;
}
export class Net {
  constructor(on) { this.on = on; this.ws = null; this.open = false; }
  connect(first) {
    return new Promise(resolve => {
      let done = false; const finish = v => { if (!done) { done = true; resolve(v); } };
      let ws; try { ws = new WebSocket(wsUrl()); } catch { return finish({ t: 'err', m: 'offline' }); }
      this.ws = ws;
      ws.onopen = () => { this.open = true; ws.send(JSON.stringify(first)); };
      ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch { return; } if (m.t === 'joined' || m.t === 'err') finish(m); if (m.t !== 'err') this.on(m); };
      ws.onclose = () => { const was = this.open; this.open = false; finish({ t: 'err', m: 'offline' }); if (was) this.on({ t: 'closed' }); };
      ws.onerror = () => {};
      setTimeout(() => { finish({ t: 'err', m: 'offline' }); if (!this.open) try { ws.close(); } catch {} }, REMOTE ? 75000 : 6000);   // a sleeping free server can take a minute to wake
    });
  }
  send(o) { if (this.open && this.ws.readyState === 1) this.ws.send(JSON.stringify(o)); }
  close() { this.open = false; try { this.ws && this.ws.close(); } catch {} }
}
