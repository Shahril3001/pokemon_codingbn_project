import { test } from "node:test";
import assert from "node:assert/strict";
import { sortRoster } from "../src/sortRoster.js";
import { roster } from "../src/pokemon.js";

function ids(records) {
  return records.map((pokemon) => pokemon.id);
}

// Bulbasaur (1), Charmander (4), Squirtle (7), deliberately out of order.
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
