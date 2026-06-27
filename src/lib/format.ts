export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatDate(iso: string): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export function monthKey(iso: string): string {
  return iso.slice(0, 7); // YYYY-MM
}

export function currentMonthKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/**
 * Retorna o ciclo (YYYY-MM) ao qual a data pertence dado um dia de fechamento.
 * Ex: fechamento dia 10 → transações de 11/nov a 10/dez pertencem ao ciclo "2025-12".
 * Fechamento dia 1 = mês-calendário puro.
 */
export function cycleKey(iso: string, diaFechamento: number): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso.slice(0, 7);
  if (diaFechamento <= 1) return `${y}-${String(m).padStart(2, "0")}`;
  let cy = y;
  let cm = m;
  if (d > diaFechamento) {
    cm += 1;
    if (cm > 12) {
      cm = 1;
      cy += 1;
    }
  }
  return `${cy}-${String(cm).padStart(2, "0")}`;
}

export function currentCycleKey(diaFechamento: number): string {
  const d = new Date();
  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return cycleKey(iso, diaFechamento);
}

export function formatCycleLabel(key: string, diaFechamento: number): string {
  const [y, m] = key.split("-").map(Number);
  if (!y || !m) return key;
  const meses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
  const base = `${meses[m - 1]}/${y}`;
  if (diaFechamento <= 1) return base;
  let pm = m - 1;
  let py = y;
  if (pm < 1) {
    pm = 12;
    py = y - 1;
  }
  return `${base} (${diaFechamento + 1}/${String(pm).padStart(2, "0")}/${py} – ${diaFechamento}/${String(m).padStart(2, "0")}/${y})`;
}

export function lastDayOfMonth(year: number, month1to12: number): number {
  return new Date(year, month1to12, 0).getDate();
}

/** Data ISO para o "dia X" dentro de um ciclo YYYY-MM, clamped ao último dia. */
export function dateForCycleDay(cycle: string, day: number): string {
  const [y, m] = cycle.split("-").map(Number);
  if (!y || !m) return cycle;
  const last = lastDayOfMonth(y, m);
  const d = Math.min(Math.max(1, day), last);
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}
