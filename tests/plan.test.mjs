import { test } from "node:test";
import assert from "node:assert/strict";
import { planTrip, changedStops } from "../lib/samplePlanner.js";
import { getPlace } from "../lib/places.js";
import { checkMessage, checkTripOptions, MAX_CHARS } from "../lib/inputChecks.js";
import { POST } from "../app/api/plan/route.js";

const base = { days: 3, interests: ["Food"], budget: "Mid" };

test("plan has the asked number of days (1 to 5)", () => {
  for (let days = 1; days <= 5; days++) {
    assert.equal(planTrip({ ...base, days }).days.length, days);
  }
});

test("every stop is a place from our list, with exactly time, placeId and why", () => {
  const plan = planTrip({ ...base, days: 5 });
  for (const d of plan.days) {
    assert.ok(d.stops.length >= 1);
    for (const s of d.stops) {
      assert.deepEqual(Object.keys(s).sort(), ["placeId", "time", "why"]);
      assert.ok(getPlace(s.placeId), s.placeId);
    }
  }
});

test("plan text never mentions prices or opening hours", () => {
  const text = JSON.stringify(planTrip({ ...base, days: 5 })).toLowerCase();
  for (const word of ["$", "sgd", "price", "opening", "open from", "closes"]) {
    assert.ok(!text.includes(word), word);
  }
});

test("a place the user adds ends up in the plan, and shows as changed", () => {
  const before = planTrip({ ...base, days: 1 });
  const after = planTrip({ ...base, days: 1, include: ["singapore-zoo"] });
  assert.ok(after.days.some((d) => d.stops.some((s) => s.placeId === "singapore-zoo")));
  const changed = changedStops(before, after);
  assert.ok([...changed].some((k) => k.endsWith(":singapore-zoo")));
});

test("same options give no changed stops", () => {
  assert.equal(changedStops(planTrip(base), planTrip(base)).size, 0);
});

test("input checks: blank and too long messages, bad options", () => {
  assert.ok(checkMessage("   "));
  assert.equal(checkMessage("a".repeat(MAX_CHARS)), null);
  assert.ok(checkMessage("a".repeat(MAX_CHARS + 1)));
  assert.ok(checkTripOptions({ ...base, days: 0 }));
  assert.ok(checkTripOptions({ ...base, days: 2.5 }));
  assert.ok(checkTripOptions({ ...base, interests: ["Casinos"] }));
  assert.ok(checkTripOptions({ ...base, budget: "Huge" }));
  assert.ok(checkTripOptions({ ...base, include: ["not-a-place"] }));
  assert.equal(checkTripOptions(base), null);
});

function post(body) {
  return POST(new Request("http://x/api/plan", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }));
}

test("route returns a plan and a reply for good input", async () => {
  const res = await post({ message: "Plan my trip", ...base });
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.plan.days.length, 3);
  assert.equal(typeof data.reply, "string");
});

test("route rejects blank message, bad days and non-JSON with 400", async () => {
  assert.equal((await post({ message: " ", ...base })).status, 400);
  assert.equal((await post({ message: "hi", ...base, days: 9 })).status, 400);
  assert.equal((await post("not json")).status, 400);
});

test("adding a place changes only that one stop", () => {
  const before = planTrip({ ...base, days: 3 });
  const after = planTrip({ ...base, days: 3, include: ["universal-studios-singapore"] });
  assert.deepEqual([...changedStops(before, after)].map((k) => k.split(":")[1]), ["universal-studios-singapore"]);
});
