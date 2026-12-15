"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/client";
import { Notice } from "@/components/ui";

export default function CadastroPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (fd.get("password") !== fd.get("confirm")) return setError("As senhas não conferem.");
    setLoading(true);
    setError("");
    try {
      const r = await api<{ trial: boolean }>("/api/auth/register", {
        method: "POST",
        body: { name: fd.get("name"), email: fd.get("email"), phone: fd.get("phone") || undefined, password: fd.get("password"), consent: fd.get("consent") === "on" },
      });
      window.location.href = r.trial ? "/app?bemvindo=1" : "/assinar";
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  }
  return (
    <form onSubmit={submit} className="card space-y-4 p-6">
      <div>
        <h1 className="text-2xl font-bold">Criar sua conta</h1>
        <p className="mt-1 text-sm text-slate-500">Comece agora a transformar sua vida financeira.</p>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <label className="block"><span className="label">Nome completo</span><input name="name" required minLength={2} autoComplete="name" className="input" /></label>
      <label className="block"><span className="label">E-mail</span><input name="email" type="email" required autoComplete="email" className="input" /></label>
      <label className="block"><span className="label">Celular (opcional)</span><input name="phone" type="tel" autoComplete="tel" className="input" placeholder="(11) 99999-9999" /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="label">Senha</span><input name="password" type="password" required minLength={8} autoComplete="new-password" className="input" /></label>
        <label className="block"><span className="label">Confirmar senha</span><input name="confirm" type="password" required minLength={8} autoComplete="new-password" className="input" /></label>
      </div>
      <label className="flex items-start gap-2 text-sm text-slate-600">
        <input type="checkbox" name="consent" required className="mt-1 h-4 w-4 accent-emerald-600" />
        <span>Li e aceito os <Link href="/termos" target="_blank" className="font-semibold text-emerald-700 underline">Termos de uso</Link> e a <Link href="/privacidade" target="_blank" className="font-semibold text-emerald-700 underline">Política de privacidade</Link>, e entendo que a plataforma é educacional e não faz recomendação de investimentos.</span>
      </label>
      <button className="btn-primary w-full" disabled={loading}>{loading ? "Criando conta..." : "Criar conta"}</button>
      <p className="text-center text-sm text-slate-500">Já tem conta? <Link href="/login" className="font-semibold text-emerald-700">Entrar</Link></p>
    </form>
  );
}
