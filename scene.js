// Квартира в разрезе. Всё в метрах: x вправо-вниз, y влево-вниз, z вверх. Рисуется из коробок, без библиотек.
const U = 40, C = Math.cos(Math.PI / 6), K = 0.95;
const iso = (x, y, z = 0) => [(x - y) * C * U, ((x + y) / 2 - z * K) * U];
const pts = (...p) => p.map((q) => iso(...q).map((n) => n.toFixed(1)).join()).join(" ");
const NS = "http://www.w3.org/2000/svg";

// Комнаты: вид, x, y, ширина, глубина. walls: перегородки [ось, где, от, до, проёмы…]
const FLATS = [
  { w: 7, d: 5.4, rooms: [["main", 0, 0, 3.8, 5.4], ["kitchen", 3.8, 0, 3.2, 2.8], ["hall", 3.8, 2.8, 1.3, 2.6], ["bath", 5.1, 2.8, 1.9, 2.6]],
    walls: [["x", 3.8, 2.8, 5.4, 3.3], ["x", 5.1, 2.8, 5.4, 4.1], ["y", 2.8, 5.1, 7]], door: 4 },
  { w: 8.4, d: 6.6, rooms: [["living", 0, 0, 4.8, 4.2], ["kitchen", 4.8, 0, 3.6, 4.2], ["hall", 0, 4.2, 5.8, 2.4], ["bath", 5.8, 4.2, 2.6, 2.4]],
    walls: [["x", 4.8, 0, 4.2], ["y", 4.2, 0, 8.4, 2.6, 4.9], ["x", 5.8, 4.2, 6.6, 5.4]], door: 3.4 },
  { w: 9.8, d: 7.4, rooms: [["living", 0, 0, 5.4, 4.2], ["kitchen", 5.4, 0, 4.4, 4.2], ["bed", 0, 4.2, 4.2, 3.2], ["hall", 4.2, 4.2, 3, 3.2], ["bath", 7.2, 4.2, 2.6, 3.2]],
    walls: [["x", 5.4, 0, 4.2], ["y", 4.2, 0, 9.8, 4.3, 5.7], ["x", 4.2, 4.2, 7.4, 5.4], ["x", 7.2, 4.2, 7.4, 4.5]], door: 4.6 },
  { w: 13, d: 8, rooms: [["bed", 0, 0, 4, 4.4], ["living", 4, 0, 5.2, 4.4], ["kitchen", 9.2, 0, 3.8, 4.4], ["bed", 0, 4.4, 4.2, 3.6], ["hall", 4.2, 4.4, 6, 3.6], ["bath", 10.2, 4.4, 2.8, 3.6]],
    walls: [["x", 4, 0, 4.4, 3.3], ["x", 9.2, 0, 4.4], ["y", 4.4, 0, 13, 6.2, 9.3], ["x", 4.2, 4.4, 8, 5.4], ["x", 10.2, 4.4, 8, 4.7]], door: 5.4 },
  { w: 13.6, d: 9.2, rooms: [["bed", 0, 0, 4, 4.6], ["living", 4, 0, 5.4, 4.6], ["kitchen", 9.4, 0, 4.2, 4.6], ["hall", 0, 4.6, 11, 1.3], ["bed", 0, 5.9, 4, 3.3], ["kid", 4, 5.9, 3.6, 3.3], ["hall2", 7.6, 5.9, 3.4, 3.3], ["bath", 11, 4.6, 2.6, 4.6]],
    walls: [["x", 4, 0, 4.6], ["x", 9.4, 0, 4.6], ["y", 4.6, 0, 13.6, 2.8, 6.4, 9.7], ["y", 5.9, 0, 7.6, 2.6, 6.4], ["x", 4, 5.9, 9.2], ["x", 7.6, 5.9, 9.2], ["x", 11, 4.6, 9.2, 5]], door: 8.6 },
];

