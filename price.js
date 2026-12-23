// Один расчёт на страницу и на сервер: цена на экране и цена в заявке всегда совпадают.

export const ROOMS = [
  { title: "Студия", area: 28, baths: 1 },
  { title: "1", area: 40, baths: 1 },
  { title: "2", area: 54, baths: 2 },
  { title: "3", area: 76, baths: 3 },
  { title: "4", area: 104, baths: 3 },
];

const int = (v, min, max, or) => (Number.isFinite(+v) && v !== null && v !== "" ? Math.min(max, Math.max(min, Math.round(+v))) : or);

export const typeOf = (c, id) => c.types.find((t) => t.id === id) ?? c.types[0];

/** Любой ввод превращает в допустимый заказ. */
export function order(c, raw = {}) {
  const type = typeOf(c, raw.type);
  const rooms = int(raw.rooms, 0, ROOMS.length - 1, 2);
  const extras = {};
  for (const e of c.extras) {
    const n = int(raw.extras?.[e.id], 0, e.max ?? 1, 0);
    if (n && !type.includes?.includes(e.id)) extras[e.id] = n;
  }
  return {
    type: type.id,
    rooms,
    area: int(raw.area, c.area.min, c.area.max, ROOMS[rooms].area),
    baths: int(raw.baths, 1, ROOMS[rooms].baths, 1),
    extras,
    repeat: type.repeat ? (c.repeat.find((r) => r.id === raw.repeat) ?? c.repeat[0]).id : null,
  };
}

/** Строки чека, скидка, итог и примерное время. */
export function price(c, o) {
  const type = typeOf(c, o.type);
  const lines = [{ title: `${type.title}, ${o.area} м²`, sum: Math.max(type.min, Math.round(type.perM2 * o.area)) }];
  if (o.baths > 1) lines.push({ title: o.baths > 2 ? `Ещё ${o.baths - 1} санузла` : "Второй санузел", sum: (o.baths - 1) * c.bath });
  let hours = o.area / type.speed + (o.baths - 1) * 0.4;
  for (const e of c.extras) {
    const n = o.extras[e.id];
    if (!n) continue;
    lines.push({ title: n > 1 ? `${e.title}, ${n} шт.` : e.title, sum: n * e.price });
    hours += n * e.hours;
  }
  const full = lines.reduce((s, l) => s + l.sum, 0);
  const repeat = o.repeat && c.repeat.find((r) => r.id === o.repeat);
  const off = repeat ? Math.round((full * repeat.off) / 100) : 0;
  return { lines, full, off, repeat: repeat || null, total: full - off, hours: Math.max(1, Math.round(hours)) };
}

export const plural = (n, one, few, many) => {
  const a = n % 10, b = n % 100;
  return a === 1 && b !== 11 ? one : a > 1 && a < 5 && (b < 12 || b > 14) ? few : many;
};

/** Дни, на которые можно записаться, начиная с завтра: ["2026-12-24", …]. */
export function days(c, now = new Date()) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: c.timeZone }).format(now);
  const out = [];
  for (let i = 1; i <= c.days; i++) {
    const d = new Date(`${today}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + i);
    if (!c.closed.includes(d.getUTCDay())) out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

export const dayText = (iso, opts = { weekday: "long", day: "numeric", month: "long" }) =>
  new Intl.DateTimeFormat("ru-RU", { ...opts, timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));

/** Номер в виде +375291234567 или null, если это не телефон. */
export function phone(raw, code) {
  const s = String(raw ?? "").trim();
  let d = s.replace(/\D/g, "");
  if (code === "375" && !s.startsWith("+") && /^80\d{9}$/.test(d)) d = code + d.slice(2);
  else if (code === "375" && !s.startsWith("+") && d.length === 9) d = code + d;
  if (code === "375" && d.startsWith("375")) return d.length === 12 ? `+${d}` : null;
  return s.startsWith("+") && d.length >= 10 && d.length <= 15 ? `+${d}` : null;
}
