"use client";
import { useState, type ReactNode } from "react";
import { Save } from "lucide-react";
import { clsx } from "clsx";
import { saveSimulation } from "@/lib/client";
import * as F from "@/lib/finance";
import { brl, fmtMonths, fmtPct } from "@/lib/finance";
import { Card, Explain, Field, Notice, Stat } from "@/components/ui";
import { GrowthChart, LinesChart } from "@/components/charts";

type Unit = "month" | "year";
const toMonthly = (rate: number, unit: Unit) => (unit === "month" ? rate : F.annualToMonthly(rate));

function Num({ label, value, onChange, step = "0.01", hint, suffix }: { label: string; value: string; onChange: (v: string) => void; step?: string; hint?: string; suffix?: ReactNode }) {
  return (
    <Field label={label} hint={hint}>
      <div className="flex gap-2">
        <input className="input" type="number" step={step} inputMode="decimal" value={value} onChange={(e) => onChange(e.target.value)} />
        {suffix}
      </div>
    </Field>
  );
}
function UnitSelect({ value, onChange, labels = ["% a.m.", "% a.a."] }: { value: Unit; onChange: (u: Unit) => void; labels?: [string, string] }) {
  return (
    <select className="input w-28 shrink-0" value={value} onChange={(e) => onChange(e.target.value as Unit)} aria-label="Unidade">
      <option value="month">{labels[0]}</option>
      <option value="year">{labels[1]}</option>
    </select>
  );
}
function Actions({ onCalc, onSave, saved }: { onCalc: () => void; onSave?: () => void; saved?: boolean }) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <button className="btn-primary" onClick={onCalc}>Calcular</button>
      {onSave && <button className="btn-outline" onClick={onSave}><Save size={16} /> Salvar no histórico</button>}
      {saved && <span className="text-sm text-emerald-700">Salvo!</span>}
    </div>
  );
}
function useSaver() {
  const [saved, setSaved] = useState(false);
  return { saved, save: async (kind: string, title: string, input: object, result: object) => { await saveSimulation(kind, title, input, result); setSaved(true); setTimeout(() => setSaved(false), 2500); } };
}

// A ------------------------------------------------------------------
function Simple() {
  const [v, setV] = useState({ c: "1000", i: "2", t: "12" });
  const [unit, setUnit] = useState<Unit>("month");
  const [r, setR] = useState<ReturnType<typeof F.simpleInterest> | null>(null);
  const s = useSaver();
  const calc = () => setR(F.simpleInterest(+v.c, +v.i, +v.t));
  const per = unit === "month" ? "meses" : "anos";
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <Num label="Capital (R$)" value={v.c} onChange={(c) => setV({ ...v, c })} />
        <Num label="Taxa de juros" value={v.i} onChange={(i) => setV({ ...v, i })} suffix={<UnitSelect value={unit} onChange={setUnit} />} />
        <Num label={`Prazo (${per})`} value={v.t} step="1" onChange={(t) => setV({ ...v, t })} />
      </div>
      <Actions onCalc={calc} saved={s.saved} onSave={r ? () => s.save("juros-simples", `Juros simples: ${brl(+v.c)} a ${v.i}%`, { ...v, unit }, r) : undefined} />
      {r && (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Stat label="Capital" value={brl(r.principal)} />
            <Stat label="Juros" value={brl(r.interest)} tone="gold" />
            <Stat label="Montante" value={brl(r.total)} tone="emerald" />
          </div>
          <Explain>
            <p>Fórmula: <code>J = C × i × t</code> e <code>M = C + J</code>.</p>
            <p>J = {brl(+v.c)} × {(+v.i / 100).toLocaleString("pt-BR")} × {v.t} = <strong>{brl(r.interest)}</strong>. Montante = {brl(+v.c)} + {brl(r.interest)} = <strong>{brl(r.total)}</strong>.</p>
            <p>Nos juros simples a taxa incide sempre sobre o capital inicial; os juros não rendem juros. A taxa e o prazo devem estar na mesma unidade ({unit === "month" ? "mensal" : "anual"}).</p>
          </Explain>
        </>
      )}
    </>
  );
}

