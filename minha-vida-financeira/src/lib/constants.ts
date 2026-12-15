export const APP_NAME = "Minha Vida Financeira";
export const APP_TAGLINE = "Organize, economize e invista";

export const INCOME_CATEGORIES = ["Salário", "Renda extra", "Freelance", "Aluguel recebido", "Rendimentos", "Benefícios", "Vendas", "Outras receitas"];
export const EXPENSE_CATEGORIES = [
  "Moradia",
  "Alimentação",
  "Mercado",
  "Delivery e restaurantes",
  "Transporte",
  "Saúde",
  "Educação",
  "Lazer",
  "Assinaturas",
  "Vestuário",
  "Cuidados pessoais",
  "Contas (água, luz, internet)",
  "Pets",
  "Presentes e doações",
  "Dívidas e juros",
  "Tarifas bancárias",
  "Outros",
];
/** Categorias normalmente associadas a gastos supérfluos — usadas na análise de desperdícios. */
export const DISCRETIONARY = ["Delivery e restaurantes", "Lazer", "Assinaturas", "Vestuário", "Cuidados pessoais", "Presentes e doações"];

export const GOAL_TYPES: Record<string, string> = {
  HOUSE: "Comprar uma casa",
  CAR: "Comprar um carro",
  TRAVEL: "Fazer uma viagem",
  DEBT: "Pagar dívidas",
  SAVINGS: "Guardar dinheiro",
  WEALTH: "Construir patrimônio",
  FREEDOM: "Independência financeira",
  EMERGENCY: "Reserva de emergência",
  OTHER: "Outro objetivo",
};

export const INVESTMENT_TYPES = ["Tesouro Selic", "Tesouro IPCA+", "Tesouro Prefixado", "CDB", "LCI", "LCA", "Poupança", "Fundo de investimento", "Fundo imobiliário (FII)", "Ações", "ETF", "Previdência", "Outros"];

export const DISCLAIMER =
  "Conteúdo com finalidade exclusivamente educacional e de organização financeira. As simulações são estimativas baseadas nas premissas informadas, não representam garantia de rentabilidade nem recomendação individual de investimento. Rentabilidade passada não garante rentabilidade futura. Antes de investir, consulte um profissional certificado e leia os documentos oficiais dos produtos.";