function furnish([kind, x, y, w, d], put, rug) {
  const wardrobe = (a, b, len) => {
    put(a, b, 0, 0.6, len, 2.05, "wood", "wardrobe", [a + 0.6, b + len / 2, 1.1]);
    for (let i = 1; i < 3; i++) put(a + 0.6, b + (len * i) / 3 - 0.02, 0.1, 0.02, 0.04, 1.85, "line");
  };
  const bed = (a, b, bw) => {
    put(a, b, 0, bw, 0.12, 0.95, "wood");
    put(a, b + 0.12, 0, bw, 2, 0.28, "wood");
    put(a + 0.05, b + 0.14, 0.28, bw - 0.1, 1.92, 0.2, "linen");
    put(a + 0.05, b + 0.85, 0.48, bw - 0.1, 1.21, 0.06, "cloth");
    for (let i = 0; i < (bw > 1.2 ? 2 : 1); i++) put(a + 0.15 + i * (bw / 2 - 0.05), b + 0.22, 0.48, bw > 1.2 ? bw / 2 - 0.25 : bw - 0.3, 0.42, 0.12, "linen");
  };
  const sofa = (a, b) => {
    const s = [a + 1.1, b + 0.6, 0.6];
    put(a, b, 0, 2.2, 0.28, 0.82, "cloth", "sofa");
    put(a, b + 0.28, 0, 0.24, 0.66, 0.6, "cloth", "sofa");
    put(a + 1.96, b + 0.28, 0, 0.24, 0.66, 0.6, "cloth", "sofa");
    put(a + 0.24, b + 0.28, 0, 1.72, 0.66, 0.42, "cloth", "sofa", s);
  };
  const plant = (a, b) => {
    put(a + 0.08, b + 0.08, 0, 0.3, 0.3, 0.36, "linen");
    put(a, b, 0.36, 0.46, 0.46, 0.4, "leaf");
    put(a + 0.08, b + 0.08, 0.76, 0.3, 0.3, 0.34, "leaf");
  };
  if (kind === "living") {
    const c = x + w / 2 - 1.1;
    rug(c - 0.3, y + 1.25, 2.8, 1.9);
    sofa(c, y + 0.18);
    put(c + 0.55, y + 1.75, 0, 1.1, 0.62, 0.36, "wood");
    plant(x + 0.2, y + 0.2);
    put(x + w - 0.75, y + 0.15, 0, 0.5, 0.4, 1.3, "wood");
  }
  if (kind === "main") {
    wardrobe(x + 0.05, y + 3.45, 1.7);
    sofa(x + 0.95, y + 0.18);
    rug(x + 1, y + 1.35, 2.2, 1.5);
    put(x + 1.6, y + 1.7, 0, 0.9, 0.6, 0.36, "wood");
    plant(x + 0.2, y + 0.2);
  }
  if (kind === "bed") {
    const c = x + (w - 1.7) / 2 + 0.3;
    rug(c - 0.35, y + 1.1, 2.4, 1.6);
    bed(c, y + 0.14, 1.7);
    put(c - 0.55, y + 0.14, 0, 0.42, 0.4, 0.45, "wood");
    if (x === 0) wardrobe(0.05, y + d - 1.55, 1.45);
  }
  if (kind === "kid") {
    rug(x + 1.5, y + 1.2, 1.6, 1.4);
    bed(x + 0.25, y + 0.2, 1);
    put(x + 2, y + 0.2, 0, 1.3, 0.6, 0.74, "wood");
    put(x + 2.45, y + 0.95, 0, 0.42, 0.42, 0.45, "cloth");
  }
  if (kind === "kitchen") {
    const f = x + w - 0.78, a = x + 0.12, z = 0.9;
    put(a, y + 0.06, 0, f - a - 0.06, 0.6, z, "linen");
    put(a, y + 0.06, z, f - a - 0.06, 0.62, 0.05, "wood");
    put(a + 0.2, y + 0.66, 0.16, 0.62, 0.04, 0.6, "dark", "oven", [a + 0.5, y + 0.72, 0.45]);
    put(a + 0.24, y + 0.14, z + 0.05, 0.54, 0.44, 0.02, "dark");
    put(a + 0.18, y + 0.03, 1.62, 0.66, 0.42, 0.2, "steel", "hood");
    put(a + 0.38, y + 0.03, 1.82, 0.26, 0.24, 0.46, "steel", "hood", [a + 0.5, y + 0.3, 1.8]);
    put(f, y + 0.06, 0, 0.66, 0.64, 1.9, "steel", "fridge", [f + 0.33, y + 0.7, 1.2]);
    put(f + 0.02, y + 0.7, 1.22, 0.62, 0.012, 0.03, "line");
    if (d > 3.5) {
      const t = x + w / 2 - 0.6, b = y + 2.1;
      put(t, b, 0, 1.2, 0.8, 0.74, "wood");
      put(t + 0.15, b + 0.95, 0, 0.42, 0.42, 0.45, "cloth");
      put(t + 0.7, b + 0.95, 0, 0.42, 0.42, 0.45, "cloth");
    } else put(x + w - 0.75, y + 1.6, 0, 0.6, 0.6, 0.74, "wood");
  }
  if (kind === "bath") {
    put(x + 0.14, y + 0.16, 0, 0.76, 1.66, 0.52, "linen");
    put(x + 0.24, y + 0.26, 0.52, 0.56, 1.46, 0.01, "water");
    wc(x + 1.15, y + 0.12, put);
    if (w > 2.5) put(x + w - 0.72, y + 1.35, 0, 0.6, 0.6, 0.84, "steel");
    if (d > 3) put(x + 0.14, y + 2.1, 0, 0.5, 0.75, 0.8, "wood");
  }
  if (kind === "wc") {
    wc(x + 0.2, y + 0.14, put);
    put(x + w - 0.5, y + 0.14, 0, 0.36, 0.5, 0.8, "linen");
  }
  if (kind === "hall" && x === 0 && d > 2) wardrobe(0.05, y + 0.5, 1.6);
  if (kind === "hall" && d > 2 && w > 2) rug(x + w * 0.45, y + d - 1.1, 1.1, 0.7);
  if (kind === "hall2") rug(x + 0.7, y + d - 1.1, 1.2, 0.8);
}
function wc(a, b, put) {
  put(a, b, 0, 0.42, 0.18, 0.78, "linen");
  put(a + 0.03, b + 0.18, 0, 0.36, 0.5, 0.4, "linen");
}