// B ------------------------------------------------------------------
function Compound() {
  const [v, setV] = useState({ c: "1000", i: "1", t: "24" });
  const [unit, setUnit] = useState<Unit>("month");
  const [r, setR] = useState<ReturnType<typeof F.compoundInterest> | null>(null);
  const s = useSaver();
  const calc = () => setR(F.compoundInterest(+v.c, +v.i, Math.round(+v.t)));
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <Num label="Capital (R$)" value={v.c} onChange={(c) => setV({ ...v, c })} />
        <Num label="Taxa de juros" value={v.i} onChange={(i) => setV({ ...v, i })} suffix={<UnitSelect value={unit} onChange={setUnit} />} />
        <Num label={`Prazo (${unit === "month" ? "meses" : "anos"})`} value={v.t} step="1" onChange={(t) => setV({ ...v, t })} />
      </div>
      <Actions onCalc={calc} saved={s.saved} onSave={r ? () => s.save("juros-compostos", `Juros compostos: ${brl(+v.c)} a ${v.i}%`, { ...v, unit }, { total: r.total, interest: r.interest }) : undefined} />
      {r && (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Stat label="Capital" value={brl(r.principal)} />
            <Stat label="Juros compostos" value={brl(r.interest)} hint={`Simples seriam ${brl(F.simpleInterest(+v.c, +v.i, +v.t).interest)}`} tone="gold" />
            <Stat label="Montante" value={brl(r.total)} tone="emerald" />
          </div>
          <div className="mt-5">
            <LinesChart data={r.series.map((p) => ({ periodo: String(p.period), compound: p.compound, simple: p.simple }))} xKey="periodo" series={[{ key: "compound", name: "Juros compostos", color: "#00b894" }, { key: "simple", name: "Juros simples", color: "#257de0" }]} />
          </div>
          <Explain>
            <p>Fórmula: <code>M = C × (1 + i)ᵗ</code>.</p>
            <p>M = {brl(+v.c)} × (1 + {(+v.i / 100).toLocaleString("pt-BR")})^{v.t} = <strong>{brl(r.total)}</strong>. Juros = M − C = {brl(r.interest)}.</p>
            <p>Em cada período os juros são incorporados ao capital e passam a render juros também — por isso a curva cresce cada vez mais rápido.</p>
          </Explain>
        </>
      )}
    </>
  );
}

// C ------------------------------------------------------------------
function Contributions() {
  const [v, setV] = useState({ p: "1000", pmt: "300", i: "10", n: "120" });
  const [unit, setUnit] = useState<Unit>("year");
  const [r, setR] = useState<F.ScheduleRow[] | null>(null);
  const s = useSaver();
  const im = toMonthly(+v.i, unit);
  const calc = () => setR(F.contributionSchedule(+v.p, +v.pmt, im, Math.round(+v.n)));
  const last = r?.at(-1);
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-4">
        <Num label="Valor inicial (R$)" value={v.p} onChange={(p) => setV({ ...v, p })} />
        <Num label="Aporte mensal (R$)" value={v.pmt} onChange={(pmt) => setV({ ...v, pmt })} />
        <Num label="Rentabilidade" value={v.i} onChange={(i) => setV({ ...v, i })} suffix={<UnitSelect value={unit} onChange={setUnit} />} />
        <Num label="Prazo (meses)" value={v.n} step="1" onChange={(n) => setV({ ...v, n })} />
      </div>
      <Actions onCalc={calc} saved={s.saved} onSave={last ? () => s.save("aportes", `Aportes de ${brl(+v.pmt)}/mês por ${v.n} meses`, { ...v, unit }, last) : undefined} />
      {r && last && (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Stat label="Total investido" value={brl(last.deposited)} />
            <Stat label="Juros ganhos" value={brl(last.interest)} tone="gold" />
            <Stat label="Valor final (bruto)" value={brl(last.balance)} tone="emerald" />
          </div>
          <div className="mt-5">
            <GrowthChart data={r.filter((_, k) => r.length < 150 || k % 3 === 0).map((x) => ({ mes: String(x.month), balance: x.balance, deposited: x.deposited }))} xKey="mes" series={[{ key: "balance", name: "Saldo", color: "#00b894" }, { key: "deposited", name: "Total depositado", color: "#257de0" }]} />
          </div>
          <Explain>
            <p>Fórmula do valor futuro com aportes no fim de cada mês: <code>VF = VP × (1+i)ⁿ + PMT × [((1+i)ⁿ − 1) ÷ i]</code>.</p>
            <p>Taxa mensal usada: i = {fmtPct(im, 4)} {unit === "year" && `(equivalente a ${v.i}% ao ano: (1 + ${v.i}%)^(1/12) − 1)`}; n = {v.n} meses.</p>
            <p>Resultado bruto, sem impostos e taxas. Use o Simulador de investimentos para considerar IR, custos e inflação.</p>
          </Explain>
        </>
      )}
    </>
  );
}

