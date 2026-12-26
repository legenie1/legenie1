// Saves the public contribution calendar to assets/contributions.json, as [date, count] pairs.
import fs from "node:fs";

const res = await fetch("https://github.com/users/legenie1/contributions");
if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
const html = await res.text();

const dates = new Map();
for (const [tag] of html.matchAll(/<td\b[^>]*data-date=[^>]*>/g)) dates.set(tag.match(/\bid="([^"]+)"/)[1], tag.match(/data-date="([^"]+)"/)[1]);
const days = [];
for (const [, id, n] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contribution/g))
  if (dates.has(id)) days.push([dates.get(id), n === "No" ? 0 : Number(n.replace(/,/g, ""))]);
days.sort(([a], [b]) => (a < b ? -1 : 1));

// If GitHub changes its page, keep the last good file.
if (days.length < 360 || days.length !== dates.size) throw new Error(`Read ${days.length} of ${dates.size} days`);
fs.writeFileSync(new URL("../assets/contributions.json", import.meta.url), JSON.stringify(days) + "\n");
console.log(`${days.length} days, ${days.reduce((n, d) => n + d[1], 0)} contributions`);
