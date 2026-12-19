// Some phones omit click for a second finger. Keep native clicks for the
// first finger, keyboard and mouse. Never treat a menu scroll as a tap.
export function initThumbTaps(page, steering) {
  let tap;
  const clear = () => { tap = null; };
  const moved = t => Math.hypot(t.clientX - tap.x, t.clientY - tap.y) > 12;
  const changed = e => tap && Array.from(e.changedTouches).find(t => t.identifier === tap.id);
  page.addEventListener('touchstart', e => {
    clear();
    if (!steering() || e.touches.length !== 2 || e.changedTouches.length !== 1) return;
    const button = e.target.closest('#gear, #map, #tl button, #trailGuide, #emoteBtn, #packBtn, #emoteMenu button, #packMenu button');
    if (!button) return;
    const t = e.changedTouches[0];
    tap = { button, id: t.identifier, x: t.clientX, y: t.clientY };
  }, { passive: true });
  page.addEventListener('touchmove', e => {
    const t = changed(e);
    if (t && moved(t)) clear();
  }, { passive: true });
  page.addEventListener('touchcancel', clear);
  page.addEventListener('touchend', e => {
    const t = changed(e);
    if (!t) return;
    const { button } = tap;
    const hit = !moved(t) && button.contains(page.elementFromPoint(t.clientX, t.clientY));
    clear();
    if (!hit || !e.cancelable) return;
    e.preventDefault(); // Suppress a second activation on browsers that do send click.
    button.click();
  }, { passive: false });
  return clear;
}
