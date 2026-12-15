"use client";
import { useState } from "react";
import { Download } from "lucide-react";
import { brl, fmtPct } from "@/lib/finance";
import { Card, Empty, Progress, Stat, Tabs } from "@/components/ui";
import { CategoryDonut, GrowthChart, IncomeExpenseChart, C } from "@/components/charts";
import { DISCLAIMER } from "@/lib/constants";

interface Month { key: string; label: string; income: number; expense: number; fixed: number; balance: number; cash: number; invested: number; netWorth: number; byCategory: Record<string, number> }
interface Data {
  months: Month[];
  totalDebt: number;
  totalInvested: number;
  investedPrincipal: number;
  netWorth: number;
  goals: { id: string; name: string; target: number; current: number; targetDate: string }[];
}

export function Reports({ data, userName }: { data: Data; userName: string }) {
  const [tab, setTab] = useState<"mensal" | "anual">("mensal");
  const [sel, setSel] = useState(data.months.length - 1);
  const m = data.months[sel];
  const prev = data.months[sel - 1];
  const year = data.months.reduce((a, x) => ({ income: a.income + x.income, expense: a.expense + x.expense }), { income: 0, expense: 0 });
  const yearCats: Record<string, number> = {};
  for (const x of data.months) for (const [k, v] of Object.entries(x.byCategory)) yearCats[k] = (yearCats[k] ?? 0) + v;
  const cats = tab === "mensal" ? m.byCategory : yearCats;
  const catRows = Object.entries(cats).sort((a, b) => b[1] - a[1]);
  const delta = (a: number, b?: number) => (b ? ((a - b) / b) * 100 : null);

  async function exportPdf() {
    const { jsPDF } = await import("jspdf");
    const autoTable = (await import("jspdf-autotable")).default;
    const doc = new jsPDF();
    const navy: [number, number, number] = [13, 34, 66];
    const gold: [number, number, number] = [194, 148, 36];
    doc.setFillColor(...navy);
    doc.rect(0, 0, 210, 28, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text("Minha Vida Financeira", 14, 13);
    doc.setFontSize(10);
    doc.setTextColor(...gold);
    doc.text(tab === "mensal" ? `Relatório mensal — ${m.label}` : `Relatório anual — ${data.months[0].label} a ${data.months.at(-1)!.label}`, 14, 21);
    doc.setTextColor(40, 40, 40);
    doc.setFontSize(9);
    doc.text(`Cliente: ${userName}   ·   Emitido em ${new Date().toLocaleDateString("pt-BR")}`, 14, 36);

    const summary =
      tab === "mensal"
        ? [["Receitas", brl(m.income)], ["Despesas", brl(m.expense)], ["Despesas fixas", brl(m.fixed)], ["Resultado do mês", brl(m.balance)], ["Taxa de poupança", fmtPct(m.income ? (m.balance / m.income) * 100 : 0)], ["Saldo acumulado", brl(m.cash)], ["Investimentos", brl(m.invested)]]
        : [["Receitas (12 meses)", brl(year.income)], ["Despesas (12 meses)", brl(year.expense)], ["Economia no período", brl(year.income - year.expense)], ["Taxa média de poupança", fmtPct(year.income ? ((year.income - year.expense) / year.income) * 100 : 0)], ["Total investido (atual)", brl(data.totalInvested)], ["Dívidas atuais", brl(data.totalDebt)], ["Patrimônio líquido estimado", brl(data.netWorth)]];
    autoTable(doc, { startY: 41, head: [["Resumo", "Valor"]], body: summary, theme: "grid", headStyles: { fillColor: navy }, styles: { fontSize: 9 } });
    let y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
    autoTable(doc, { startY: y, head: [["Despesas por categoria", "Valor", "%"]], body: catRows.map(([k, v]) => { const t = catRows.reduce((s, r) => s + r[1], 0); return [k, brl(v), fmtPct(t ? (v / t) * 100 : 0, 1)]; }), theme: "striped", headStyles: { fillColor: [5, 150, 105] }, styles: { fontSize: 9 } });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
    autoTable(doc, { startY: y, head: [["Mês", "Receitas", "Despesas", "Resultado", "Saldo acum.", "Investido"]], body: data.months.map((x) => [x.label, brl(x.income), brl(x.expense), brl(x.balance), brl(x.cash), brl(x.invested)]), theme: "striped", headStyles: { fillColor: navy }, styles: { fontSize: 8 } });
    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
    if (data.goals.length) {
      autoTable(doc, { startY: y, head: [["Meta", "Atual", "Objetivo", "Progresso", "Prazo"]], body: data.goals.map((g) => [g.name, brl(g.current), brl(g.target), fmtPct(g.target ? (g.current / g.target) * 100 : 0, 0), new Date(g.targetDate).toLocaleDateString("pt-BR", { timeZone: "UTC" })]), theme: "grid", headStyles: { fillColor: gold }, styles: { fontSize: 9 } });
      y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
    }
    doc.setFontSize(7);
    doc.setTextColor(120, 120, 120);
    const lines = doc.splitTextToSize(DISCLAIMER, 182);
    if (y > 270) { doc.addPage(); y = 20; }
    doc.text(lines, 14, Math.min(y + 4, 285));
    doc.save(`relatorio-${tab}-${tab === "mensal" ? m.key : "12-meses"}.pdf`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Relatórios</h1>
          <p className="text-sm text-slate-500">Resumo mensal e anual, comparação entre meses e progresso das metas.</p>
        </div>
        <button className="btn-gold" onClick={exportPdf}><Download size={16} /> Exportar PDF</button>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Tabs tabs={[{ id: "mensal", label: "Resumo mensal" }, { id: "anual", label: "Resumo anual (12 meses)" }]} value={tab} onChange={setTab} />
        {tab === "mensal" && (
          <select className="input mb-5 w-auto" value={sel} onChange={(e) => setSel(Number(e.target.value))} aria-label="Mês">
            {data.months.map((x, i) => <option key={x.key} value={i}>{x.label}</option>)}
          </select>
        )}
      </div>

      {tab === "mensal" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Receitas" value={brl(m.income)} hint={delta(m.income, prev?.income) !== null ? `${fmtPct(delta(m.income, prev?.income)!, 1)} vs mês anterior` : undefined} tone="emerald" />
          <Stat label="Despesas" value={brl(m.expense)} hint={delta(m.expense, prev?.expense) !== null ? `${fmtPct(delta(m.expense, prev?.expense)!, 1)} vs mês anterior` : undefined} tone="rose" />
          <Stat label="Resultado" value={brl(m.balance)} tone="gold" />
          <Stat label="Taxa de poupança" value={fmtPct(m.income ? (m.balance / m.income) * 100 : 0, 1)} tone="navy" />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Receitas no ano" value={brl(year.income)} tone="emerald" />
          <Stat label="Despesas no ano" value={brl(year.expense)} tone="rose" />
          <Stat label="Economia no ano" value={brl(year.income - year.expense)} tone="gold" />
          <Stat label="Patrimônio líquido" value={brl(data.netWorth)} hint={`Investido ${brl(data.totalInvested)} · dívidas ${brl(data.totalDebt)}`} tone="navy" />
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Comparação entre meses"><IncomeExpenseChart data={data.months.map((x) => ({ label: x.label, income: x.income, expense: x.expense }))} /></Card>
        <Card title={`Despesas por categoria ${tab === "mensal" ? `— ${m.label}` : "— 12 meses"}`}>
          {catRows.length ? <CategoryDonut data={catRows.map(([name, value]) => ({ name, value }))} /> : <Empty>Sem despesas no período.</Empty>}
        </Card>
        <Card title="Evolução das economias (saldo acumulado)">
          <GrowthChart data={data.months.map((x) => ({ label: x.label, cash: Math.round(x.cash) }))} xKey="label" series={[{ key: "cash", name: "Saldo acumulado", color: C.expense }]} height={240} />
        </Card>
        <Card title="Evolução dos investimentos">
          <GrowthChart data={data.months.map((x) => ({ label: x.label, invested: Math.round(x.invested) }))} xKey="label" series={[{ key: "invested", name: "Investido", color: C.income }]} height={240} />
        </Card>
      </div>

      <Card title="Tabela mês a mês">
        <div className="-mx-5 overflow-x-auto">
          <table className="table min-w-[640px]">
            <thead><tr><th className="pl-5">Mês</th><th className="text-right">Receitas</th><th className="text-right">Despesas</th><th className="text-right">Resultado</th><th className="text-right">Poupança</th><th className="pr-5 text-right">Saldo acumulado</th></tr></thead>
            <tbody>
              {data.months.map((x) => (
                <tr key={x.key}>
                  <td className="pl-5 font-medium">{x.label}</td>
                  <td className="text-right text-emerald-700">{brl(x.income)}</td>
                  <td className="text-right">{brl(x.expense)}</td>
                  <td className={`text-right font-semibold ${x.balance >= 0 ? "text-emerald-700" : "text-rose-700"}`}>{brl(x.balance)}</td>
                  <td className="text-right">{x.income ? fmtPct((x.balance / x.income) * 100, 1) : "—"}</td>
                  <td className="pr-5 text-right">{brl(x.cash)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Progresso das metas">
        {data.goals.length ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {data.goals.map((g) => {
              const p = g.target ? (g.current / g.target) * 100 : 0;
              return (
                <li key={g.id}>
                  <div className="mb-1 flex justify-between text-sm"><span className="font-medium">{g.name}</span><span className="text-slate-500">{fmtPct(p, 0)}</span></div>
                  <Progress value={p} tone={p >= 100 ? "emerald" : "gold"} />
                  <div className="mt-0.5 text-xs text-slate-500">{brl(g.current)} de {brl(g.target)}</div>
                </li>
              );
            })}
          </ul>
        ) : (
          <Empty>Nenhuma meta cadastrada.</Empty>
        )}
      </Card>
    </div>
  );
}
