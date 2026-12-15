# Minha Vida Financeira — Organize, Economize e Invista

Plataforma SaaS de **educação e organização financeira**, pronta para vender por assinatura.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind · Prisma + PostgreSQL · autenticação própria (JWT em cookie HttpOnly + bcrypt) · Recharts · jsPDF · Mercado Pago (Checkout Pro + webhook).

## O que está incluído

| Área | Recursos |
|---|---|
| **Painel** | Saldo atual, receitas/despesas do mês, disponível para economizar, dívidas, total investido, patrimônio líquido, evolução do patrimônio, metas, gráficos, 5 indicadores de saúde financeira, contas próximas e "próximo passo" |
| **Organização** | Lançamentos (rendas, despesas fixas/variáveis, gastos diários, categorias, copiar fixos do mês anterior) · Cartões de crédito (fatura por ciclo de fechamento, % do limite) · Contas a pagar/receber (parcelas, vencidas, baixa com lançamento automático) · Planejamento mensal (orçamento por categoria, sugestão 50‑30‑20) · Detecção automática de desperdícios · Passo a passo em cada tela |
| **Dívidas** | Cadastro com juros e vencimentos · total devido · Avalanche x Bola de neve x só mínimos · plano mês a mês · economia de juros · simulador de parcelamento (Tabela Price) |
| **Reserva de emergência** | Custo de vida automático · metas 3/6/12 meses · aporte mensal · tempo até a meta · fontes oficiais para estudar opções de baixo risco/liquidez |
| **Calculadoras (A–I)** | Juros simples, compostos, aportes, rendimento mensal/anual, inflação, rentabilidade real (Fisher + IR), metas, prazo para patrimônio, comparação entre investimentos — todas com explicação do cálculo e salvamento no histórico |
| **Simulador** | Tesouro Selic/IPCA+/Prefixado, CDB, LCI/LCA, fundos, FIIs, ações, ETFs e personalizado · IR por aporte (tabela regressiva), taxas, inflação · bruto, líquido, poder de compra, gráfico · premissas editáveis e transparentes |
| **Escola** | 10 módulos com explicação, exemplos, tabelas, exercícios corrigidos e atividade prática · progresso salvo |
| **Metas** | Casa, carro, viagem, dívidas, guardar, patrimônio, independência financeira (com calculadora), reserva · quanto guardar por mês · depósitos |
| **Relatórios** | Resumo mensal e anual, comparação entre meses, despesas por categoria, evolução das economias e dos investimentos, progresso das metas · **exportação em PDF** |
| **Área do cliente** | Cadastro/login, perfil, troca de senha, histórico de simulações, progresso dos cursos, pagamentos, suporte por chamados, **exportar dados e excluir conta (LGPD)** |
| **Administração** | Faturamento do mês/12 meses, MRR/ARR, ticket médio, assinantes, testes, conversão · clientes (cadastrar, buscar, liberar +7d/1/6/12 meses, revogar, bloquear/desbloquear, redefinir senha, tornar admin, excluir) · pagamentos (aprovar Pix manual, cancelar, reembolsar) · relatório de vendas por mês e por plano · planos (CRUD) · aulas (CRUD em Markdown + exercícios) · suporte |
| **Vendas** | Página de apresentação, planos e preços, checkout Mercado Pago (Pix, cartão, boleto), liberação automática via webhook, teste grátis configurável, termos, privacidade, aviso legal, suporte/FAQ |

**Segurança:** dados sempre filtrados pelo usuário da sessão (testado: um cliente não lê/edita dados de outro), validação Zod em todas as APIs, bcrypt (custo 12), cookie HttpOnly/Secure/SameSite, bloqueio imediato (checagem no banco a cada requisição), limite de tentativas de login, cabeçalhos de segurança (HSTS, X‑Frame‑Options etc.), webhook confirmado na API do Mercado Pago + assinatura HMAC opcional.

---

## 1. Publicar

### 1.1 Banco de dados (Easypanel) — já criado
Serviço **`mvf-db`** (Postgres 17) no projeto **`projetos`** do Easypanel, com porta externa **54329**.

`DATABASE_URL` = `postgresql://mvf:SENHA@187.127.41.74:54329/mvf?schema=public&connection_limit=5`

A senha está no Easypanel → projetos → mvf-db → Credenciais. Se o servidor tiver firewall, libere a porta 54329.