// D ------------------------------------------------------------------
function Yield() {
  const [v, setV] = useState({ a: "10000", i: "12" });
  const [unit, setUnit] = useState<Unit>("year");
  const [r, setR] = useState<ReturnType<typeof F.yieldCalc> | null>(null);
  const s = useSaver();
  const calc = () => setR(F.yieldCalc(+v.a, +v.i, unit));
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Num label="Valor aplicado (R$)" value={v.a} onChange={(a) => setV({ ...v, a })} />
        <Num label="Rentabilidade" value={v.i} onChange={(i) => setV({ ...v, i })} suffix={<UnitSelect value={unit} onChange={setUnit} />} />
      </div>
      <Actions onCalc={calc} saved={s.saved} onSave={r ? () => s.save("rendimento", `Rendimento de ${brl(+v.a)}`, { ...v, unit }, r) : undefined} />
      {r && (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Taxa mensal" value={fmtPct(r.monthlyRate, 3)} />
            <Stat label="Rendimento mensal" value={brl(r.monthlyIncome)} tone="emerald" />
            <Stat label="Taxa anual" value={fmtPct(r.annualRate, 2)} />
            <Stat label="Rendimento em 12 meses" value={brl(r.annualIncome)} tone="emerald" />
          </div>
          <Explain>
            <p>Conversão de taxas por equivalência composta: <code>anual = (1 + mensal)¹² − 1</code> e <code>mensal = (1 + anual)^(1/12) − 1</code>.</p>
            <p>Rendimento mensal = {brl(+v.a)} × {fmtPct(r.monthlyRate, 4)} = {brl(r.monthlyIncome)}. Rendimento anual (com juros compostos no período) = {brl(+v.a)} × {fmtPct(r.annualRate, 4)} = {brl(r.annualIncome)}.</p>
            <p>Valores brutos, antes de impostos e taxas.</p>
          </Explain>
        </>
      )}
    </>
  );
}

// E ------------------------------------------------------------------
function Inflation() {
  const [v, setV] = useState({ val: "1000", inf: "4.5", y: "10" });
  const [r, setR] = useState<ReturnType<typeof F.inflationAdjust> | null>(null);
  const s = useSaver();
  const calc = () => setR(F.inflationAdjust(+v.val, +v.inf, +v.y));
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <Num label="Valor hoje (R$)" value={v.val} onChange={(val) => setV({ ...v, val })} />
        <Num label="Inflação média anual (%)" value={v.inf} onChange={(inf) => setV({ ...v, inf })} hint="Premissa editável (ex.: IPCA esperado)" />
        <Num label="Período (anos)" value={v.y} step="1" onChange={(y) => setV({ ...v, y })} />
      </div>
      <Actions onCalc={calc} saved={s.saved} onSave={r ? () => s.save("inflacao", `Inflação de ${v.inf}% por ${v.y} anos`, v, r) : undefined} />
      {r && (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Inflação acumulada" value={fmtPct(r.accumulatedPct)} tone="gold" />
            <Stat label="Custo futuro do mesmo item" value={brl(r.futureCost)} hint={`O que custa ${brl(+v.val)} hoje`} />
            <Stat label="Poder de compra futuro" value={brl(r.purchasingPower)} hint={`${brl(+v.val)} guardados sem render`} tone="rose" />
            <Stat label="Perda de poder de compra" value={fmtPct(r.lossPct)} tone="rose" />
          </div>
          <Explain>
            <p>Inflação acumulada: <code>(1 + inflação)^anos − 1</code> = (1 + {v.inf}%)^{v.y} − 1 = {fmtPct(r.accumulatedPct)}.</p>
            <p>Custo futuro = valor × (1 + inflação)^anos. Poder de compra = valor ÷ (1 + inflação)^anos — é quanto valeria, em dinheiro de hoje, um valor parado que não rendeu nada.</p>
          </Explain>
        </>
      )}
    </>
  );
}

