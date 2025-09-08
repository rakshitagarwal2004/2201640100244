const LOG_KEY = "affordmed_logs_v1";
const listeners = new Set();

function load() {
  try {
    return JSON.parse(localStorage.getItem(LOG_KEY) ?? "[]");
  } catch {
    return [];
  }
}
function persist(entries) {
  localStorage.setItem(LOG_KEY, JSON.stringify(entries));
  listeners.forEach((fn) => fn(entries));
}

export const Logger = {
  log(level, message, meta = {}) {
    const entry = {
      id:
        crypto && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      ts: new Date().toISOString(),
      level,
      message,
      meta,
    };
    const entries = load();
    entries.push(entry);
    persist(entries);
  },
  info(msg, meta) {
    this.log("info", msg, meta);
  },
  warn(msg, meta) {
    this.log("warn", msg, meta);
  },
  error(msg, meta) {
    this.log("error", msg, meta);
  },
  read() {
    return load();
  },
  clear() {
    persist([]);
  },
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};
