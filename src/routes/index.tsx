import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { FileSpreadsheet, Sparkles, Upload, Send, Loader2, Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { analyze, groupSum, sampleData, timeSeries, toCsv, type Row } from "@/lib/analyze";
import { askData } from "@/lib/ask.functions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "إكسل يتكلم — داشبورد ذكي من ملفك" },
      { name: "description", content: "ارفع ملف إكسل واحصل على داشبورد تلقائي واسأل بياناتك بالعربي." },
      { property: "og:title", content: "إكسل يتكلم" },
      { property: "og:description", content: "داشبورد تلقائي ومحادثة مع بياناتك بالعربي." },
    ],
  }),
  component: Index,
});

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
const fmt = (n: number) => new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 1 }).format(n);

function Index() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [fileName, setFileName] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const load = async (f: File) => {
    const wb = XLSX.read(await f.arrayBuffer(), { cellDates: true });
    const data = XLSX.utils.sheet_to_json<Row>(wb.Sheets[wb.SheetNames[0] ?? ""]!, { defval: "" });
    setRows(data);
    setFileName(f.name);
  };

  return (
    <div className="min-h-screen bg-background font-sans">
      <header className="bg-hero text-primary-foreground">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <div className="flex items-center gap-2 text-sm opacity-80">
            <FileSpreadsheet className="size-4" /> داشبورد ذكي بالعربي
          </div>
          <h1 className="mt-3 font-display text-5xl font-bold md:text-6xl">إكسل يتكلم</h1>
          <p className="mt-4 max-w-xl text-lg opacity-85">
            ارفع ملفك، يطلع لك داشبورد جاهز خلال ثواني، واسأل بياناتك بالعربي مثل ما تسأل زميلك.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <input ref={inputRef} type="file" accept=".xlsx,.xls,.csv" hidden
              onChange={(e) => e.target.files?.[0] && load(e.target.files[0])} />
            <Button size="lg" variant="secondary" onClick={() => inputRef.current?.click()}>
              <Upload /> ارفع ملف إكسل أو CSV
            </Button>
            <Button size="lg" variant="outline" className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              onClick={() => { setRows(sampleData()); setFileName("مبيعات تجريبية"); }}>
              جرّب ببيانات تجريبية
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        {rows && rows.length ? <Dashboard rows={rows} fileName={fileName} /> : (
          <div className="rounded-2xl border-2 border-dashed border-border p-16 text-center text-muted-foreground"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) load(f); }}>
            <Table2 className="mx-auto size-10 text-primary" />
            <p className="mt-4 text-lg">اسحب ملفك هنا، أو جرّب البيانات التجريبية</p>
            <p className="mt-1 text-sm">ملفك يبقى في متصفحك، وما يُرسل إلا جزء منه عند سؤال الذكاء الاصطناعي</p>
          </div>
        )}
     
      </main>

      <footer className="border-t border-border bg-background py-8">
        <div className="mx-auto max-w-6xl px-6 text-center">
          <p className="text-sm font-medium text-foreground">
            صُنع بكل عناية بواسطة لمياء الشمري
          </p>
          <a
            href="mailto:lamiaalbandar@gmail.com"
            className="mt-2 inline-block text-sm text-muted-foreground transition-colors hover:text-primary"
          >
            lamiaalbandar@gmail.com
          </a>
          <p className="mt-3 text-xs text-muted-foreground">
            © 2026 جميع الحقوق محفوظة
          </p>
        </div>
      </footer>
    </div>
  );
}


