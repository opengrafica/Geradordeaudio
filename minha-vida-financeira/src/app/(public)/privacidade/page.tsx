import { LegalPage } from "@/components/LegalPage";
export const metadata = { title: "Política de privacidade" };

const md = `
Esta política explica como tratamos seus dados pessoais em conformidade com a **Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD)**.

## 1. Dados que coletamos
- **Cadastro**: nome, e-mail, telefone (opcional) e senha (armazenada apenas de forma criptografada, com hash bcrypt).
- **Dados financeiros inseridos por você**: receitas, despesas, cartões, contas, dívidas, metas, investimentos, simulações e progresso nos cursos.
- **Pagamentos**: registros de assinatura e status de pagamento. **Não armazenamos dados de cartão** — o pagamento é processado pelo Mercado Pago.
- **Dados técnicos**: data do último acesso e endereço IP usado em mecanismos de segurança (limite de tentativas de login).

## 2. Finalidades e bases legais
| Finalidade | Base legal (LGPD) |
|---|---|
| Prestar o serviço contratado e manter sua conta | Execução de contrato (art. 7º, V) |
| Processar pagamentos e emitir comprovantes | Execução de contrato e obrigação legal (art. 7º, II e V) |
| Segurança e prevenção a fraudes | Legítimo interesse (art. 7º, IX) |
| Comunicações de suporte | Execução de contrato |

Não vendemos nem compartilhamos seus dados para fins de publicidade.

## 3. Compartilhamento
Somente com operadores necessários ao serviço: provedor de hospedagem/banco de dados e o processador de pagamentos (Mercado Pago), sob obrigações de confidencialidade e segurança.

## 4. Segurança
- Senhas com hash criptográfico; sessões em cookies \`HttpOnly\` e \`Secure\` assinados.
- Cada cliente acessa **apenas os próprios dados** (isolamento por conta em todas as consultas).
- Conexões criptografadas (HTTPS) e cabeçalhos de segurança.
- Acesso administrativo restrito e controlado por perfil.

## 5. Seus direitos (art. 18 da LGPD)
Você pode, a qualquer momento:
- **Acessar e baixar** todos os seus dados (Perfil → *Exportar meus dados*);
- **Corrigir** dados cadastrais (Perfil);
- **Excluir** sua conta e todos os dados (Perfil → *Excluir minha conta*);
- Solicitar informações sobre o tratamento e revogar consentimentos pelo Suporte.

## 6. Retenção
Os dados são mantidos enquanto a conta existir. Após exclusão, são apagados de forma definitiva, exceto registros que devam ser guardados por obrigação legal (por exemplo, registros fiscais de pagamento).

## 7. Encarregado (DPO)
Dúvidas e solicitações sobre dados pessoais: utilize a área de [Suporte](/contato).
`;

export default function Page() {
  return <LegalPage title="Política de privacidade" updated="dezembro de 2026" md={md} />;
}
