import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { shouldShowSupportInvitation, isSupportInvitationPage } from "./support-invitation";

describe("platform support invitation", () => {
  it("requires both scrolling and an activity, never just opening the app", () => {
    assert.equal(shouldShowSupportInvitation({ scrolled: false, interacted: false, dismissed: false }), false);
    assert.equal(shouldShowSupportInvitation({ scrolled: true, interacted: false, dismissed: false }), false);
    assert.equal(shouldShowSupportInvitation({ scrolled: false, interacted: true, dismissed: false }), false);
    assert.equal(shouldShowSupportInvitation({ scrolled: true, interacted: true, dismissed: false }), true);
  });
  it("does not repeat after dismissal", () => {
    assert.equal(shouldShowSupportInvitation({ scrolled: true, interacted: true, dismissed: true }), false);
  });
  it("keeps signup, messages, creation and admin workflows uninterrupted", () => {
    for (const path of ["/auth", "/messages", "/messages/123", "/new", "/giveaways/new", "/admin", "/dashboard"]) assert.equal(isSupportInvitationPage(path), false);
    for (const path of ["/", "/explore", "/wish/123", "/giveaways/123"]) assert.equal(isSupportInvitationPage(path), true);
  });
});