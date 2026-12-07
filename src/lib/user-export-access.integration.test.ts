import { describe, it } from "node:test";
import assert from "node:assert/strict";

// Run against disposable admin and non-admin sessions; never log credentials or member rows.
const url = process.env["WISHR_EXPORT_TEST_URL"];
const key = process.env["WISHR_EXPORT_TEST_KEY"];
const admin = process.env["WISHR_EXPORT_ADMIN_TOKEN"];
const member = process.env["WISHR_EXPORT_MEMBER_TOKEN"];
const moderator = process.env["WISHR_EXPORT_MODERATOR_TOKEN"];
describe("admin-only member export access", { skip: !url || !key || !admin || !member || !moderator }, () => {
  async function request(token?: string) {
    assert.ok(url && key);
    return fetch(`${url}/rest/v1/rpc/admin_export_users`, {
      method: "POST", headers: { apikey: key, "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: "{}",
    });
  }
  it("allows admins to export members including email", async () => {
    const response = await request(admin);
    assert.equal(response.status, 200);
    const rows = await response.json() as Array<{ email: unknown }>;
    assert.ok(rows.length > 0);
    assert.ok(rows.every((row) => typeof row.email === "string"));
  });
  it("rejects ordinary members", async () => { assert.equal((await request(member)).status, 403); });
  it("rejects moderators", async () => { assert.equal((await request(moderator)).status, 403); });
  it("rejects guests", async () => { assert.ok([401, 403].includes((await request()).status)); });
});