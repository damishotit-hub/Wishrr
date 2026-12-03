import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { isChristmasSeason } from "./seasonal-theme";

describe("seasonal Christmas background", () => {
  it("shows Christmas gifting artwork in December", () => {
    assert.equal(isChristmasSeason(new Date(2026,11,3)),true);
    assert.equal(isChristmasSeason(new Date(2026,11,25)),true);
    assert.equal(isChristmasSeason(new Date(2027,0,3)),false);
    assert.equal(isChristmasSeason(new Date(2026,6,3)),false);
  });
});