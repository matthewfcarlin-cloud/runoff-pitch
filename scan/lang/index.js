// The languages the scan app speaks. English and Spanish live in ../data.js; the rest are one file each,
// so a native speaker can review a language without touching code. Order = order in the picker.
import hy from "./hy.js";
import ko from "./ko.js";
import tl from "./tl.js";
import vi from "./vi.js";
import zh from "./zh.js";

export const LANGS = [
  { code: "en", label: "English", html: "en" },
  { code: "es", label: "Español", html: "es" },
  { code: "ko", label: "한국어", html: "ko" },
  { code: "zh", label: "中文（繁體）", html: "zh-Hant" },
  { code: "tl", label: "Tagalog", html: "tl" },
  { code: "vi", label: "Tiếng Việt", html: "vi" },
  { code: "hy", label: "Հայերեն", html: "hy" },
];

export const EXTRA = { ko, zh, tl, vi, hy };

// Adds every extra language's version of one string, picked out of each language file by `get`.
export const others = (get) =>
  Object.fromEntries(Object.entries(EXTRA).map(([code, dict]) => [code, get(dict)]).filter(([, text]) => text));

// The phone's own language, if the app speaks it ("fil" is how some phones name Tagalog).
export function phoneLanguage(list = navigator.languages ?? [navigator.language]) {
  const aliases = { fil: "tl" };
  for (const tag of list) {
    const base = String(tag).toLowerCase().split("-")[0];
    const code = aliases[base] ?? base;
    if (LANGS.some((l) => l.code === code)) return code;
  }
  return "en";
}