function Dashboard({ rows, fileName }: { rows: Row[]; fileName: string }) {
  const a = useMemo(() => analyze(rows), [rows]);
  const val = a.numeric[a.numeric.length - 1]?.name ?? "";
  const cat1 = a.categorical[0]?.name;
  const cat2 = a.categorical[1]?.name;
  const bar = cat1 && val ? groupSum(rows, cat1, val) : [];
  const pie = cat2 && val ? groupSum(rows, cat2, val, 6) : [];
  const line = a.dateCol && val ? timeSeries(rows, a.dateCol.name, val) : [];

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-sm text-muted-foreground">الملف</p>
          <h2 className="font-display text-2xl font-bold">{fileName}</h2>
        </div>
        <p className="text-sm text-muted-foreground">{a.columns.length} أعمدة</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {a.kpis.map((k) => (
          <Card key={k.label} className="p-5 shadow-soft">
            <p className="text-sm text-muted-foreground">{k.label}</p>
            <p className="mt-2 font-display text-3xl font-bold text-primary">{fmt(k.value)}</p>
          </Card>
        ))}
      </div>

      <AskBox rows={rows} columns={a.columns.map((c) => `${c.name} (${c.type})`).join("، ")} />

      <div className="grid gap-4 lg:grid-cols-2">
        {line.length > 1 && (
          <ChartCard title={`${val} حسب الشهر`} className="lg:col-span-2">
            <LineChart data={line}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} orientation="right" />
              <Tooltip /><Line dataKey="value" name={val} stroke="var(--chart-1)" strokeWidth={3} dot={false} />
            </LineChart>
          </ChartCard>
        )}
        {bar.length > 0 && (
          <ChartCard title={`${val} حسب ${cat1}`}>
            <BarChart data={bar}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} orientation="right" />
              <Tooltip /><Bar dataKey="value" name={val} fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ChartCard>
        )}
        {pie.length > 0 && (
          <ChartCard title={`توزيع ${val} حسب ${cat2}`}>
            <PieChart>
              <Pie data={pie} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={2}>
                {pie.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]!} />)}
              </Pie><Tooltip />
            </PieChart>
          </ChartCard>
        )}
      </div>

      <Card className="overflow-hidden">
        <div className="max-h-80 overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-secondary">
              <tr>{a.columns.map((c) => <th key={c.name} className="px-3 py-2 text-right font-semibold">{c.name}</th>)}</tr>
            </thead>
            <tbody>
              {rows.slice(0, 50).map((r, i) => (
                <tr key={i} className="border-t border-border">
                  {a.columns.map((c) => {
                    const v = r[c.name];
                    return <td key={c.name} className="px-3 py-2">{v instanceof Date ? v.toISOString().slice(0, 10) : String(v)}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function ChartCard({ title, children, className = "" }: { title: string; children: React.ReactElement; className?: string }) {
  return (
    <Card className={`p-5 ${className}`}>
      <h3 className="mb-4 font-semibold">{title}</h3>
      <div className="h-72" dir="ltr"><ResponsiveContainer>{children}</ResponsiveContainer></div>
    </Card>
  );
}

const SUGGESTIONS = ["وش أكثر شي مبيعاً؟", "أي شهر كان الأفضل؟", "عطني 3 ملاحظات مهمة"];

function AskBox({ rows, columns }: { rows: Row[]; columns: string }) {
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const ask = async (question: string) => {
    if (!question.trim() || loading) return;
    setQ(question); setLoading(true); setErr(""); setAnswer("");
    try {
      const res = await askData({ data: { question, csv: toCsv(rows), summary: `${rows.length} صف. الأعمدة: ${columns}` } });
      if ("error" in res && res.error) setErr(res.error); else setAnswer(res.answer ?? "");
    } catch { setErr("تعذر الاتصال، حاول مرة ثانية"); }
    setLoading(false);
  };

  return (
    <Card className="border-primary/30 p-6 shadow-soft">
      <div className="flex items-center gap-2 font-display text-xl font-bold">
        <Sparkles className="size-5 text-accent" /> اسأل بياناتك
      </div>
      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="مثلاً: وش أفضل مدينة بالمبيعات؟" className="h-11" />
        <Button type="submit" size="lg" disabled={loading}>{loading ? <Loader2 className="animate-spin" /> : <Send />} اسأل</Button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button key={s} onClick={() => ask(s)} className="rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground hover:bg-accent">{s}</button>
        ))}
      </div>
      {loading && <p className="mt-4 text-sm text-muted-foreground">جاري تحليل البيانات…</p>}
      {err && <p className="mt-4 text-sm text-destructive">{err}</p>}
      {answer && <div className="mt-4 whitespace-pre-wrap rounded-xl bg-muted p-4 leading-relaxed">{answer.replace(/\*\*/g, "")}</div>}
    </Card>
  );
}
