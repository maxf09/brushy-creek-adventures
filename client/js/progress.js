// The scrapbook and diving gear belong to this browser. Keep playing in memory
// if storage is unavailable, and never overwrite a save we couldn't read.
export function loadProgress(storage = () => localStorage) {
  const journal = Object.create(null);
  let gear = false, canSave = true;
  try {
    gear = storage().getItem('bca_gear') === '1';
    const raw = storage().getItem('bca_journal');
    if (raw !== null) {
      const entries = JSON.parse(raw);
      if (!entries || typeof entries !== 'object' || Array.isArray(entries)) canSave = false;
      else for (const [name, count] of Object.entries(entries)) {
        if (Number.isSafeInteger(count) && count > 0) journal[name] = count;
        else canSave = false;
      }
    }
  } catch { canSave = false; }
  function save(key, value) {
    if (!canSave) return;
    try { storage().setItem(key, value); }
    catch { canSave = false; }
  }
  return {
    journal, gear,
    get canSave() { return canSave; },
    saveJournal() { save('bca_journal', JSON.stringify(journal)); },
    saveGear() { save('bca_gear', '1'); },
  };
}
