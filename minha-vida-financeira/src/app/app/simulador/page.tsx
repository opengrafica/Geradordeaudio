"use client";
import { useMemo, useState } from "react";
import { clsx } from "clsx";
import { Save, TriangleAlert } from "lucide-react";
import { saveSimulation } from "@/lib/client";
import * as F from "@/lib/finance";
import { brl, fmtPct } from "@/lib/finance";
import { Card, Explain, Field, Notice, Stat } from "@/components/ui";
import { GrowthChart } from "@/components/charts";

type Product = "selic" | "ipca" | "pre" | "cdb" | "lci" | "fundo" | "fii" | "acoes" | "etf" | "custom";

interface Market { selic: string; cdi: string; ipca: string }

const PRODUCTS: { id: Product; name: string; risk: "Baixo" | "Médio" | "Alto"; note: string }[] = [
  { id: "selic", name: "Tesouro Selic", risk: "Baixo", note: "Pós-fixado, acompanha a Selic. Liquidez diária (D+1). Taxa de custódia B3 editável." },
  { id: "ipca", name: "Tesouro IPCA+", risk: "Baixo", note: "Inflação + taxa real. Sujeito a marcação a mercado se vendido antes do vencimento." },
  { id: "pre", name: "Tesouro Prefixado", risk: "Baixo", note: "Taxa definida na compra. Sujeito a marcação a mercado antes do vencimento." },
  { id: "cdb", name: "CDB", risk: "Baixo", note: "Emitido por bancos, rende % do CDI. Coberto pelo FGC até o limite vigente." },
  { id: "lci", name: "LCI / LCA", risk: "Baixo", note: "Isentas de IR para pessoa física. Geralmente têm carência mínima. Cobertas pelo FGC." },
  { id: "fundo", name: "Fundo de investimento", risk: "Médio", note: "Considera taxa de administração. Não modela come-cotas nem taxa de performance." },
  { id: "fii", name: "Fundos imobiliários", risk: "Alto", note: "Rendimentos mensais em regra isentos para PF; ganho de capital tributado em 20%. Cotas oscilam." },
  { id: "acoes", name: "Ações", risk: "Alto", note: "Retorno hipotético médio. Na prática há anos de perdas. IR de 15% sobre o lucro (isenção até R$ 20 mil/mês em vendas não considerada)." },
  { id: "etf", name: "ETFs", risk: "Alto", note: "Replica um índice. Retorno hipotético médio; IR de 15% sobre o ganho." },
  { id: "custom", name: "Personalizado", risk: "Médio", note: "Defina livremente taxa, custos e tributação." },
];

/** Premissas padrão de cada produto a partir dos indicadores de mercado informados (todas editáveis). */
function preset(p: Product, m: Market, x: { pctCdi: string; realRate: string; preRate: string; dy: string; appr: string; expected: string }) {
  const cdi = +m.cdi;
  switch (p) {
    case "selic": return { rate: +m.selic, fee: 0.2, tax: "regressive" as F.TaxMode, custom: 0 };
    case "ipca": return { rate: ((1 + +m.ipca / 100) * (1 + +x.realRate / 100) - 1) * 100, fee: 0.2, tax: "regressive" as F.TaxMode, custom: 0 };
    case "pre": return { rate: +x.preRate, fee: 0.2, tax: "regressive" as F.TaxMode, custom: 0 };
    case "cdb": return { rate: (cdi * +x.pctCdi) / 100, fee: 0, tax: "regressive" as F.TaxMode, custom: 0 };
    case "lci": return { rate: (cdi * +x.pctCdi) / 100, fee: 0, tax: "exempt" as F.TaxMode, custom: 0 };
    case "fundo": return { rate: (cdi * +x.pctCdi) / 100, fee: 0.8, tax: "regressive" as F.TaxMode, custom: 0 };
    case "fii": {
      const total = +x.dy + +x.appr;
      return { rate: total, fee: 0, tax: "custom" as F.TaxMode, custom: total > 0 ? (20 * Math.max(0, +x.appr)) / total : 0 };
    }
    case "acoes": return { rate: +x.expected, fee: 0, tax: "flat15" as F.TaxMode, custom: 0 };
    case "etf": return { rate: +x.expected, fee: 0.3, tax: "flat15" as F.TaxMode, custom: 0 };
    case "custom": return { rate: 10, fee: 0, tax: "regressive" as F.TaxMode, custom: 0 };
  }
}

