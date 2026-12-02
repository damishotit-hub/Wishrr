import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { PLATFORM_SUPPORT_BANK, shouldOfferPlatformTip } from "./platform-support";

describe("Support Wishr", () => {
  it("uses the approved platform bank destination", () => {
    assert.deepEqual(PLATFORM_SUPPORT_BANK, { bank_name: "Opay", account_number: "9036413395", account_name: "David Damilola" });
  });
  it("offers an optional tip only when a giver covers the remaining wish amount", () => {
    assert.equal(shouldOfferPlatformTip(10000,10000), true);
    assert.equal(shouldOfferPlatformTip(9999,10000), false);
    assert.equal(shouldOfferPlatformTip(10000,0), false);
    assert.equal(shouldOfferPlatformTip(NaN,10000), false);
  });
});