const names = {
  skin: ['Peach', 'Tan', 'Caramel', 'Deep brown', 'Light peach'],
  hair: ['Brown', 'Black', 'Gold', 'Red', 'Gray', 'Pink', 'Blue'],
  shirt: ['Teal', 'Purple', 'Yellow', 'Red', 'Blue', 'Pink', 'White', 'Orange'],
  pants: ['Blue', 'Brown', 'Charcoal', 'Pink', 'Green'],
};

// Reuse valid saved choices if a palette has changed since the last visit.
export function explorerLook(saved, parts) {
  const look = {};
  for (const [key, options] of Object.entries(parts)) {
    const i = saved?.[key];
    look[key] = Number.isInteger(i) && i >= 0 && i < options.length ? i : 0;
  }
  return look;
}

export function mixOutfit(look, parts, random = Math.random) {
  for (const key of ['shirt', 'pants', 'hat']) {
    const n = parts[key].length;
    look[key] = (look[key] + 1 + Math.floor(random() * (n - 1))) % n;
  }
}

export function initOutfit(look, parts, onChange) {
  const buttons = document.getElementById('parts'), palette = document.getElementById('palette');
  let current;
  function update() {
    for (const [i, option] of [...palette.children].entries()) {
      option.setAttribute('aria-pressed', i === look[current]);
    }
  }
  function show(key) {
    current = key;
    for (const b of buttons.children) b.setAttribute('aria-pressed', b.dataset.part === key);
    palette.setAttribute('aria-label', 'Choose ' + key);
    palette.replaceChildren();
    parts[key].forEach((value, index) => {
      const b = document.createElement('button');
      if (key === 'hat') b.textContent = value;
      else {
        b.setAttribute('aria-label', names[key][index]);
        b.style.setProperty('--paint', '#' + value.toString(16).padStart(6, '0'));
      }
      b.onclick = () => { look[key] = index; update(); onChange(); };
      palette.append(b);
    });
    update();
  }
  for (const key of Object.keys(parts)) {
    const b = document.createElement('button');
    b.textContent = key[0].toUpperCase() + key.slice(1);
    b.dataset.part = key;
    b.onclick = () => show(key);
    buttons.append(b);
  }
  document.getElementById('mixLook').onclick = () => { mixOutfit(look, parts); update(); onChange(); };
  show('shirt');
}

// Reframe the existing scene in the space left by the picker. No second
// renderer or per-frame layout measurement, even when the phone rotates.
export function previewCamera(camera) {
  const preview = document.getElementById('preview'), turn = document.getElementById('turn');
  let distance = 4.6, back = false;
  function fit() {
    const r = preview.getBoundingClientRect();
    if (!r.height) return;
    const pixels = Math.min(r.width, r.height);
    distance = Math.max(2.8, innerHeight * 1.24 / (pixels * Math.tan(camera.fov * Math.PI / 360)));
    camera.setViewOffset(innerWidth, innerHeight, (innerWidth - r.width) / 2 - r.left,
      (innerHeight - r.height) / 2 - r.top, innerWidth, innerHeight);
  }
  const resize = new ResizeObserver(fit);
  resize.observe(preview);
  window.addEventListener('resize', fit);
  turn.onclick = () => { back = !back; turn.setAttribute('aria-pressed', back); };
  return {
    frame(me) {
      // The park stays still. Only the model turns, leaving the player's heading alone.
      const a = me.h + Math.PI;
      me.model.rotation.y = back ? me.h : a;
      camera.position.set(me.x + Math.sin(a) * distance, me.y + 1.4, me.z + Math.cos(a) * distance);
      camera.lookAt(me.x, me.y + 1, me.z);
    },
    finish() {
      resize.disconnect();
      window.removeEventListener('resize', fit);
      camera.clearViewOffset();
    },
  };
}
