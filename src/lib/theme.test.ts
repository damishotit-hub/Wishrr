import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { nextTheme, normalizeTheme, themeToggleLabel } from "./theme";

describe("Wishr appearance controls", () => {
  it("keeps light mode as the default and only accepts an explicit dark preference", () => {
    assert.equal(normalizeTheme(null), "light");
    assert.equal(normalizeTheme("light"), "light");
    assert.equal(normalizeTheme("system"), "light");
    assert.equal(normalizeTheme("dark"), "dark");
  });

  it("turns dark mode on and off", () => {
    assert.equal(nextTheme("light"), "dark");
    assert.equal(nextTheme("dark"), "light");
  });

  it("describes the action rather than the current mode", () => {
    assert.equal(themeToggleLabel("light"), "Switch to dark mode");
    assert.equal(themeToggleLabel("dark"), "Switch to light mode");
  });
});
