import { describe, it } from "node:test";
import { strict as assert } from "node:assert";
import { compareWishPriority } from "./wish-priority";

describe("Explore wish priority", () => {
  it("puts featured wishes before ordinary wishes", () => {
    const rows = [{ is_featured: false, urgency: "flexible", created_at: "2026-12-02" }, { is_featured: true, urgency: "flexible", created_at: "2026-12-01" }].sort(compareWishPriority);
    assert.equal(rows[0]?.is_featured, true);
  });
  it("puts urgent wishes ahead of newer ordinary wishes", () => {
    const rows = [{ is_featured: false, urgency: "flexible", created_at: "2026-12-02" }, { is_featured: false, urgency: "urgent", created_at: "2026-12-01" }].sort(compareWishPriority);
    assert.equal(rows[0]?.urgency, "urgent");
  });
});