// F ------------------------------------------------------------------
function Real() {
  const [v, setV] = useState({ nom: "12", inf: "4.5", tax: "15" });
  const [r, setR] = useState<{ real: number; netNominal: number; realNet: number } | null>(null);
  const s = useSaver();
  const calc = () => {
    const netNominal = +v.nom * (1 - +v.tax / 100);
    setR({ real: F.realRate(+v.nom, +v.inf), netNominal, realNet: F.realRate(netNominal, +v.inf) });
  };
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        <Num label="Rentabilidade nominal (% a.a.)" value={v.nom} onChange={(nom) => setV({ ...v, nom })} />
        <Num label="Inflação no período (% a.a.)" value={v.inf} onChange={(inf) => setV({ ...v, inf })} />
        <Num label="Imposto de renda sobre o ganho (%)" value={v.tax} onChange={(tax) => setV({ ...v, tax })} hint="0 para isentos (ex.: LCI/LCA)" />
      </div>
      <Actions onCalc={calc} saved={s.saved} onSave={r ? () => s.save("rentabilidade-real", `Rentabilidade real de ${v.nom}%`, v, r) : undefined} />
      {r && (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Stat label="Real bruta" value={fmtPct(r.real)} hint="antes do IR" tone="gold" />
            <Stat label="Nominal líquida" value={fmtPct(r.netNominal)} hint="após IR" />
            <Stat label="Real líquida" value={fmtPct(r.realNet)} hint="ganho verdadeiro de poder de compra" tone={r.realNet >= 0 ? "emerald" : "rose"} />
          </div>
          {r.realNet < 0 && <div className="mt-3"><Notice tone="warn">Rentabilidade real negativa: o investimento perde para a inflação.</Notice></div>}
          <Explain>
            <p>Equação de Fisher: <code>real = (1 + nominal) ÷ (1 + inflação) − 1</code>.</p>
            <p>(1 + {v.nom}%) ÷ (1 + {v.inf}%) − 1 = {fmtPct(r.real, 3)}. Com IR de {v.tax}% sobre o ganho, a nominal líquida é {v.nom}% × (1 − {v.tax}%) = {fmtPct(r.netNominal, 3)}, e a real líquida = {fmtPct(r.realNet, 3)}.</p>
            <p>Note que simplesmente subtrair a inflação ({v.nom} − {v.inf}) dá um valor aproximado, levemente maior que o correto.</p>
          </Explain>
        </>
      )}
    </>
  );
}

// G ------------------------------------------------------------------
function GoalCalc() {
  const [v, setV] = useState({ target: "50000", p: "2000", i: "10", n: "36" });
  const [r, setR] = useState<{ pmt: number; deposited: number; interest: number } | null>(null);
  const s = useSaver();
  const im = F.annualToMonthly(+v.i);
  const calc = () => {
    const pmt = F.requiredMonthly(+v.target, +v.p, im, Math.round(+v.n));
    const deposited = +v.p + pmt * Math.round(+v.n);
    setR({ pmt, deposited, interest: Math.max(0, +v.target - deposited) });
  };
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-4">
        <Num label="Objetivo (R$)" value={v.target} onChange={(target) => setV({ ...v, target })} />
        <Num label="Já tenho (R$)" value={v.p} onChange={(p) => setV({ ...v, p })} />
        <Num label="Rentabilidade (% a.a.)" value={v.i} onChange={(i) => setV({ ...v, i })} />
        <Num label="Prazo (meses)" value={v.n} step="1" onChange={(n) => setV({ ...v, n })} />
      </div>
      <Actions onCalc={calc} saved={s.saved} onSave={r ? () => s.save("meta", `Meta de ${brl(+v.target)} em ${v.n} meses`, v, r) : undefined} />
      {r && (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <Stat label="Guardar por mês" value={brl(r.pmt)} tone="emerald" />
            <Stat label="Total que você deposita" value={brl(r.deposited)} />
            <Stat label="Ajuda dos juros" value={brl(r.interest)} tone="gold" />
          </div>
          <Explain>
            <p>Aporte necessário: <code>PMT = (VF − VP × (1+i)ⁿ) × i ÷ ((1+i)ⁿ − 1)</code>, com i = {fmtPct(im, 4)} ao mês (equivalente a {v.i}% a.a.).</p>
            <p>VF = {brl(+v.target)}, VP = {brl(+v.p)}, n = {v.n} → PMT = <strong>{brl(r.pmt)}</strong>. Estimativa bruta, sem impostos.</p>
          </Explain>
        </>
      )}
    </>
  );
}

