import { test } from "node:test";
import assert from "node:assert/strict";
import { filterFavourites } from "./filterFavourites.js";

const list = [{ id: 1 }, { id: 4 }, { id: 7 }];

test("shows everything when the filter is off", () => {
  assert.deepStrictEqual(filterFavourites(list, [4], false), list);
});

test("shows only favourites when the filter is on", () => {
  assert.deepStrictEqual(filterFavourites(list, [4], true), [{ id: 4 }]);
});

test("shows nothing when there are no favourites", () => {
  assert.deepStrictEqual(filterFavourites(list, [], true), []);
});
