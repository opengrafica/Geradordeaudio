import Link from "next/link";
import { Mail, MessageCircle, LifeBuoy } from "lucide-react";
export const metadata = { title: "Suporte" };

export default function Contato() {
  const email = process.env.SUPPORT_EMAIL ?? "suporte@exemplo.com";
  const wa = process.env.SUPPORT_WHATSAPP ?? "";
  return (
    <div className="mx-auto max-w-4xl px-4 py-14">
      <h1 className="page-title">Suporte ao cliente</h1>
      <p className="mt-2 text-slate-600">Estamos aqui para ajudar. Escolha o canal mais conveniente.</p>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        <Link href="/app/suporte" className="card transition hover:shadow-lg">
          <LifeBuoy className="text-emerald-600" />
          <h2 className="mt-3 font-bold">Abrir chamado</h2>
          <p className="mt-1 text-sm text-slate-600">Clientes logados podem abrir e acompanhar chamados na área do cliente.</p>
        </Link>
        <a href={`mailto:${email}`} className="card transition hover:shadow-lg">
          <Mail className="text-navy-600" />
          <h2 className="mt-3 font-bold">E-mail</h2>
          <p className="mt-1 break-all text-sm text-slate-600">{email}</p>
        </a>
        {wa && (
          <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="card transition hover:shadow-lg">
            <MessageCircle className="text-emerald-600" />
            <h2 className="mt-3 font-bold">WhatsApp</h2>
            <p className="mt-1 text-sm text-slate-600">Atendimento em horário comercial.</p>
          </a>
        )}
      </div>
      <div className="card mt-10">
        <h2 className="font-bold">Perguntas frequentes</h2>
        <dl className="mt-4 space-y-4 text-sm">
          {[
            ["Como libero meu acesso após o pagamento?", "A liberação é automática assim que o Mercado Pago confirma o pagamento (Pix e cartão costumam ser imediatos; boleto pode levar até 3 dias úteis)."],
            ["Posso cancelar?", "Sim. Não há renovação automática nem fidelidade. Compras podem ser canceladas com reembolso integral em até 7 dias."],
            ["Meus dados ficam seguros?", "Sim. Cada conta acessa apenas os próprios dados, senhas são criptografadas e você pode exportar ou excluir tudo pelo seu Perfil."],
            ["A plataforma recomenda investimentos?", "Não. O conteúdo é educacional e as simulações usam premissas que você define. Não há promessa de rentabilidade."],
          ].map(([q, a]) => (
            <div key={q}>
              <dt className="font-semibold text-navy-900">{q}</dt>
              <dd className="mt-1 text-slate-600">{a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
