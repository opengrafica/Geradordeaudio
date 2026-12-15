import { LegalPage } from "@/components/LegalPage";
export const metadata = { title: "Termos de uso" };

const md = `
## 1. Objeto
A plataforma **Minha Vida Financeira** oferece, mediante assinatura, ferramentas de **organização financeira pessoal**, calculadoras, simuladores e conteúdo de **educação financeira**.

## 2. Natureza educacional — sem recomendação de investimento
2.1. O serviço tem finalidade **exclusivamente educacional e de organização**. Não constitui consultoria, análise ou recomendação individual de valores mobiliários, nos termos da regulamentação da Comissão de Valores Mobiliários (CVM), nem oferta de produtos financeiros.
2.2. As simulações utilizam **premissas informadas pelo próprio usuário** e são **estimativas**. Não há garantia de rentabilidade; rentabilidade passada não é garantia de rentabilidade futura; investimentos podem gerar perdas.
2.3. Decisões de investimento são de responsabilidade exclusiva do usuário, que deve consultar profissionais habilitados quando necessário.

## 3. Cadastro e conta
3.1. O usuário deve fornecer dados verdadeiros e manter a confidencialidade de sua senha. A conta é pessoal e intransferível.
3.2. É vedado o compartilhamento de acesso. O descumprimento pode levar ao bloqueio da conta.

## 4. Planos, pagamento e renovação
4.1. Os planos (mensal, semestral e anual) e seus preços estão descritos na página de Planos. O acesso é liberado automaticamente após a confirmação do pagamento pelo meio de pagamento.
4.2. Ao término do período contratado, o acesso às ferramentas é suspenso até nova contratação. Os dados permanecem salvos, salvo pedido de exclusão.
4.3. **Direito de arrependimento**: compras realizadas pela internet podem ser canceladas em até **7 (sete) dias** contados da contratação, com devolução integral dos valores pagos (art. 49 do Código de Defesa do Consumidor). Solicite pela área de Suporte.

## 5. Teste gratuito
Novos cadastros podem receber um período de teste gratuito, conforme divulgado no site, sem cobrança automática ao final.

## 6. Propriedade intelectual
Conteúdos, aulas, marca e software são protegidos. É proibida a reprodução ou redistribuição sem autorização.

## 7. Disponibilidade e responsabilidade
Empregamos esforços razoáveis para manter o serviço disponível e seguro, sem garantia de funcionamento ininterrupto. Não nos responsabilizamos por decisões financeiras tomadas com base nas ferramentas.

## 8. Privacidade
O tratamento de dados pessoais segue a [Política de Privacidade](/privacidade) e a Lei nº 13.709/2018 (LGPD).

## 9. Alterações e foro
Estes termos podem ser atualizados, com aviso na plataforma. Aplica-se a legislação brasileira; fica eleito o foro do domicílio do consumidor.
`;

export default function Page() {
  return <LegalPage title="Termos de uso" updated="dezembro de 2026" md={md} />;
}
