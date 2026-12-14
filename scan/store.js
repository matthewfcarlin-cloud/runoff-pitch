// What the app remembers on this phone: language, the bottles scanned, and which stories were watched.
const KEY = "runoff:v1";

const EMPTY = { lang: null, collection: [], seen: [], last: null };

export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return saved && typeof saved === "object" ? { ...EMPTY, ...saved } : { ...EMPTY };
  } catch (error) {
    console.warn("Couldn't read saved RUNOFF data; starting fresh.", error);
    return { ...EMPTY };
  }
}

export function save(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (error) {
    console.warn("Couldn't save RUNOFF data (private browsing?). The collection won't persist.", error);
  }
}

const addTo = (list, id) => (list.includes(id) ? list : [...list, id]);
export const withScan = (data, id) => ({ ...data, collection: addTo(data.collection, id), last: id });
export const withSeen = (data, id) => ({ ...data, seen: addTo(data.seen, id) });
export const withLang = (data, lang) => ({ ...data, lang });
