import { ROOMS, order, price, typeOf, days, dayText, phone, plural } from "./price.js";
import { flat } from "./scene.js";

const c = JSON.parse(document.getElementById("client").textContent);
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (x) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[x]);
const calm = matchMedia("(prefers-reduced-motion: reduce)");

const BYN = '<svg class="cur" viewBox="0 0 216 250" role="img" aria-label="белорусских рублей"><path fill-rule="evenodd" d="M28 0H190V30H61V107H144.500A71.500 71.500 0 0 1 144.500 250H28ZM61 136V221H138.500A42.500 42.500 0 0 0 138.500 136Z"/><path d="M0 163H123V191H0Z"/></svg>';
const sign = c.currency === "BYN" ? BYN : ` ${esc({ EUR: "€", USD: "$", PLN: "zł", RUB: "₽", MDL: "lei" }[c.currency] ?? c.currency)}`;
const num = (n) => n.toLocaleString("ru-RU");
const money = (n) => `<span class="money">${num(n)}${sign}</span>`;

let o = order(c, {});
const when = { day: null, time: null };

/* разметка из настроек клиента */
const pick = (name, list, cls = "") =>
  `<div class="tiles ${cls}">${list.map(([v, html, on, off]) => `<label class="tile"><input type="radio" name="${name}" value="${esc(v)}"${on ? " checked" : ""}${off ? " disabled" : ""}><span>${html}</span></label>`).join("")}</div>`;
const group = (id, title, body) => `<fieldset id="${id}"><legend>${title}</legend>${body}</fieldset>`;

$("form").innerHTML = [
  group("g-type", "Какая уборка нужна", pick("type", c.types.map((t, i) => [t.id, `<b>${esc(t.title)}</b><i>${esc(t.note)}</i><em>от ${money(t.min)}</em>`, !i]), "wide")),
  group("g-flat", "Ваша квартира",
    `<div class="row"><span class="cap" id="c-rooms">Комнат</span>${pick("rooms", ROOMS.map((r, i) => [i, r.title, i === o.rooms]), "even")}</div>
     <div class="row"><span class="cap" id="c-baths">Санузлов</span>${pick("baths", [1, 2, 3].map((n) => [n, n, n === 1]), "even")}</div>
     <div class="row area"><label class="cap" for="area">Площадь</label><output id="area-out" for="area"></output><input type="range" id="area" name="area" min="${c.area.min}" max="${c.area.max}" step="1"></div>`),
  group("g-extra", "Что ещё отмыть", `<div class="tiles two">${c.extras.map((e) => (e.max > 1
    ? `<div class="tile count" data-e="${e.id}"><span><b>${esc(e.title)}</b><em>${money(e.price)} за штуку</em></span><div class="step"><button type="button" data-d="-1" aria-label="${esc(e.title)}: меньше">−</button><output>0</output><button type="button" data-d="1" aria-label="${esc(e.title)}: больше">+</button></div></div>`
    : `<label class="tile" data-e="${e.id}"><input type="checkbox" name="x-${e.id}"><span><b>${esc(e.title)}</b><em></em></span></label>`)).join("")}</div>`),
  group("g-repeat", "Как часто приезжать", pick("repeat", c.repeat.map((r, i) => [r.id, `<b>${esc(r.title)}</b>${r.off ? `<em>скидка ${r.off}%</em>` : "<em>без скидки</em>"}`, !i]), "even")),
  group("g-when", "Когда приехать",
    `<div class="strip" id="days">${days(c).map((d) => `<label class="tile day"><input type="radio" name="day" value="${d}"><span><em>${dayText(d, { weekday: "short" })}</em><b>${dayText(d, { day: "numeric" })}</b><em>${dayText(d, { month: "short" }).replace(".", "")}</em></span></label>`).join("")}</div>
     <p class="err" id="e-day"></p>${pick("time", c.times.map((t) => [t, t]), "even")}<p class="err" id="e-time"></p>`),
  `<section class="bill" aria-label="Из чего сложилась цена"><ul id="bill"></ul></section>`,
  group("g-who", "Кому перезвонить",
    `<label class="field"><span>Имя</span><input name="name" autocomplete="given-name" maxlength="60" aria-describedby="e-name"></label><p class="err" id="e-name"></p>
     <label class="field"><span>Телефон</span><input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="24" placeholder="${c.phoneCode === "375" ? "+375 29 123-45-67" : `+${esc(c.phoneCode)}`}" aria-describedby="e-phone"></label><p class="err" id="e-phone"></p>
     <label class="field"><span>Адрес или пожелания, если есть</span><textarea name="note" rows="2" maxlength="500"></textarea></label>
     <label class="trap" aria-hidden="true">Сайт<input name="website" tabindex="-1" autocomplete="off"></label>
     <label class="check"><input type="checkbox" name="consent" aria-describedby="e-consent"><span>Согласен на обработку имени и телефона, чтобы со мной связались${c.privacyUrl ? `. <a href="${esc(c.privacyUrl)}" target="_blank" rel="noopener">Подробнее</a>` : ""}</span></label><p class="err" id="e-consent"></p>`),
  `<button class="go send" id="send">Отправить заявку</button><p class="err" id="e-form" role="alert"></p>
   <footer>${c.demo ? "Это демо: компания, телефон и цены выдуманы." : ""} <span>Сделано в VORQEN</span></footer>`,
].join("");

