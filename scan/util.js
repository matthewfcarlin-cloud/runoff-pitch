// Small shared helpers for the scan app.
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// A translator for one language: t({ en, es }) → escaped text.
export const translator = (lang) => (pair) => esc(pair?.[lang] ?? pair?.en ?? "");
