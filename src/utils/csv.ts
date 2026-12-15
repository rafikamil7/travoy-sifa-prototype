import type { TestResponse } from "../types";
export function csvCell(value: unknown) {
  let text = String(value ?? "");
  if (/^[\s]*[=+@-]/.test(text)) text = "'" + text;
  return `"${text.replaceAll('"', '""')}"`;
}
export function resultsCsv(rows: TestResponse[]) {
  const fields: (keyof TestResponse)[] = [
    "id",
    "recordedAt",
    "participant",
    "understanding",
    "decision",
    "consistency",
    "trust",
    "ease",
    "decisionSeconds",
    "feedback",
    "snapshot",
  ];
  return (
    "\ufeff" +
    [
      fields.map(csvCell).join(","),
      ...rows.map((row) =>
        fields.map((field) => csvCell(row[field])).join(","),
      ),
    ].join("\r\n")
  );
}
export function downloadCsv(rows: TestResponse[]) {
  const url = URL.createObjectURL(
    new Blob([resultsCsv(rows)], { type: "text/csv;charset=utf-8;" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = `sifa-user-testing-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
