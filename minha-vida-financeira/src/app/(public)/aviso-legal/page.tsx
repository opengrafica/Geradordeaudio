import { LegalPage } from "@/components/LegalPage";
export const metadata = { title: "Aviso legal" };

const md = `
> **A Minha Vida Financeira é uma plataforma de educação e organização financeira.**

- O conteúdo, as calculadoras e os simuladores têm **finalidade exclusivamente educacional**.
- **Não somos** instituição financeira, corretora, consultoria de valores mobiliários nem analistas de valores mobiliários, e **não fazemos recomendação individual de investimentos** (Resolução CVM nº 19/2021 e nº 20/2021).
- As simulações são **estimativas** baseadas em taxas e premissas **editáveis informadas pelo usuário**. Taxas de exemplo exibidas podem estar desatualizadas — confira sempre os valores vigentes em fontes oficiais (Banco Central, Tesouro Direto, B3, CVM).
- **Não há garantia de rentabilidade.** Rentabilidade passada não é garantia de rentabilidade futura. Investimentos em renda variável podem resultar em perda do capital investido.
- Regras tributárias simplificadas são usadas nos cálculos (tabela regressiva do IR, isenções de LCI/LCA, alíquotas de renda variável). Não são considerados IOF, come-cotas, compensação de prejuízos e outras particularidades. Consulte a Receita Federal ou um contador.
- Antes de investir, avalie seu perfil (suitability), leia a documentação oficial do produto e, se necessário, procure um profissional certificado (ex.: CEA, CFP®) ou consultor registrado na CVM.
`;

export default function Page() {
  return <LegalPage title="Aviso legal" updated="dezembro de 2026" md={md} />;
}