function windows(rooms) {
  const out = [];
  for (const [kind, x, y, w, d] of rooms) {
    const a = kind === "kitchen" ? [x + 1.25, w - 2.2] : [x + w / 2 - Math.min(1.8, w * 0.42) / 2, Math.min(1.8, w * 0.42)];
    if (y === 0) out.push(["y", a[0], a[1]]);
    if (x === 0 && kind !== "hall") out.push(["x", y + (y ? 0.15 : d * 0.3), y ? 1.1 : 1.25]);
  }
  return out;
}

// Порядок рисования: что дальше от зрителя, то раньше.
function sort(b) {
  const e = 1e-3, far = (p, q) => p.x + p.w <= q.x + e || p.y + p.d <= q.y + e || p.z + p.h <= q.z + e;
  const meet = (p, q) => {
    const r = (o) => [[o.x - o.y - o.d, o.x + o.w - o.y], [o.x - K * (o.z + o.h), o.x + o.w - K * o.z], [o.y - K * (o.z + o.h), o.y + o.d - K * o.z]];
    const s = r(p), t = r(q);
    return s.every(([lo, hi], i) => lo < t[i][1] - e && t[i][0] < hi - e);
  };
  const back = b.map((p) => b.filter((q) => q !== p && meet(p, q) && far(q, p) && !far(p, q)));
  const done = new Set(), out = [], visit = (i) => {
    if (done.has(i)) return;
    done.add(i);
    for (const q of back[i]) visit(b.indexOf(q));
    out.push(b[i]);
  };
  b.forEach((_, i) => visit(i));
  return out;
}

