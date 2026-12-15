"use client";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { brl } from "@/lib/finance";

/** Paleta validada (contraste e daltonismo) — receitas/despesas e categorias em ordem fixa. */
export const C = { income: "#00b894", expense: "#24508a", gold: "#c29424", line2: "#f47230" };
export const CATEGORICAL = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#94a3b8"];

const axis = { stroke: "#94a3b8", fontSize: 11, tickLine: false, axisLine: false } as const;
const short = (v: number) => (Math.abs(v) >= 1000 ? `${(v / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })}k` : String(Math.round(v)));
const tip = { formatter: (v: unknown) => brl(Number(v)), contentStyle: { borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 } };

export function IncomeExpenseChart({ data }: { data: { label: string; income: number; expense: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} barGap={2} margin={{ left: -10, right: 4, top: 8 }}>
        <CartesianGrid vertical={false} stroke="#eef2f7" />
        <XAxis dataKey="label" {...axis} />
        <YAxis {...axis} tickFormatter={short} />
        <Tooltip {...tip} cursor={{ fill: "rgba(148,163,184,.12)" }} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="income" name="Receitas" fill={C.income} radius={[4, 4, 0, 0]} maxBarSize={22} />
        <Bar dataKey="expense" name="Despesas" fill={C.expense} radius={[4, 4, 0, 0]} maxBarSize={22} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Rosca por categoria: até 7 categorias + "Outras" (nunca gera cores novas). */
export function foldCategories(rows: { name: string; value: number }[], max = 7) {
  const sorted = [...rows].sort((a, b) => b.value - a.value);
  if (sorted.length <= max + 1) return sorted;
  const rest = sorted.slice(max).reduce((s, r) => s + r.value, 0);
  return [...sorted.slice(0, max), { name: "Outras", value: rest }];
}

export function CategoryDonut({ data }: { data: { name: string; value: number }[] }) {
  const folded = foldCategories(data);
  const total = folded.reduce((s, r) => s + r.value, 0);
  return (
    <div className="space-y-4">
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie data={folded} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="92%" paddingAngle={1} stroke="#fff" strokeWidth={2} isAnimationActive={false}>
            {folded.map((_, i) => <Cell key={i} fill={CATEGORICAL[i]} />)}
          </Pie>
          <Tooltip {...tip} />
        </PieChart>
      </ResponsiveContainer>
      <ul className="space-y-1.5 text-sm">
        {folded.map((r, i) => (
          <li key={r.name} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CATEGORICAL[i] }} />
            <span className="flex-1 truncate text-slate-700">{r.name}</span>
            <span className="font-semibold text-navy-900">{brl(r.value)}</span>
            <span className="w-10 text-right text-xs text-slate-500">{total ? Math.round((r.value / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function GrowthChart({ data, xKey, series, height = 280 }: { data: Record<string, number | string>[]; xKey: string; series: { key: string; name: string; color: string; dashed?: boolean }[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ left: -6, right: 8, top: 8 }}>
        <defs>
          {series.map((s) => (
            <linearGradient key={s.key} id={`g-${s.key}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={s.color} stopOpacity={0.25} />
              <stop offset="1" stopColor={s.color} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid vertical={false} stroke="#eef2f7" />
        <XAxis dataKey={xKey} {...axis} minTickGap={24} />
        <YAxis {...axis} tickFormatter={short} />
        <Tooltip {...tip} />
        {series.length > 1 && <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />}
        {series.map((s) => (
          <Area key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2} strokeDasharray={s.dashed ? "5 4" : undefined} fill={`url(#g-${s.key})`} dot={false} isAnimationActive={false} />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function LinesChart({ data, xKey, series, height = 260 }: { data: Record<string, number | string>[]; xKey: string; series: { key: string; name: string; color: string }[]; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ left: -6, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} stroke="#eef2f7" />
        <XAxis dataKey={xKey} {...axis} minTickGap={24} />
        <YAxis {...axis} tickFormatter={short} />
        <Tooltip {...tip} />
        {series.length > 1 && <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />}
        {series.map((s) => <Line key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2} dot={false} isAnimationActive={false} />)}
      </LineChart>
    </ResponsiveContainer>
  );
}
