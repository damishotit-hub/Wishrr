import { z } from "zod";
import { memberRecognitions } from "./member-recognition";

export const exportMembersSchema = z.array(z.object({
  id: z.string(), display_name: z.string().nullable(), username: z.string().nullable(),
  email: z.string().nullable(), location: z.string().nullable(), created_at: z.string().datetime({ offset: true }),
  is_giver: z.boolean(), is_receiver: z.boolean(),
}));
export type ExportMember = z.infer<typeof exportMembersSchema>[number];

export function memberExportRow(member: ExportMember) {
  return [member.display_name ?? "", member.username ? `@${member.username}` : "", member.email ?? "",
    member.location ?? "", new Date(member.created_at),
    memberRecognitions(member.is_receiver, member.is_giver).map((label) => label === "giver" ? "Giver" : "Receiver").join(", ")];
}

export async function createUserWorkbook(members: ExportMember[]) {
  const { Workbook } = await import("exceljs");
  const workbook = new Workbook();
  workbook.creator = "Wishr";
  const sheet = workbook.addWorksheet("Members", {
    views: [{ state: "frozen", ySplit: 4 }],
    pageSetup: { orientation: "landscape", paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
  });
  sheet.columns = [{ width: 30 }, { width: 26 }, { width: 44 }, { width: 32 }, { width: 25 }, { width: 25 }];
  sheet.mergeCells("A1:F1");
  sheet.getCell("A1").value = "Wishr · Member directory";
  sheet.getCell("A1").font = { name: "Arial", size: 20, bold: true, color: { argb: "FF252529" } };
  sheet.getRow(1).height = 42;
  sheet.mergeCells("A2:F2");
  sheet.getCell("A2").value = `${members.length.toLocaleString()} members · Exported ${new Date().toISOString().slice(0, 10)} · Private, admin use only · Dates in UTC`;
  sheet.getCell("A2").font = { name: "Arial", size: 11, color: { argb: "FF65656D" } };
  sheet.getRow(2).height = 28;
  sheet.getRow(3).height = 12;
  sheet.addRow(["Name", "Username", "Email", "City / State", "Join date (UTC)", "Giver / Receiver badges"]);
  const header = sheet.getRow(4);
  header.height = 32;
  header.eachCell((cell) => {
    cell.font = { name: "Arial", size: 11, bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF34343B" } };
    cell.alignment = { vertical: "middle", indent: 1, wrapText: true };
  });
  for (const member of members) {
    const values = memberExportRow(member);
    const row = sheet.addRow(values);
    const longest = Math.max(...values.map((value, i) => typeof value === "string" ? Math.ceil(value.length / ([28, 24, 42, 30, 23, 23][i] ?? 23)) : 1));
    row.height = Math.max(34, longest * 16 + 14);
    row.eachCell({ includeEmpty: true }, (cell) => {
      cell.font = { name: "Arial", size: 11, color: { argb: "FF252529" } };
      cell.alignment = { vertical: "middle", wrapText: true, indent: 1 };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: row.number % 2 ? "FFF5F5F7" : "FFFFFFFF" } };
    });
    row.getCell(5).numFmt = "dd mmm yyyy hh:mm";
  }
  sheet.autoFilter = { from: "A4", to: `F${Math.max(4, sheet.rowCount)}` };
  sheet.pageSetup.printTitlesRow = "1:4";
  return workbook;
}

export function downloadUserWorkbook(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}