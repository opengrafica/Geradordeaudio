"use client";
import useSWR, { mutate } from "swr";

export async function api<T = unknown>(url: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(url, {
    method: opts.method ?? "GET",
    headers: opts.body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = (data as { error?: string; issues?: string[] }).issues?.join("; ") || (data as { error?: string }).error || "Erro inesperado";
    if (res.status === 402) window.location.href = "/assinar";
    throw new Error(msg);
  }
  return data as T;
}

const fetcher = (url: string) => api(url);

/** Lista um recurso financeiro do usuário com cache. */
export function useData<T>(resource: string, query = "") {
  const key = `/api/data/${resource}${query ? `?${query}` : ""}`;
  const r = useSWR<T[]>(key, fetcher as (u: string) => Promise<T[]>);
  return { ...r, rows: r.data ?? [], key };
}

export const refresh = (resource: string) => mutate((k) => typeof k === "string" && k.startsWith(`/api/data/${resource}`));

export async function saveSimulation(kind: string, title: string, input: object, result: object) {
  await api("/api/data/simulations", { method: "POST", body: { kind, title, input, result } });
  await refresh("simulations");
}

export const monthKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
export const toDateInput = (d: string | Date) => new Date(d).toISOString().slice(0, 10);
export const fmtDate = (d: string | Date) => new Date(d).toLocaleDateString("pt-BR", { timeZone: "UTC" });
