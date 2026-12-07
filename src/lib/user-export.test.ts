import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createUserWorkbook, exportMembersSchema, memberExportRow, type ExportMember } from "./user-export";

const member: ExportMember = { id: "member-1", display_name: "Ada Okafor", username: "ada", email: "ada@example.test", location: "Ikeja, Lagos", created_at: "2026-12-07T08:15:00Z", is_giver: true, is_receiver: true };
describe("admin member Excel export", () => {
  it("includes name, username, full email, location, join date and both badges", () => {
    assert.deepEqual(memberExportRow(member), ["Ada Okafor", "@ada", "ada@example.test", "Ikeja, Lagos", new Date("2026-12-07T08:15:00Z"), "Giver, Receiver"]);
  });
  it("does not invent badges for members with no public activity", () => {
    assert.equal(memberExportRow({ ...member, is_giver: false, is_receiver: false })[5], "");
  });
  it("exports every supplied member without the admin screen's 100-member limit", async () => {
    const members = Array.from({ length: 1105 }, (_, i) => ({ ...member, id: `member-${i}`, email: `member${i}@example.test` }));
    const workbook = await createUserWorkbook(members);
    const sheet = workbook.getWorksheet("Members");
    assert.ok(sheet);
    assert.equal(sheet.rowCount, 1109);
    assert.equal(sheet.getCell("C1109").value, "member1104@example.test");
    const { Workbook } = await import("exceljs");
    const reopened = new Workbook();
    await reopened.xlsx.load(await workbook.xlsx.writeBuffer());
    assert.equal(reopened.getWorksheet("Members")?.getCell("C5").value, "member0@example.test");
  });
  it("keeps formula-like names as literal text, not Excel formulas", async () => {
    const workbook = await createUserWorkbook([{ ...member, display_name: '=HYPERLINK("https://example.test")' }]);
    assert.equal(workbook.getWorksheet("Members")?.getCell("A5").type, 3);
  });
  it("rejects invalid member payloads rather than exporting misleading data", () => {
    assert.equal(exportMembersSchema.safeParse([{ ...member, is_giver: "yes" }]).success, false);
  });
});