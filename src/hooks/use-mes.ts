import { useNavigate, useSearch } from "@tanstack/react-router";
import { currentMonthKey } from "@/lib/format";

export function useMes() {
  const search = useSearch({ strict: false }) as { mes?: string };
  const navigate = useNavigate();
  const mes = search.mes ?? currentMonthKey();

  const setMes = (novoMes: string) => {
    navigate({
      search: (prev: Record<string, unknown>) => ({ ...prev, mes: novoMes }),
    });
  };

  return { mes, setMes };
}

export function formatMesLabel(mes: string): string {
  const [y, m] = mes.split("-").map(Number);
  const nomes = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
  ];
  if (!y || !m) return mes;
  return `${nomes[m - 1]} ${y}`;
}
