"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/lib/client";
import { Notice } from "@/components/ui";

function LoginForm() {
  const params = useSearchParams();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    try {
      const r = await api<{ role: string }>("/api/auth/login", { method: "POST", body: { email: fd.get("email"), password: fd.get("password") } });
      const next = params.get("next");
      window.location.href = next && next.startsWith("/") && !next.startsWith("//") ? next : r.role === "ADMIN" ? "/admin" : "/app";
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }
  return (
    <form onSubmit={submit} className="card space-y-4 p-6">
      <div>
        <h1 className="text-2xl font-bold">Entrar</h1>
        <p className="mt-1 text-sm text-slate-500">Acesse sua área exclusiva.</p>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <label className="block"><span className="label">E-mail</span><input name="email" type="email" required autoComplete="email" className="input" /></label>
      <label className="block"><span className="label">Senha</span><input name="password" type="password" required autoComplete="current-password" className="input" /></label>
      <button className="btn-primary w-full" disabled={loading}>{loading ? "Entrando..." : "Entrar"}</button>
      <p className="text-center text-sm text-slate-500">Ainda não tem conta? <Link href="/cadastro" className="font-semibold text-emerald-700">Cadastre-se</Link></p>
      <p className="text-center text-xs text-slate-400">Esqueceu a senha? Fale com o <Link href="/contato" className="underline">suporte</Link>.</p>
    </form>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