const TAX_OPTS: { id: F.TaxMode; label: string }[] = [
  { id: "regressive", label: "IR regressivo (22,5% → 15%)" },
  { id: "exempt", label: "Isento" },
  { id: "flat15", label: "IR 15% sobre o ganho" },
  { id: "flat20", label: "IR 20% sobre o ganho" },
  { id: "custom", label: "Alíquota personalizada" },
];

export default function Simulador() {
  const [market, setMarket] = useState<Market>({ selic: "14.25", cdi: "14.15", ipca: "4.5" });
  const [extra, setExtra] = useState({ pctCdi: "100", realRate: "6.5", preRate: "13", dy: "10", appr: "2", expected: "12" });
  const [product, setProduct] = useState<Product>("selic");
  const [base, setBase] = useState({ initial: "5000", monthly: "500", term: "5", termUnit: "years" as "years" | "months" });
  const [override, setOverride] = useState<{ rate?: string; rateUnit: "year" | "month"; fee?: string; tax?: F.TaxMode; custom?: string }>({ rateUnit: "year" });
  const [saved, setSaved] = useState(false);

  const def = preset(product, market, extra);
  const annualRate = override.rate !== undefined && override.rate !== "" ? (override.rateUnit === "month" ? F.monthlyToAnnual(+override.rate) : +override.rate) : def.rate;
  const fee = override.fee !== undefined && override.fee !== "" ? +override.fee : def.fee;
  const tax = override.tax ?? def.tax;
  const customTax = override.custom !== undefined && override.custom !== "" ? +override.custom : def.custom;
  const months = Math.max(1, Math.round(base.termUnit === "years" ? +base.term * 12 : +base.term));

  const result = useMemo(
    () => F.simulateInvestment({ initial: +base.initial || 0, monthly: +base.monthly || 0, months, annualRate, annualFee: fee, inflation: +market.ipca, taxMode: tax, customTax }),
    [base.initial, base.monthly, months, annualRate, fee, market.ipca, tax, customTax],
  );
  const comparison = useMemo(
    () =>
      PRODUCTS.filter((p) => p.id !== "custom").map((p) => {
        const d = preset(p.id, market, extra);
        return { ...p, rate: d.rate, r: F.simulateInvestment({ initial: +base.initial || 0, monthly: +base.monthly || 0, months, annualRate: d.rate, annualFee: d.fee, inflation: +market.ipca, taxMode: d.tax, customTax: d.custom }) };
      }),
    [market, extra, base.initial, base.monthly, months],
  );
  const info = PRODUCTS.find((p) => p.id === product)!;
  const step = months > 120 ? 6 : months > 36 ? 3 : 1;
  const chart = result.schedule.filter((s) => s.month % step === 0 || s.month === months).map((s) => ({ mes: s.month % 12 === 0 && s.month ? `${s.month / 12}a` : `${s.month}m`, gross: s.gross, deposited: s.deposited, real: s.real }));

  const pick = (p: Product) => {
    setProduct(p);
    setOverride({ rateUnit: "year" });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Simulador de investimentos</h1>
        <p className="text-sm text-slate-500">Simule cenários com premissas transparentes e editáveis — incluindo IR, custos e inflação.</p>
      </div>
      <Notice tone="warn">
        <TriangleAlert size={16} className="mr-1 inline" /> As taxas pré-preenchidas são <strong>exemplos editáveis</strong> e podem estar desatualizadas. Consulte os valores vigentes (Banco Central, Tesouro Direto, sua corretora). Simulações não garantem rentabilidade e não são recomendação de investimento.
      </Notice>

      <Card title="1. Indicadores de mercado (premissas)">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Selic (% a.a.)"><input className="input" type="number" step="0.01" value={market.selic} onChange={(e) => setMarket({ ...market, selic: e.target.value })} /></Field>
          <Field label="CDI (% a.a.)"><input className="input" type="number" step="0.01" value={market.cdi} onChange={(e) => setMarket({ ...market, cdi: e.target.value })} /></Field>
          <Field label="Inflação estimada — IPCA (% a.a.)"><input className="input" type="number" step="0.01" value={market.ipca} onChange={(e) => setMarket({ ...market, ipca: e.target.value })} /></Field>
        </div>
      </Card>

      <Card title="2. Escolha o tipo de investimento">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {PRODUCTS.map((p) => (
            <button key={p.id} onClick={() => pick(p.id)} className={clsx("rounded-xl px-3 py-2.5 text-left text-sm transition", product === p.id ? "bg-navy-800 text-white" : "bg-white ring-1 ring-slate-200 hover:bg-slate-50")}>
              <div className="font-semibold">{p.name}</div>
              <div className={clsx("text-xs", product === p.id ? "text-gold-300" : "text-slate-500")}>Risco {p.risk.toLowerCase()}</div>
            </button>
          ))}
        </div>
        <p className="mt-3 text-sm text-slate-600">{info.note}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {["cdb", "lci", "fundo"].includes(product) && <Field label="% do CDI"><input className="input" type="number" step="1" value={extra.pctCdi} onChange={(e) => setExtra({ ...extra, pctCdi: e.target.value })} /></Field>}
          {product === "ipca" && <Field label="Taxa real (IPCA + % a.a.)"><input className="input" type="number" step="0.01" value={extra.realRate} onChange={(e) => setExtra({ ...extra, realRate: e.target.value })} /></Field>}
          {product === "pre" && <Field label="Taxa prefixada (% a.a.)"><input className="input" type="number" step="0.01" value={extra.preRate} onChange={(e) => setExtra({ ...extra, preRate: e.target.value })} /></Field>}
          {product === "fii" && (
            <>
              <Field label="Dividend yield (% a.a.)"><input className="input" type="number" step="0.1" value={extra.dy} onChange={(e) => setExtra({ ...extra, dy: e.target.value })} /></Field>
              <Field label="Valorização das cotas (% a.a.)"><input className="input" type="number" step="0.1" value={extra.appr} onChange={(e) => setExtra({ ...extra, appr: e.target.value })} /></Field>
            </>
          )}
          {["acoes", "etf"].includes(product) && <Field label="Retorno médio hipotético (% a.a.)"><input className="input" type="number" step="0.1" value={extra.expected} onChange={(e) => setExtra({ ...extra, expected: e.target.value })} /></Field>}
        </div>
      </Card>

      <Card title="3. Seus valores e prazo">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Valor inicial (R$)"><input className="input" type="number" step="0.01" value={base.initial} onChange={(e) => setBase({ ...base, initial: e.target.value })} /></Field>
          <Field label="Aporte mensal (R$)"><input className="input" type="number" step="0.01" value={base.monthly} onChange={(e) => setBase({ ...base, monthly: e.target.value })} /></Field>
          <Field label="Prazo">
            <div className="flex gap-2">
              <input className="input" type="number" min={1} value={base.term} onChange={(e) => setBase({ ...base, term: e.target.value })} />
              <select className="input w-28" value={base.termUnit} onChange={(e) => setBase({ ...base, termUnit: e.target.value as "years" | "months" })} aria-label="Unidade do prazo">
                <option value="years">anos</option>
                <option value="months">meses</option>
              </select>
            </div>
          </Field>
          <Field label="Rentabilidade bruta" hint={`Padrão do produto: ${fmtPct(def.rate)} a.a.`}>
            <div className="flex gap-2">
              <input className="input" type="number" step="0.01" placeholder={def.rate.toFixed(2)} value={override.rate ?? ""} onChange={(e) => setOverride({ ...override, rate: e.target.value })} />
              <select className="input w-24" value={override.rateUnit} onChange={(e) => setOverride({ ...override, rateUnit: e.target.value as "year" | "month" })} aria-label="Unidade da taxa">
                <option value="year">% a.a.</option>
                <option value="month">% a.m.</option>
              </select>
            </div>
          </Field>
          <Field label="Taxas e custos (% a.a.)" hint="Administração/custódia"><input className="input" type="number" step="0.01" placeholder={String(def.fee)} value={override.fee ?? ""} onChange={(e) => setOverride({ ...override, fee: e.target.value })} /></Field>
          <Field label="Tributação">
            <select className="input" value={tax} onChange={(e) => setOverride({ ...override, tax: e.target.value as F.TaxMode })}>
              {TAX_OPTS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            </select>
          </Field>
          {tax === "custom" && <Field label="Alíquota efetiva (%)"><input className="input" type="number" step="0.1" placeholder={customTax.toFixed(1)} value={override.custom ?? ""} onChange={(e) => setOverride({ ...override, custom: e.target.value })} /></Field>}
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat label="Total depositado" value={brl(result.totalDeposited)} tone="navy" />
        <Stat label="Juros recebidos (brutos)" value={brl(result.grossInterest)} tone="gold" />
        <Stat label="Patrimônio bruto" value={brl(result.grossBalance)} tone="emerald" />
        <Stat label="Imposto de renda estimado" value={brl(result.tax)} hint={`${fmtPct(result.effectiveTaxRate, 1)} dos juros`} tone="rose" />
        <Stat label="Patrimônio líquido estimado" value={brl(result.netBalance)} hint={`Ganho líquido: ${brl(result.netInterest)}`} tone="emerald" />
        <Stat label="Poder de compra estimado" value={brl(result.realBalance)} hint={`Em valores de hoje (IPCA ${market.ipca}% a.a.)`} tone="navy" />
      </div>

      <Card
        title="Evolução do patrimônio"
        action={
          <button
            className="btn-outline btn-sm"
            onClick={async () => {
              await saveSimulation("simulador", `${info.name}: ${brl(+base.initial)} + ${brl(+base.monthly)}/mês por ${months} meses`, { product, market, extra, base, annualRate, fee, tax, customTax }, { totalDeposited: result.totalDeposited, grossBalance: result.grossBalance, tax: result.tax, netBalance: result.netBalance, realBalance: result.realBalance });
              setSaved(true);
              setTimeout(() => setSaved(false), 2500);
            }}
          >
            <Save size={14} /> {saved ? "Salvo!" : "Salvar simulação"}
          </button>
        }
      >
        <GrowthChart data={chart} xKey="mes" series={[{ key: "gross", name: "Patrimônio bruto", color: "#00b894" }, { key: "deposited", name: "Total depositado", color: "#257de0" }, { key: "real", name: "Poder de compra", color: "#f47230", dashed: true }]} height={320} />
        <Explain title="Premissas e cálculo">
          <p>• Rentabilidade bruta considerada: <strong>{fmtPct(annualRate)} a.a.</strong>; custos de {fmtPct(fee)} a.a. → taxa efetiva {fmtPct(result.effectiveAnnualRate)} a.a. = {fmtPct(result.monthlyRate, 4)} a.m. (equivalência composta).</p>
          <p>• Saldo de cada mês: <code>saldo × (1 + i) + aporte</code>, com aportes no fim do mês, por {months} meses.</p>
          <p>• Imposto: calculado no resgate final sobre o ganho de cada aporte, conforme o tempo em que ficou aplicado ({TAX_OPTS.find((t) => t.id === tax)?.label}{tax === "custom" ? `: ${fmtPct(customTax, 1)}` : ""}).</p>
          <p>• Poder de compra: patrimônio líquido ÷ (1 + IPCA)^(anos). Não considera IOF, come-cotas, taxa de performance, variação de preços (marcação a mercado) ou riscos de crédito e mercado.</p>
          <p>• Rentabilidades de renda variável são <strong>hipotéticas</strong>: o desempenho real oscila e pode ser negativo.</p>
        </Explain>
      </Card>

      <Card title="Comparativo rápido com as mesmas premissas">
        <div className="-mx-5 overflow-x-auto">
          <table className="table min-w-[680px]">
            <thead><tr><th className="pl-5">Produto</th><th>Risco</th><th className="text-right">Taxa bruta a.a.</th><th className="text-right">Bruto</th><th className="text-right">Líquido</th><th className="pr-5 text-right">Poder de compra</th></tr></thead>
            <tbody>
              {comparison.map((c) => (
                <tr key={c.id} className={clsx("cursor-pointer hover:bg-slate-50", c.id === product && "bg-emerald-50/60")} onClick={() => pick(c.id)}>
                  <td className="pl-5 font-medium">{c.name}</td>
                  <td><span className={clsx("badge", c.risk === "Baixo" ? "bg-emerald-50 text-emerald-700" : c.risk === "Médio" ? "bg-gold-50 text-gold-700" : "bg-rose-50 text-rose-700")}>{c.risk}</span></td>
                  <td className="text-right">{fmtPct(c.rate)}</td>
                  <td className="text-right">{brl(c.r.grossBalance)}</td>
                  <td className="text-right font-semibold">{brl(c.r.netBalance)}</td>
                  <td className="pr-5 text-right">{brl(c.r.realBalance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-500">Produtos de risco maior não têm retorno garantido: os valores de renda variável dependem inteiramente da taxa hipotética informada. Compare sempre risco, liquidez e prazo — não apenas o resultado.</p>
      </Card>
    </div>
  );
}