const box = ({ x, y, z, w, d, h, c, tag }) => {
  const X = x + w, Y = y + d, Z = z + h;
  return `<g class="b ${c}"${tag ? ` data-x="${tag}"` : ""}><polygon class="t" points="${pts([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z])}"/><polygon class="l" points="${pts([x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z])}"/><polygon class="r" points="${pts([X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z])}"/></g>`;
};

const DEFS = `<defs>
<pattern id="wood" width="2.4" height=".6" patternUnits="userSpaceOnUse"><path d="M0 .3H2.4M0 0H2.4M.7 0V.3M1.9 .3V.6"/></pattern>
<pattern id="tile" width=".5" height=".5" patternUnits="userSpaceOnUse"><path d="M0 0H.5M0 0V.5"/></pattern>
<pattern id="spots" width="2.6" height="2.2" patternUnits="userSpaceOnUse"><ellipse cx=".5" cy=".5" rx=".34" ry=".2"/><circle cx="1.5" cy=".3" r=".09"/><ellipse cx="2" cy="1.2" rx=".26" ry=".36"/><circle cx=".9" cy="1.4" r=".14"/><circle cx="1.25" cy="1.75" r=".06"/><circle cx=".25" cy="1.7" r=".1"/><ellipse cx="1.35" cy="1" rx=".12" ry=".07"/><circle cx="2.4" cy=".35" r=".12"/><circle cx="2.35" cy="1.95" r=".07"/></pattern>
</defs>`;

/**
 * Квартира на странице. onTap(id, on) зовётся, когда посетитель нажал на предмет;
 * для окон on говорит, прибавить или убавить одно.
 */