### 1.2 Vercel
1. Em vercel.com → **Add New → Project** → importe o repositório do GitHub.
2. **Root Directory:** `minha-vida-financeira` (Framework: Next.js, detectado automaticamente).
3. **Environment Variables** (veja `.env.example`):
   - `DATABASE_URL` — a URL acima
   - `AUTH_SECRET` — gere com `openssl rand -base64 48`
   - `APP_URL` — ex.: `https://minhavidafinanceira.vercel.app` (ou seu domínio)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` — administrador criado no 1º deploy
   - `MERCADOPAGO_ACCESS_TOKEN`, `MERCADOPAGO_WEBHOOK_SECRET` — opcionais (ver §3)
   - `TRIAL_DAYS` (padrão 7), `SUPPORT_EMAIL`, `SUPPORT_WHATSAPP`
4. **Deploy.** O script `vercel-build` cria as tabelas (`prisma migrate deploy`), cadastra planos, 10 aulas e o admin (`seed`, que nunca sobrescreve edições) e compila o app.
5. Domínio próprio: Vercel → Settings → Domains. Atualize `APP_URL`.

### 1.3 Rodar localmente
```bash
cd minha-vida-financeira
cp .env.example .env      # ajuste DATABASE_URL etc.
npm install
npx prisma migrate deploy && npm run db:seed
npm run dev               # http://localhost:3000
npm test                  # testes das fórmulas financeiras
```

## 2. Administrar
- Entre com `ADMIN_EMAIL`/`ADMIN_PASSWORD` → você cai em **/admin**. **Troque a senha** em Meu perfil.
- **Clientes:** cadastre, libere acesso (cortesias, parceiros), bloqueie inadimplentes ou abusos.
- **Pagamentos:** sem Mercado Pago, cada pedido fica *Pendente*: receba o Pix e clique **Aprovar** (libera o acesso na hora). Reembolso encerra o período.
- **Planos:** altere preços, benefícios, destaque e ative/desative. A página de vendas atualiza sozinha.
- **Aulas:** crie novos módulos/aulas em Markdown com exercícios (JSON) e veja quantos concluíram e a média de acertos.
- **Suporte:** responda os chamados; o cliente vê a resposta na área dele.
- **Backups:** configure backup diário do `mvf-db` no Easypanel.

## 3. Comercializar
1. **Mercado Pago:** crie uma aplicação em mercadopago.com.br/developers → copie o *Access Token de produção* para `MERCADOPAGO_ACCESS_TOKEN`. Em *Webhooks*, cadastre `https://SEU_DOMINIO/api/webhooks/mercadopago` (evento **Pagamentos**) e copie a *assinatura secreta* para `MERCADOPAGO_WEBHOOK_SECRET`. Redeploy. Teste com credenciais de teste antes.
2. **Fluxo de venda:** landing → planos → cadastro (teste grátis) → checkout → pagamento → webhook aprova → acesso liberado automaticamente. Renovação antecipada soma ao período vigente.
3. **Divulgação:** use a landing (`/`) e `/planos` como links de anúncio/bio. O teste grátis (`TRIAL_DAYS`) aumenta a conversão.
4. **Obrigações (consulte um contador/advogado):**
   - Formalize-se (MEI/ME) e emita nota fiscal das assinaturas (serviço de educação/treinamento).
   - Preencha razão social/CNPJ e contato nos Termos e na Política de Privacidade.
   - CDC: direito de arrependimento de 7 dias (já informado no checkout), preço claro, sem renovação automática oculta.
   - LGPD: indique um encarregado (DPO); exportação e exclusão de dados já estão no Perfil.
   - CVM: mantenha o posicionamento **educacional** — não faça recomendações individuais de investimento nem prometa ganhos (os avisos já estão em todas as telas e simulações).

## 4. Testes realizados
- 21 testes unitários (`npm test`) das fórmulas: juros, equivalência de taxas, valor futuro, aporte necessário, prazo, Fisher, inflação, IR regressivo, Price, Avalanche/Bola de neve, reserva, desperdícios e serialização.
- 64 verificações ponta a ponta em navegador (Playwright) sobre o build de produção: cadastro/teste grátis, lançamentos, todas as 15 telas do cliente e 6 do admin sem erros, dashboard, desperdícios, plano de dívidas, as 9 calculadoras, simulador, aula + exercícios, PDF, histórico, chamados, exportação LGPD, **isolamento entre clientes**, bloqueio de não‑admin, checkout manual + aprovação, faturamento, bloqueio de usuário, layout mobile sem rolagem horizontal.

---
*Conteúdo educacional. Simulações não garantem rentabilidade e não são recomendação de investimento.*
