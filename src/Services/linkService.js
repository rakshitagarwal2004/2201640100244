import { nanoid } from "nanoid";
import { Storage } from "./storages";
import { Logger } from "./logger";

function now() {
  return new Date();
}
function addMinutes(date, mins) {
  return new Date(date.getTime() + mins * 60000);
}

function isValidUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function isValidMinutes(value) {
  if (value === "" || value === undefined || value === null) return true;
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n < 525600; // < 1 year
}

function isValidShort(code) {
  if (!code) return true;
  return /^[A-Za-z0-9_-]{4,20}$/.test(code);
}

function shortIsUnique(all, code) {
  return !all.some((l) => l.code === code);
}

function coerceUniqueCode(all, preferred) {
  if (preferred && isValidShort(preferred) && shortIsUnique(all, preferred))
    return preferred;
  let c = nanoid(6);
  while (!shortIsUnique(all, c)) c = nanoid(6);
  return c;
}

export const LinkService = {
  list() {
    const all = Storage.load();
    return all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  findByCode(code) {
    return Storage.load().find((l) => l.code === code);
  },

  createBulk(items) {
    // items: [{ url, minutes?, shortcode? }]
    const all = Storage.load();
    const results = [];

    for (const it of items) {
      const url = (it.url || "").trim();
      const minutes =
        it.minutes === "" || it.minutes === undefined ? 30 : Number(it.minutes);
      const desired = (it.shortcode || "").trim();

      // Client-side validation per brief
      if (!isValidUrl(url)) {
        results.push({ ok: false, error: "Invalid URL", input: it });
        continue;
      }
      if (!isValidMinutes(minutes)) {
        results.push({
          ok: false,
          error: "Invalid validity (minutes)",
          input: it,
        });
        continue;
      }
      if (!isValidShort(desired)) {
        results.push({
          ok: false,
          error: "Invalid shortcode (4–20 chars: letters, numbers, _ or -)",
          input: it,
        });
        continue;
      }

      const code = coerceUniqueCode(all, desired);
      const createdAt = now();
      const expireAt = addMinutes(createdAt, minutes);

      const link = {
        code,
        originalUrl: url,
        createdAt: createdAt.toISOString(),
        expireAt: expireAt.toISOString(),
        totalClicks: 0,
        clicks: [], // { ts, referrer, location }
      };

      all.push(link);
      results.push({ ok: true, link });
      Logger.info("Short link created", { code, url, minutes });
    }

    Storage.save(all);
    return results;
  },

  recordClick(code, { referrer, location }) {
    const all = Storage.load();
    const idx = all.findIndex((l) => l.code === code);
    if (idx === -1) return;
    const ts = new Date().toISOString();
    all[idx].clicks.push({ ts, referrer: referrer || "direct", location });
    all[idx].totalClicks = (all[idx].totalClicks || 0) + 1;
    Storage.save(all);
    Logger.info("Click recorded", { code, referrer, location });
  },

  isExpired(link) {
    return new Date(link.expireAt).getTime() < Date.now();
  },
};
