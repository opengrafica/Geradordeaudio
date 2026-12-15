import Link from "next/link";
import {
  ArrowRight, BookOpen, Calculator, ChartLine, CircleCheck, CreditCard, FileText, GraduationCap, HandCoins, LayoutDashboard,
  Lock, PiggyBank, ShieldCheck, Target, TrendingUp,
} from "lucide-react";
import { PlanCards } from "@/components/PlanCards";

export const dynamic = "force-dynamic";

const FEATURES = [
  { icon: LayoutDashboard, title: "Painel financeiro completo", text: "Saldo, receitas, despesas, dívidas, investimentos e evolução do patrimônio em um só lugar." },
  { icon: CreditCard, title: "Organização do dia a dia", text: "Rendas, despesas fixas e variáveis, cartões, contas a pagar e a receber e planejamento mensal." },
  { icon: HandCoins, title: "Plano para sair das dívidas", text: "Compare os métodos Avalanche e Bola de Neve e veja quanto economiza em juros." },
  { icon: PiggyBank, title: "Reserva de emergência", text: "Calcule seu custo de vida e quanto guardar por mês para 3, 6 ou 12 meses de proteção." },
  { icon: Calculator, title: "9 calculadoras financeiras", text: "Juros simples e compostos, aportes, inflação, rentabilidade real, metas e muito mais." },
  { icon: ChartLine, title: "Simulador de investimentos", text: "Tesouro, CDB, LCI/LCA, fundos, FIIs, ações e ETFs com IR, taxas e inflação." },
  { icon: Target, title: "Metas inteligentes", text: "Casa, carro, viagem, independência financeira: saiba quanto guardar por mês." },
  { icon: FileText, title: "Relatórios em PDF", text: "Resumos mensais e anuais, despesas por categoria e progresso das metas." },
];