// H ------------------------------------------------------------------
function TimeToWealth() {
  const [v, setV] = useState({ target: "1000000", p: "10000", pmt: "1000", i: "10" });
  const [r, setR] = useState<{ months: number } | null>(null);
  const s = useSaver();
  const im = F.annualToMonthly(+v.i);
  const calc = () => setR({ months: F.monthsToReach(+v.target, +v.p, +v.pmt, im) });
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-4">
        <Num label="Patrimônio desejado (R$)" value={v.target} onChange={(target) => setV({ ...v, target })} />
        <Num label="Patrimônio atual (R$)" value={v.p} onChange={(p) => setV({ ...v, p })} />
        <Num label="Aporte mensal (R$)" value={v.pmt} onChange={(pmt) => setV({ ...v, pmt })} />
        <Num label="Rentabilidade (% a.a.)" value={v.i} onChange={(i) => setV({ ...v, i })} hint="Use rentabilidade real para valores em dinheiro de hoje" />
      </div>
      <Actions onCalc={calc} saved={s.saved} onSave={r ? () => s.save("prazo-patrimonio", `Prazo para ${brl(+v.target)}`, v, r) : undefined} />
      {r && (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Stat label="Tempo estimado" value={fmtMonths(r.months)} tone="emerald" />
            <Stat label="Total depositado no período" value={Number.isFinite(r.months) ? brl(+v.p + +v.pmt * r.months) : "—"} />
          </div>
          <Explain>
            <p>Número de meses: <code>n = ln((VF × i + PMT) ÷ (VP × i + PMT)) ÷ ln(1 + i)</code>, arredondado para cima.</p>
            <p>Com i = {fmtPct(im, 4)} a.m.: n = {Number.isFinite(r.months) ? r.months : "∞"} meses. Dica: usando uma taxa <strong>real</strong> (acima da inflação), o objetivo fica em valores de hoje.</p>
          </Explain>
        </>
      )}
    </>
  );
}

