"use client";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { brl } from "@/lib/finance";

export function AdminRevenueChart({ data }: { data: { label: string; revenue: number; sales: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ left: -10, right: 4, top: 8 }}>
        <CartesianGrid vertical={false} stroke="#eef2f7" />
        <XAxis dataKey="label" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
        <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
        <Tooltip formatter={(v, n) => (n === "Faturamento" ? brl(Number(v)) : String(v))} contentStyle={{ borderRadius: 12, fontSize: 12 }} />
        <Bar dataKey="revenue" name="Faturamento" fill="#00b894" radius={[4, 4, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}
