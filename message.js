import { price, dayText, typeOf, plural, ROOMS } from "./price.js";

/** Что хозяин увидит в Telegram. Простой текст: ничего из ввода не станет разметкой. */
export function message(c, o, who) {
  const p = price(c, o), sum = (n) => `${n} ${c.currency}`;
  const flat = o.rooms ? `${o.rooms} ${plural(o.rooms, "комната", "комнаты", "комнат")}` : ROOMS[0].title;
  return [
    `🧽 Новая заявка на ${sum(p.total)}`,
    "",
    `${typeOf(c, o.type).title} уборка`.replace("После ремонта уборка", "Уборка после ремонта"),
    `${flat}, ${o.area} м², ${o.baths} ${plural(o.baths, "санузел", "санузла", "санузлов")}`,
    ...c.extras.filter((e) => o.extras[e.id]).map((e) => `+ ${e.title}${o.extras[e.id] > 1 ? `, ${o.extras[e.id]} шт.` : ""}`),
    ...(p.off ? [`${p.repeat.title}, скидка ${p.repeat.off}% (${sum(p.off)})`] : []),
    "",
    `📅 ${dayText(who.day)}, ${who.time}`,
    `👤 ${who.name}`,
    `📞 ${who.phone}`,
    ...(who.note ? [`💬 ${who.note}`] : []),
  ].join("\n");
}
