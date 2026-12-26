import { test } from "node:test";
import assert from "node:assert/strict";
import { sortRoster } from "./sortRoster.js";
import { roster } from "../components/pokemon.js";

function ids(records) {
  return records.map((pokemon) => pokemon.id);
}

const sample = [7, 1, 4].map((id) => roster.find((pokemon) => pokemon.id === id));

test("number sorts by Pokédex number", () => {
  assert.deepStrictEqual(ids(sortRoster(sample, "number")), [1, 4, 7]);
});

test("nameAZ sorts names from A to Z", () => {
  assert.deepStrictEqual(ids(sortRoster(sample, "nameAZ")), [1, 4, 7]);
});

test("nameZA sorts names from Z to A", () => {
  assert.deepStrictEqual(ids(sortRoster(sample, "nameZA")), [7, 4, 1]);
});

test("sorting does not change the original list", () => {
  sortRoster(sample, "nameZA");
  assert.deepStrictEqual(ids(sample), [7, 1, 4]);
});

const statSample = [
  { id: 1, total: 300, stats: [45, 49, 49, 65, 65, 27] },
  { id: 2, total: 500, stats: [60, 62, 63, 80, 80, 20] },
  { id: 3, total: 300, stats: [39, 52, 43, 60, 50, 56] },
];

test("total sorts high to low, ties by number", () => {
  assert.deepStrictEqual(ids(sortRoster(statSample, "total")), [2, 1, 3]);
});

test("a single stat sorts high to low", () => {
  assert.deepStrictEqual(ids(sortRoster(statSample, "speed")), [3, 1, 2]);
});

test("missing stats fall back to number order", () => {
  const list = [{ id: 7, total: 314 }, { id: 4, total: 309 }];
  assert.deepStrictEqual(ids(sortRoster(list, "speed")), [4, 7]);
});
