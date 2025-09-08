const KEY = "affordmed_links_v1";

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}
function save(data) {
  localStorage.setItem(KEY, JSON.stringify(data));
}

export const Storage = { KEY, load, save };
