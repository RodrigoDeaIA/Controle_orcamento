# Orçamento do Casal

App de controle de orçamento para Rodrigo & Victoria — React + Vite + TanStack Router + shadcn/ui + Supabase.

## Setup

1. **Instalar dependências**
   ```bash
   npm install
   ```

2. **Supabase**
   - Crie um projeto em [supabase.com](https://supabase.com)
   - Rode a migration em `supabase/migrations/001_initial_schema.sql` (SQL Editor ou CLI)
   - Crie os usuários e perfis conforme `supabase/seed_auth.md`

3. **Variáveis de ambiente**
   ```bash
   cp .env.example .env
   ```
   Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.

4. **Desenvolvimento**
   ```bash
   npm run dev
   ```

5. **Deploy (Vercel)**
   - Conecte o repositório
   - Configure as env vars `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`
   - Build: `npm run build`

## Rotas

| Rota | Descrição |
|------|-----------|
| `/login` | Auth email/senha |
| `/dashboard` | Resumo mensal previsto vs realizado |
| `/lancamentos` | Gastos reais do mês |
| `/quem-paga` | Quem pagou cada conta |
| `/reservas` | Controle de reservas mensais |
| `/historico` | Consulta meses anteriores |
| `/configuracoes` | Cadastro de despesas e reservas |

## Regras de negócio

- **Compartilhada** → 50/50
- **Individual Rodrigo** → Rodrigo 100%
- **Individual Victoria** → Victoria 100%
- Rendas padrão: Rodrigo R$ 9.500 · Victoria R$ 1.000 (editável por mês)
