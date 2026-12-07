export type Row = Record<string, unknown>;
export type ColType = "number" | "date" | "text";
export interface Column {
  name: string;
  type: ColType;
  unique: number;
}
export interface Analysis {
  columns: Column[];
  numeric: Column[];
  categorical: Column[];
  dateCol: Column | undefined;
  kpis: { label: string; value: number; kind: "sum" | "count" | "avg" }[];
}

const toNum = (v: unknown): number | null => {
  if (typeof v === "number" && isFinite(v)) return v;
  if (typeof v === "string") {
    const n = Number(v.replace(/[,\s٬]/g, ""));
    return v.trim() !== "" && isFinite(n) ? n : null;
  }
  return null;
};

const isDate = (v: unknown) =>
  v instanceof Date || (typeof v === "string" && /^\d{4}-\d{1,2}(-\d{1,2})?/.test(v));

export function detectColumns(rows: Row[]): Column[] {
  const names = Object.keys(rows[0] ?? {});
  return names.map((name) => {
    const vals = rows.map((r) => r[name]).filter((v) => v !== null && v !== undefined && v !== "");
    const nums = vals.filter((v) => toNum(v) !== null).length;
    const dates = vals.filter(isDate).length;
    const unique = new Set(vals.map(String)).size;
    let type: ColType = "text";
    if (vals.length && dates / vals.length > 0.8) type = "date";
    else if (vals.length && nums / vals.length > 0.8) type = "number";
    return { name, type, unique };
  });
}

export function analyze(rows: Row[]): Analysis {
  const columns = detectColumns(rows);
  const numeric = columns.filter((c) => c.type === "number");
  const categorical = columns.filter((c) => c.type === "text" && c.unique > 1 && c.unique <= 50);
  const dateCol = columns.find((c) => c.type === "date");
  const kpis: Analysis["kpis"] = [{ label: "عدد الصفوف", value: rows.length, kind: "count" }];
  numeric.slice(0, 3).forEach((c) => {
    const s = rows.reduce((a, r) => a + (toNum(r[c.name]) ?? 0), 0);
    kpis.push({ label: `إجمالي ${c.name}`, value: s, kind: "sum" });
  });
  return { columns, numeric, categorical, dateCol, kpis };
}

export function groupSum(rows: Row[], by: string, val: string, limit = 10) {
  const m = new Map<string, number>();
  rows.forEach((r) => {
    const k = String(r[by] ?? "—");
    m.set(k, (m.get(k) ?? 0) + (toNum(r[val]) ?? 0));
  });
  return [...m.entries()]
    .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

export function timeSeries(rows: Row[], dateCol: string, val: string) {
  const m = new Map<string, number>();
  rows.forEach((r) => {
    const d = r[dateCol];
    const s = d instanceof Date ? d.toISOString() : String(d ?? "");
    const k = s.slice(0, 7);
    if (!k) return;
    m.set(k, (m.get(k) ?? 0) + (toNum(r[val]) ?? 0));
  });
  return [...m.entries()].sort((x, y) => x[0].localeCompare(y[0])).map(([name, value]) => ({ name, value: Math.round(value) }));
}

export function toCsv(rows: Row[], maxChars = 30000) {
  if (!rows.length) return "";
  const cols = Object.keys(rows[0] ?? {});
  const esc = (v: unknown) => {
    const s = v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  let out = cols.join(",") + "\n";
  for (const r of rows) {
    const line = cols.map((c) => esc(r[c])).join(",") + "\n";
    if (out.length + line.length > maxChars) break;
    out += line;
  }
  return out;
}

export function sampleData(): Row[] {
  const cities = ["الرياض", "جدة", "الدمام", "مكة", "المدينة"];
  const products = ["قهوة مختصة", "تمر سكري", "عود", "عباية", "سماعات"];
  const rows: Row[] = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 240; i++) {
    const month = (i % 12) + 1;
    const qty = Math.floor(rnd() * 40) + 5;
    const price = [45, 80, 350, 220, 150][i % 5] ?? 50;
    rows.push({
      التاريخ: `2025-${String(month).padStart(2, "0")}-${String((i % 27) + 1).padStart(2, "0")}`,
      المدينة: cities[Math.floor(rnd() * 5)],
      المنتج: products[i % 5],
      الكمية: qty,
      المبيعات: qty * price,
    });
  }
  return rows;
}