// I ------------------------------------------------------------------
const TAX_LABEL: Record<F.TaxMode, string> = { regressive: "IR regressivo", exempt: "Isento", flat15: "IR 15%", flat20: "IR 20%", custom: "Personalizado" };
function Compare() {
  const [base, setBase] = useState({ amount: "10000", monthly: "0", months: "24", inf: "4.5" });
  const [opts, setOpts] = useState([
    { name: "CDB 110% do CDI", rate: "15.5", fee: "0", tax: "regressive" as F.TaxMode },
    { name: "LCI 92% do CDI", rate: "13", fee: "0", tax: "exempt" as F.TaxMode },
    { name: "Tesouro Selic", rate: "14.2", fee: "0.2", tax: "regressive" as F.TaxMode },
  ]);
  const [res, setRes] = useState<(F.InvestmentResult & { name: string })[] | null>(null);
  const s = useSaver();
  const calc = () =>
    setRes(opts.filter((o) => o.name).map((o) => ({ name: o.name, ...F.simulateInvestment({ initial: +base.amount, monthly: +base.monthly, months: Math.round(+base.months), annualRate: +o.rate, annualFee: +o.fee, inflation: +base.inf, taxMode: o.tax }) })));
  const best = res ? res.reduce((a, b) => (b.netBalance > a.netBalance ? b : a)) : null;
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-4">
        <Num label="Valor inicial (R$)" value={base.amount} onChange={(amount) => setBase({ ...base, amount })} />
        <Num label="Aporte mensal (R$)" value={base.monthly} onChange={(monthly) => setBase({ ...base, monthly })} />
        <Num label="Prazo (meses)" value={base.months} step="1" onChange={(months) => setBase({ ...base, months })} />
        <Num label="Inflação (% a.a.)" value={base.inf} onChange={(inf) => setBase({ ...base, inf })} />
      </div>
      <div className="mt-4 space-y-3">
        {opts.map((o, k) => (
          <div key={k} className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-4">
            <Field label={`Opção ${k + 1}`}><input className="input" value={o.name} onChange={(e) => setOpts(opts.map((x, j) => (j === k ? { ...x, name: e.target.value } : x)))} /></Field>
            <Field label="Rentab. bruta (% a.a.)"><input className="input" type="number" step="0.01" value={o.rate} onChange={(e) => setOpts(opts.map((x, j) => (j === k ? { ...x, rate: e.target.value } : x)))} /></Field>
            <Field label="Taxas (% a.a.)"><input className="input" type="number" step="0.01" value={o.fee} onChange={(e) => setOpts(opts.map((x, j) => (j === k ? { ...x, fee: e.target.value } : x)))} /></Field>
            <Field label="Tributação">
              <select className="input" value={o.tax} onChange={(e) => setOpts(opts.map((x, j) => (j === k ? { ...x, tax: e.target.value as F.TaxMode } : x)))}>
                {(Object.keys(TAX_LABEL) as F.TaxMode[]).filter((t) => t !== "custom").map((t) => <option key={t} value={t}>{TAX_LABEL[t]}</option>)}
              </select>
            </Field>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-500">Taxas pré-preenchidas são apenas exemplos — substitua pelas taxas atuais das ofertas que você está avaliando.</p>
      <Actions onCalc={calc} saved={s.saved} onSave={res ? () => s.save("comparacao", `Comparação de ${res.length} investimentos`, { base, opts }, { results: res.map((x) => ({ name: x.name, net: x.netBalance, real: x.realBalance })) }) : undefined} />
      {res && (
        <>
          <div className="-mx-5 mt-5 overflow-x-auto">
            <table className="table min-w-[620px]">
              <thead><tr><th className="pl-5">Investimento</th><th className="text-right">Bruto</th><th className="text-right">IR</th><th className="text-right">Líquido</th><th className="text-right">Ganho líquido</th><th className="pr-5 text-right">Poder de compra</th></tr></thead>
              <tbody>
                {res.map((x) => (
                  <tr key={x.name} className={clsx(x === best && "bg-emerald-50/60")}>
                    <td className="pl-5 font-medium">{x === best && "🏆 "}{x.name}</td>
                    <td className="text-right">{brl(x.grossBalance)}</td>
                    <td className="text-right text-slate-500">{brl(x.tax)}</td>
                    <td className="text-right font-semibold">{brl(x.netBalance)}</td>
                    <td className="text-right">{brl(x.netInterest)}</td>
                    <td className="pr-5 text-right">{brl(x.realBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Explain>
            <p>Para cada opção: rentabilidade efetiva = bruta − taxas; capitalização mensal equivalente; IR calculado sobre o ganho de cada aporte conforme o tempo aplicado (tabela regressiva: 22,5% até 180 dias, 20% até 360, 17,5% até 720 e 15% acima).</p>
            <p>“Poder de compra” = valor líquido trazido a valores de hoje pela inflação informada. Não considera IOF, come-cotas, riscos de crédito ou de mercado.</p>
          </Explain>
        </>
      )}
    </>
  );
}

const CALCS = [
  { id: "a", label: "A · Juros simples", C: Simple, d: "Juros que incidem sempre sobre o valor inicial." },
  { id: "b", label: "B · Juros compostos", C: Compound, d: "Juros sobre juros — e a comparação com os simples." },
  { id: "c", label: "C · Aportes mensais", C: Contributions, d: "Quanto acumula investindo todo mês." },
  { id: "d", label: "D · Rendimento mensal e anual", C: Yield, d: "Quanto rende um valor por mês e por ano." },
  { id: "e", label: "E · Inflação", C: Inflation, d: "Quanto a inflação corrói o seu dinheiro." },
  { id: "f", label: "F · Rentabilidade real", C: Real, d: "O ganho verdadeiro, descontada a inflação e o IR." },
  { id: "g", label: "G · Metas financeiras", C: GoalCalc, d: "Quanto guardar por mês para um objetivo." },
  { id: "h", label: "H · Prazo para patrimônio", C: TimeToWealth, d: "Em quanto tempo você chega lá." },
  { id: "i", label: "I · Comparar investimentos", C: Compare, d: "Compare até 3 opções lado a lado, já líquidas." },
];

export default function Calculadoras() {
  const [sel, setSel] = useState("a");
  const cur = CALCS.find((c) => c.id === sel)!;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Calculadoras financeiras</h1>
        <p className="text-sm text-slate-500">Edite os campos, clique em Calcular e veja o passo a passo de cada cálculo.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <nav className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
          {CALCS.map((c) => (
            <button key={c.id} onClick={() => setSel(c.id)} className={clsx("whitespace-nowrap rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition lg:whitespace-normal", sel === c.id ? "bg-navy-800 text-white" : "bg-white text-navy-700 ring-1 ring-slate-200 hover:bg-slate-50")}>
              {c.label}
            </button>
          ))}
        </nav>
        <Card title={cur.label}>
          <p className="-mt-2 mb-4 text-sm text-slate-500">{cur.d}</p>
          <cur.C key={cur.id} />
          <p className="mt-6 text-[11px] text-slate-400">Resultados estimados com as premissas informadas. Não representam garantia de rentabilidade nem recomendação de investimento.</p>
        </Card>
      </div>
    </div>
  );
}