const form = $("form"), f = form.elements;

/* квартира: нажатие на предмет меняет то же, что и список справа */
const draw = flat($("flat"), (id, on) => {
  const e = c.extras.find((x) => x.id === id), was = o.extras[id] ?? 0;
  set({ extras: { ...o.extras, [id]: Math.max(0, Math.min(e.max ?? 1, was + (on ? 1 : -1))) } });
  const now = o.extras[id] ?? 0;
  return now === was ? "" : `${now > was ? "+" : "−"}${e.price}`;
});

let shown = 0, tick = 0;
function roll(to) {
  cancelAnimationFrame(tick);
  const el = $("total"), from = shown;
  if (!from || calm.matches) return void (el.innerHTML = money((shown = to)));
  let t0;
  const step = (t) => {
    t0 ??= t;
    const p = Math.min(1, (t - t0) / 380);
    shown = Math.round(from + (to - from) * (1 - (1 - p) ** 3));
    el.innerHTML = money(shown);
    if (p < 1) tick = requestAnimationFrame(step);
  };
  tick = requestAnimationFrame(step);
}

function set(change) {
  o = order(c, { ...o, ...change });
  show();
}

function show() {
  const t = typeOf(c, o.type), p = price(c, o);
  roll(p.total);
  $("time").textContent = `Около ${p.hours} ${plural(p.hours, "часа", "часов", "часов")}`;
  f.area.value = o.area;
  f.area.style.setProperty("--p", `${((o.area - c.area.min) / (c.area.max - c.area.min)) * 100}%`);
  $("area-out").textContent = `${o.area} м²`;
  f.rooms.value = o.rooms;
  f.baths.value = o.baths;
  for (const b of f.baths) b.disabled = +b.value > ROOMS[o.rooms].baths;
  $("g-repeat").hidden = !t.repeat;
  if (t.repeat) f.repeat.value = o.repeat;
  for (const e of c.extras) {
    const el = form.querySelector(`[data-e="${e.id}"]`), n = o.extras[e.id] ?? 0, got = !!t.includes?.includes(e.id);
    el.classList.toggle("on", !!n);
    if (e.max > 1) {
      el.querySelector("output").textContent = n;
      const [less, more] = el.querySelectorAll("button");
      less.disabled = !n;
      more.disabled = n >= e.max;
    } else {
      const i = el.querySelector("input");
      i.checked = !!n || got;
      i.disabled = got;
      el.classList.toggle("got", got);
      el.querySelector("em").innerHTML = got ? "уже в цене" : money(e.price);
    }
  }
  $("bill").innerHTML = [...p.lines, ...(p.off ? [{ title: `${p.repeat.title}, скидка ${p.repeat.off}%`, sum: -p.off }] : [])]
    .map((l) => `<li><span>${esc(l.title)}</span>${money(l.sum)}</li>`).join("") + `<li class="all"><span>Итого</span>${money(p.total)}</li>`;
  draw({ ...o, type: t, offered: c.extras.map((e) => e.id) });
}

