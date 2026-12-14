// Small shared helpers for the scan app.
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// A translator for one language: t({ en, es }) → escaped text.
// The language picker: a native <select>, so phones show their own wheel or list.
export const langOptions = (langs, current) =>
  langs.map((l) => `<option value="${l.code}" lang="${l.html}"${l.code === current ? " selected" : ""}>${esc(l.label)}</option>`).join("");

export const translator = (lang) => (pair) => esc(pair?.[lang] ?? pair?.en ?? "");
