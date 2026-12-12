import { test } from "node:test";
import assert from "node:assert/strict";
import { PLACES, CATEGORIES, ZONES, getPlace } from "../lib/places.js";

test("place list has about 15 places with unique ids", () => {
  assert.equal(PLACES.length, 15);
  assert.equal(new Set(PLACES.map((p) => p.id)).size, PLACES.length);
});

test("every place is inside Singapore and has a known category and zone", () => {
  const zoneIds = ZONES.map((z) => z.id);
  for (const p of PLACES) {
    assert.ok(p.lat > 1.2 && p.lat < 1.48, `${p.id} lat`);
    assert.ok(p.lng > 103.6 && p.lng < 104.1, `${p.id} lng`);
    assert.ok(CATEGORIES.includes(p.category), `${p.id} category`);
    assert.ok(zoneIds.includes(p.zone), `${p.id} zone`);
  }
});

test("facts are only filled in with a checked date and an official source", () => {
  for (const p of PLACES) {
    const filled = [p.hours, p.price, p.website].some((v) => v !== null) || p.mrtChecked;
    if (filled) {
      assert.match(p.checkedOn ?? "", /^\d{4}-\d{2}-\d{2}$/, `${p.id} needs checkedOn`);
      assert.ok(p.sources.length > 0, `${p.id} needs a source`);
      for (const url of p.sources) assert.match(url, /^https:\/\//, `${p.id} source must be a https link`);
    }
    assert.equal(typeof p.mrt, "string", `${p.id} mrt`);
  }
});

test("getPlace returns null for unknown ids", () => {
  assert.equal(getPlace("not-a-place"), null);
  assert.equal(getPlace("merlion-park").name, "Merlion Park");
});