form.addEventListener("input", ({ target: e }) => {
  if (e.name === "area") set({ area: e.value });
  else if (e.name === "rooms") set({ rooms: e.value, area: ROOMS[e.value].area, baths: Math.min(o.baths, ROOMS[e.value].baths) });
  else if (["type", "baths", "repeat"].includes(e.name)) set({ [e.name]: e.value });
  else if (e.name.startsWith("x-")) set({ extras: { ...o.extras, [e.name.slice(2)]: e.checked ? 1 : 0 } });
  else if (e.name === "day" || e.name === "time") when[e.name] = e.value;
  if ($(`e-${e.name}`)) fail(e.name, "");
});
form.addEventListener("click", ({ target: e }) => {
  const d = e.closest?.("[data-d]");
  if (!d) return;
  const id = d.closest("[data-e]").dataset.e;
  set({ extras: { ...o.extras, [id]: (o.extras[id] ?? 0) + +d.dataset.d } });
});

/* заявка */
const FIELDS = ["day", "time", "name", "phone", "consent"];
function fail(name, text) {
  $(`e-${name}`).textContent = text;
  const el = f[name];
  if (el instanceof Element) el.setAttribute("aria-invalid", !!text);
}
function faults(list) {
  for (const n of FIELDS) fail(n, list[n] ?? "");
  const first = FIELDS.find((n) => list[n]);
  if (!first) return false;
  const el = f[first] instanceof Element ? f[first] : f[first][0];
  el.focus({ preventScroll: true });
  el.closest("fieldset").scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "start" });
  return true;
}

form.addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const send = $("send");
  if (send.disabled) return;
  $("e-form").textContent = "";
  if (faults({
    ...(!when.day && { day: "Выберите день" }),
    ...(!when.time && { time: "Выберите время" }),
    ...(!f.name.value.trim() && { name: "Напишите, как к вам обращаться" }),
    ...(!phone(f.phone.value, c.phoneCode) && { phone: "Проверьте номер: не хватает цифр или есть лишние" }),
    ...(!f.consent.checked && { consent: "Без согласия мы не можем принять заявку" }),
  })) return;
  if (c.local) {
    const { message } = await import("./message.js");
    return done({ demo: message(c, o, { ...when, name: f.name.value.trim(), phone: phone(f.phone.value, c.phoneCode), note: f.note.value.trim() }) });
  }
  send.disabled = true;
  send.textContent = "Отправляем…";
  let r = {};
  try {
    const res = await fetch("api/lead", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ client: c.id, ...o, ...when, name: f.name.value, phone: f.phone.value, note: f.note.value, website: f.website.value, consent: f.consent.checked }),
      signal: AbortSignal.timeout(30_000),
    });
    r = await res.json();
  } catch {}
  send.disabled = false;
  send.textContent = "Отправить заявку";
  if (r.ok) return done(r);
  if (!r.fields || !faults(r.fields)) $("e-form").textContent = r.error ?? `Нет связи. Попробуйте ещё раз или позвоните: ${c.phone}`;
});

function done(r) {
  const test = r.demo && !r.sent, call = `Перезвоним, чтобы подтвердить время: ${dayText(when.day)}, ${when.time}.`;
  document.body.classList.add("sent");
  form.innerHTML = `<div class="done" tabindex="-1"><h2>${test ? "Готово, но это демо" : "Заявка отправлена"}</h2>
    <p>${test ? `Заявка никуда не ушла. На сайте клиента здесь будет написано: «${call}»` : call}</p>
    ${r.demo ? `<div class="demo"><p>${test ? "А хозяину в Telegram придёт вот это:" : "Заявка уже в Telegram у хозяина:"}</p><div class="tg"><b>Заявки ${esc(c.name)}</b><pre>${esc(r.demo)}</pre></div></div>` : ""}
    <button type="button" class="go" id="again">Посчитать ещё раз</button></div>`;
  $("again").onclick = () => location.reload();
  const box = form.firstElementChild;
  box.focus({ preventScroll: true });
  box.scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "start" });
}

/* кнопка рядом с ценой ведёт к выбору дня и прячется, когда посетитель уже там */
$("go").onclick = () => $("g-when").scrollIntoView({ behavior: calm.matches ? "auto" : "smooth", block: "start" });
new IntersectionObserver(([e]) => document.body.classList.toggle("there", e.isIntersecting || e.boundingClientRect.top < 0), { rootMargin: "0px 0px -35% 0px" }).observe($("g-when"));

show();