const MODULES = [
  "Educação financeira do zero", "Como organizar o salário", "Como controlar os gastos", "Como sair das dívidas", "Reserva de emergência",
  "Juros simples e compostos", "Como funcionam os investimentos", "Conhecendo a renda fixa", "Conhecendo a renda variável", "Patrimônio a longo prazo",
];

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(16,185,129,.25),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(212,171,53,.18),transparent_50%)]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="badge bg-gold-500/15 text-gold-300 ring-1 ring-gold-400/30">Educação e organização financeira</span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl">
              Organize, economize e <span className="text-emerald-400">invista</span> com confiança.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">
              A plataforma completa para sair das dívidas, controlar seus gastos, montar sua reserva e começar a investir — mesmo que você nunca tenha estudado finanças.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/cadastro" className="btn-primary px-6 py-3 text-base">Começar teste grátis <ArrowRight size={18} /></Link>
              <Link href="/planos" className="btn border border-white/20 px-6 py-3 text-base text-white hover:bg-white/10">Ver planos</Link>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
              <span className="flex items-center gap-1.5"><Lock size={15} /> Dados protegidos (LGPD)</span>
              <span className="flex items-center gap-1.5"><ShieldCheck size={15} /> Sem promessas de lucro</span>
            </div>
          </div>
          <div className="relative">
            <div className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-2xl backdrop-blur">
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["Saldo do mês", "R$ 1.240,00", "text-emerald-400"],
                  ["Total investido", "R$ 18.500,00", "text-gold-300"],
                  ["Dívidas", "R$ 2.300,00", "text-rose-300"],
                  ["Reserva", "62% da meta", "text-emerald-300"],
                ].map(([l, v, c]) => (
                  <div key={l} className="rounded-2xl bg-navy-950/60 p-4">
                    <div className="text-xs uppercase tracking-wide text-slate-400">{l}</div>
                    <div className={`mt-1 text-lg font-bold ${c}`}>{v}</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-2xl bg-navy-950/60 p-4">
                <div className="mb-3 flex items-center justify-between text-xs text-slate-400"><span>Evolução do patrimônio</span><TrendingUp size={16} className="text-emerald-400" /></div>
                <svg viewBox="0 0 300 90" className="w-full">
                  <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#10b981" stopOpacity=".5" /><stop offset="1" stopColor="#10b981" stopOpacity="0" /></linearGradient></defs>
                  <path d="M0 80 L30 76 L60 70 L90 72 L120 60 L150 55 L180 46 L210 40 L240 28 L270 22 L300 10 L300 90 L0 90Z" fill="url(#g)" />
                  <path d="M0 80 L30 76 L60 70 L90 72 L120 60 L150 55 L180 46 L210 40 L240 28 L270 22 L300 10" stroke="#10b981" strokeWidth="2.5" fill="none" />
                </svg>
              </div>
              <p className="mt-3 text-center text-[11px] text-slate-500">Ilustração com valores fictícios.</p>
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEMA */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            ["Chega o fim do mês e o dinheiro some?", "Descubra exatamente para onde vai cada real e identifique desperdícios automaticamente."],
            ["As dívidas não param de crescer?", "Monte um plano mês a mês e veja a data em que você estará livre."],
            ["Quer investir, mas não sabe por onde começar?", "Aprenda do zero e simule cenários com premissas transparentes."],
          ].map(([t, d]) => (
            <div key={t} className="card">
              <h3 className="font-bold text-navy-900">{t}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* RECURSOS */}
      <section id="recursos" className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold text-navy-900">Tudo o que você precisa para cuidar do seu dinheiro</h2>
            <p className="mt-3 text-slate-600">Ferramentas reais, com fórmulas corretas e explicação de cada cálculo.</p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-slate-200 p-5 transition hover:-translate-y-0.5 hover:shadow-card">
                <div className="inline-flex rounded-xl bg-emerald-50 p-2.5 text-emerald-700"><Icon size={22} /></div>
                <h3 className="mt-4 font-bold text-navy-900">{title}</h3>
                <p className="mt-1.5 text-sm leading-6 text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ESCOLA */}
      <section id="escola" className="py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 md:grid-cols-2">
          <div>
            <span className="badge bg-gold-100 text-gold-700"><GraduationCap size={14} className="mr-1" /> Escola de Educação Financeira</span>
            <h2 className="mt-4 text-3xl font-extrabold text-navy-900">10 módulos do básico ao patrimônio</h2>
            <p className="mt-3 leading-7 text-slate-600">Aulas com explicações simples, exemplos práticos, exercícios com correção e atividades para aplicar na sua vida. Seu progresso fica salvo.</p>
            <Link href="/cadastro" className="btn-navy mt-6">Começar a estudar <BookOpen size={18} /></Link>
          </div>
          <ol className="grid gap-2 sm:grid-cols-2">
            {MODULES.map((m, i) => (
              <li key={m} className="flex items-center gap-3 rounded-xl bg-white p-3 text-sm font-medium text-navy-800 shadow-card">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-800 text-xs font-bold text-gold-300">{i + 1}</span>
                {m}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* PLANOS */}
      <section className="bg-navy-900 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-extrabold text-white">Planos simples, acesso completo</h2>
          <p className="mb-12 mt-3 text-center text-slate-300">Comece com teste grátis. Sem fidelidade.</p>
          <PlanCards />
        </div>
      </section>

      {/* CONFIANÇA */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            [Lock, "Privacidade de verdade", "Seus dados são só seus: acesso individual, senha criptografada e exportação/exclusão a qualquer momento, conforme a LGPD."],
            [ShieldCheck, "Transparência", "Todas as simulações mostram as premissas usadas. Não prometemos lucros nem fazemos recomendações individuais."],
            [CircleCheck, "Feito para iniciantes", "Linguagem simples, passo a passo em cada ferramenta e conteúdo que você aplica no mesmo dia."],
          ].map(([Icon, t, d]) => {
            const I = Icon as typeof Lock;
            return (
              <div key={t as string} className="card">
                <I className="text-gold-500" />
                <h3 className="mt-3 font-bold text-navy-900">{t as string}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{d as string}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-12 rounded-3xl bg-gradient-to-r from-emerald-600 to-emerald-700 p-8 text-center text-white sm:p-12">
          <h2 className="text-2xl font-extrabold sm:text-3xl">Sua nova vida financeira começa hoje.</h2>
          <p className="mx-auto mt-3 max-w-xl text-emerald-50">Crie sua conta em menos de um minuto e experimente gratuitamente.</p>
          <Link href="/cadastro" className="btn-gold mt-6 px-6 py-3 text-base">Criar minha conta <ArrowRight size={18} /></Link>
        </div>
      </section>
    </>
  );
}