export function flat(host, onTap) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("role", "img");
  host.append(svg);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let pins = [], films = [], lit = new Set(), key = "", frame = 0, box0 = null, picked = {}, included = [];

  const fit = () => {
    if (!box0) return;
    const r = svg.getBoundingClientRect();
    const k = Math.min(svg.clientWidth / box0[2], svg.clientHeight / box0[3]);
    if (r.width) svg.style.setProperty("--pin", 1 / k);
  };
  new ResizeObserver(fit).observe(svg);

  function build(rooms, baths, offered) {
    const f = FLATS[rooms], list = f.rooms.map((r) => [...r]), bath = list.at(-1), walls = f.walls.map((w) => [...w]);
    for (let i = 1; i < baths; i++) {
      const w = 1.45, d = 1.5, x = bath[1] - w * i, y = f.d - d;
      list.push(["wc", x, y, w, d]);
      walls.push(["y", y, x, x + w], ["x", x, y, f.d, y + 0.35]);
    }
    const boxes = [], rugs = [], pin = [];
    const put = (x, y, z, w, d, h, c, tag, at) => {
      if (tag && !offered.includes(tag)) tag = at = undefined;
      boxes.push({ x, y, z, w, d, h, c, tag });
      if (at) pin.push([tag, ...at]);
    };
    const T = 0.1, LOW = 0.34, HIGH = 2.35;
    put(-0.14, -0.14, 0, 0.14, f.d + 0.14, HIGH, "wall");
    put(0, -0.14, 0, f.w, 0.14, HIGH, "wall");
    walls.push(["x", f.w + T / 2, 0, f.d], ["y", f.d + T / 2, 0, f.w + T, f.door]);
    for (const [axis, at, from, to, ...doors] of walls) {
      let a = from;
      for (const g of [...doors.sort((p, q) => p - q), null]) {
        const b = g ?? to;
        if (b - a > 0.02) axis === "x" ? put(at - T / 2, a + (a === from && from ? T / 2 : 0), 0, T, b - a - (g ? 0 : T / 2) - (a === from && from ? T / 2 : 0), LOW, "wall") : put(a, at - T / 2, 0, b - a, T, LOW, "wall");
        a = b + 0.9;
      }
    }
    list.forEach((r) => furnish(r, put, (...q) => rugs.push(q)));
    windows(f.rooms).forEach(([axis, at, len], i) => {
      const z = 0.98, h = 1.12, n = Math.max(1, Math.round(len / 0.75)), on = offered.includes("window");
      const p = (a, l, z, h, t, c) => (axis === "y" ? put(a, 0, z, l, t, h, c) : put(0, a, z, t, l, h, c));
      const start = boxes.length;
      p(at, len, z, h, 0.03, "frame");
      for (let j = 0; j < n; j++) p(at + 0.06 + (j * (len - 0.06)) / n, (len - 0.06) / n - 0.06, z + 0.06, h - 0.12, 0.04, "glass");
      if (on) {
        for (const b of boxes.slice(start)) b.tag = `window${i}`;
        const c = at + len / 2;
        pin.push([`window${i}`, ...(axis === "y" ? [c, 0.04, 1.54] : [0.04, c, 1.54])]);
      }
    });
    // пакет, коробка и ведро, пока не убрали после ремонта
    const junk = [];
    list.forEach(([kind, x, y, w, d], i) => {
      if (!/living|main|^bed|kid/.test(kind)) return;
      const n = boxes.length;
      put(x + w - 1.15, y + d - 1.05, 0, 0.62, 0.5, 0.42, "carton");
      put(x + w - 1.75, y + d - 0.85, 0, 0.32, 0.32, 0.36, "bucket");
      boxes.slice(n).forEach((b) => junk.push([b, i]));
    });
    for (const [b, i] of junk) b.c += ` junk j${i}`;

    const [L] = iso(0, f.d + T), [R] = iso(f.w + T, 0), top = -(HIGH * K + 0.12) * U, bot = ((f.w + f.d + 2 * T) / 2) * U;
    box0 = [L - 8, top - 4, R - L + 16, bot - top + 10];
    const m = `matrix(${C * U} ${U / 2} ${-C * U} ${U / 2} 0 0)`, wet = /bath|wc|kitchen/;
    svg.setAttribute("viewBox", box0.map((n) => n.toFixed(1)).join(" "));
    svg.innerHTML = `${DEFS}<g transform="${m}">
      ${list.map(([k, x, y, w, d]) => `<rect class="floor ${wet.test(k) ? "wet" : ""}" x="${x}" y="${y}" width="${w}" height="${d}"/><rect class="grid" fill="url(#${wet.test(k) ? "tile" : "wood"})" x="${x}" y="${y}" width="${w}" height="${d}"/>`).join("")}
      ${rugs.map(([x, y, w, d]) => `<rect class="rug" x="${x}" y="${y}" width="${w}" height="${d}"/><rect class="rug2" x="${x + 0.12}" y="${y + 0.12}" width="${w - 0.24}" height="${d - 0.24}"/>`).join("")}
      ${list.map(([, x, y, w, d]) => `<g class="film"><rect class="dust" x="${x}" y="${y}" width="${w}" height="${d}"/><rect class="spots" x="${x}" y="${y}" width="${w}" height="${d}"/><rect class="mop" x="${x}" y="${y}" width=".16" height="${d}"/></g>`).join("")}
    </g>${sort(boxes).map(box).join("")}
    <g class="pins">${pin.map(([t, x, y, z]) => { const [a, b] = iso(x, y, z); return `<g class="pin" data-x="${t}" style="--at:translate(${a}px,${b}px)"><circle r="11"/><path class="plus" d="M-4.500 0H4.500M0-4.500V4.500"/><path class="tick" d="M-4.500 .3-1.300 3.500 4.800-3.200"/></g>`; }).join("")}</g>`;
    pins = [...svg.querySelectorAll(".pin")];
    films = [...svg.querySelectorAll(".film")].map((g, i) => ({ g, r: list[i], junk: [...svg.querySelectorAll(`.j${i}`)] }));
    fit();
  }

  /** Швабра проходит комнаты одну за другой и снимает грязь. */
  function clean(wait) {
    cancelAnimationFrame(frame);
    const set = ({ g, r: [, x, , w], junk }, p) => {
      const [dust, spots, mop] = g.children;
      for (const e of [dust, spots]) {
        e.setAttribute("x", x + w * p);
        e.setAttribute("width", w * (1 - p));
      }
      mop.setAttribute("x", x + (w - 0.16) * p);
      mop.style.opacity = p > 0 && p < 1 ? 1 : 0;
      for (const j of junk) j.classList.toggle("gone", p > 0.75);
    };
    if (calm.matches) return films.forEach((f) => set(f, 1));
    films.forEach((f) => set(f, 0));
    let t0;
    const step = (t) => {
      t0 ??= t + wait;
      let busy = false;
      films.forEach((f, i) => {
        const p = Math.min(1, Math.max(0, (t - t0 - i * 230) / 850));
        if (p < 1) busy = true;
        set(f, p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p));
      });
      if (busy) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }

  function paint() {
    const wins = pins.filter((p) => p.dataset.x.startsWith("window"));
    const n = Math.min(picked.window ?? 0, wins.length);
    for (const id of [...lit]) if (!wins.some((p) => p.dataset.x === id)) lit.delete(id);
    for (const p of wins) if (lit.size < n) lit.add(p.dataset.x);
    while (lit.size > n) lit.delete([...lit].at(-1));
    for (const e of svg.querySelectorAll("[data-x]")) {
      const id = e.dataset.x, got = included.includes(id);
      e.classList.toggle("on", got || lit.has(id) || !!picked[id]);
      e.classList.toggle("got", got);
    }
  }

  const near = (e) => {
    let best = null, d = 34;
    for (const p of pins) {
      const r = p.getBoundingClientRect(), q = Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2);
      if (q < d && !p.classList.contains("got")) [best, d] = [p, q];
    }
    return best;
  };
  svg.addEventListener("pointermove", (e) => { svg.style.cursor = near(e) ? "pointer" : ""; });
  svg.addEventListener("click", (e) => {
    const p = near(e);
    if (!p) return;
    const id = p.dataset.x, on = !p.classList.contains("on"), win = id.startsWith("window");
    if (win) on ? lit.add(id) : lit.delete(id);
    const text = onTap(win ? "window" : id, on), a = host.getBoundingClientRect(), r = p.getBoundingClientRect();
    if (!text) return;
    const s = document.createElement("span");
    s.className = "fly";
    s.textContent = text;
    s.style.left = `${r.x - a.x + r.width / 2}px`;
    s.style.top = `${r.y - a.y}px`;
    host.append(s);
    setTimeout(() => s.remove(), 1000);
  });

  return function draw({ rooms, baths, area, extras, type, offered }) {
    const next = `${rooms}/${baths}`, first = !key, moved = !key.startsWith(`${next}/`), again = key !== `${next}/${type.id}`;
    if (moved) build(rooms, baths, offered);
    key = `${next}/${type.id}`;
    picked = extras;
    included = type.includes ?? [];
    svg.dataset.dirt = type.dirt;
    svg.setAttribute("aria-label", `Квартира в разрезе, ${area} м²`);
    svg.style.scale = Math.min(1, Math.max(0.8, 0.94 * Math.sqrt(area / [28, 40, 54, 76, 104][rooms]))).toFixed(3);
    paint();
    if (moved || again) clean(first ? 700 : 350);
  };
}
