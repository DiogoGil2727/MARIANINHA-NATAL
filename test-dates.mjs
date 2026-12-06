#!/usr/bin/env node
/* Unit tests for the calendar logic:  node tools/test-dates.mjs */
import { dateKeyInZone, buildDays, dayStatus, isUnlocked, msUntilMidnightInZone } from "../src/core/dates.js";
let pass = 0, fail = 0;
const eq = (name, a, b) => { if (JSON.stringify(a) === JSON.stringify(b)) pass++; else { fail++; console.error(`✗ ${name}: got ${JSON.stringify(a)}, expected ${JSON.stringify(b)}`); } };
const TZ = "Europe/Lisbon";
const days = buildDays("2026-12-05", "2026-12-24");
eq("20 days", days.length, 20);
eq("first is 5", days[0].n, 5); eq("last is 24", days.at(-1).n, 24);
eq("every day present", days.map((d) => d.n), Array.from({ length: 20 }, (_, i) => i + 5));
// Lisbon is UTC+0 in December
eq("23:59:59 UTC is still the 5th in Lisbon", dateKeyInZone(Date.UTC(2026, 11, 5, 23, 59, 59), TZ), "2026-12-05");
eq("00:00 UTC is the 6th in Lisbon", dateKeyInZone(Date.UTC(2026, 11, 6, 0, 0, 0), TZ), "2026-12-06");
// A user in New York at 20:00 on Dec 5 local time is already Dec 6 in Lisbon (01:00)
eq("NY evening → Lisbon next day", dateKeyInZone(Date.UTC(2026, 11, 6, 1, 0), TZ), "2026-12-06");
// A user in Tokyo at 08:00 Dec 6 local is still Dec 5 in Lisbon (23:00)
eq("Tokyo morning → Lisbon previous day", dateKeyInZone(Date.UTC(2026, 11, 5, 23, 0), TZ), "2026-12-05");
eq("before start: everything locked", days.filter((d) => dayStatus(d, "2026-12-04", {}) !== "locked").length, 0);
eq("Dec 5: only day 5 open", days.filter((d) => dayStatus(d, "2026-12-05", {}) === "available").map((d) => d.n), [5]);
eq("Dec 12: 8 doors open", days.filter((d) => isUnlocked(d.key, "2026-12-12")).length, 8);
eq("Dec 12: day 13 locked", dayStatus(days[8], "2026-12-12", {}), "locked");
eq("future door stays locked even if marked completed", dayStatus(days[19], "2026-12-12", { 24: 1 }), "locked");
eq("completed shows completed", dayStatus(days[0], "2026-12-12", { 5: 1 }), "completed");
eq("Dec 24: all open", days.filter((d) => isUnlocked(d.key, "2026-12-24")).length, 20);
eq("January: all still open", days.filter((d) => isUnlocked(d.key, "2027-01-03")).length, 20);
eq("ms to midnight at 23:00", msUntilMidnightInZone(Date.UTC(2026, 11, 10, 23, 0, 0), TZ), 3600000);
console.log(fail ? `\n${fail} failed, ${pass} passed` : `✓ all ${pass} calendar tests passed`);
process.exit(fail ? 1 : 0);
