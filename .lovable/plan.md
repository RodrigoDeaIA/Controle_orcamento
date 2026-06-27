

# Plano: Ciclo mensal + entradas recorrentes

## 1. Entradas recorrentes
- Novo campo opcional `recorrente: boolean` em `IncomeEntry` + `diaDoMes: number` (1-31).
- No formulário de entrada manual, adicionar checkbox "Repetir todo mês" e input de "Dia do mês" (default: hoje).
- Ao listar/calcular entradas do mês, expandir recorrentes virtualmente: para cada entrada recorrente, gerar uma instância no mês selecionado (data = `YYYY-MM-DD` com o dia escolhido, clamped ao último dia do mês se necessário).
- Entradas recorrentes aparecem em todos os meses ≥ data de criação até serem removidas.
- Botão de remover recorrente avisa: "Remover de todos os meses futuros?"

## 2. Ciclo mensal configurável (data de fechamento da fatura)
- Atualmente o "mês" usa mês-calendário puro (`YYYY-MM` da `data` da transação).
- Adicionar configuração por usuário: **dia de fechamento da fatura** (default: dia 1 = mês-calendário). Salvo em `finance:<user>:settings`.
- Nova função `cycleKey(data, diaFechamento)`: retorna o "ciclo" ao qual a data pertence. Ex: fechamento dia 10 → transações de 11/nov a 10/dez pertencem ao ciclo "2025-12".
- Substituir todos os usos de `monthKey(t.data)` por `cycleKey(t.data, settings.fechamento)` em transações, entradas e gráficos.
- UI: card "Configurações" no topo do painel com seletor "Dia de fechamento da fatura" (1-28).
- O seletor de mês passa a mostrar "Ciclo" (ex: "Dez/2025" = 11/nov–10/dez).

## 3. Aplicar nas duas telas
- `/meu-painel`: filtros de mês usam ciclo do usuário logado.
- `/casal`: cada usuário usa seu próprio ciclo; a comparação lado a lado respeita o ciclo de cada um para o mesmo "mês de referência" selecionado.

## 4. Persistência
- Nova chave: `finance:<user>:settings` → `{ diaFechamento: number }`.
- `IncomeEntry` ganha campos opcionais (`recorrente`, `diaDoMes`) — retrocompatível.

## 5. Arquivos a editar
- `src/lib/types.ts` — adicionar campos.
- `src/lib/storage.ts` — getters/setters de settings.
- `src/lib/format.ts` — adicionar `cycleKey()` e helpers de ciclo.
- `src/routes/meu-painel.tsx` — UI de recorrência, settings de ciclo, expansão de recorrentes.
- `src/routes/casal.tsx` — usar ciclo de cada usuário.

Pronto para implementar.

