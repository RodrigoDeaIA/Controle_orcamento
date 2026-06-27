import type { QuemPagou, TipoDespesa, Usuario } from "./types";

export const USER_NAMES: Record<Usuario, string> = {
  rodrigo: "Rodrigo",
  victoria: "Victoria",
};

export const RENDA_PADRAO: Record<Usuario, number> = {
  rodrigo: 9500,
  victoria: 1000,
};

export const TIPO_LABELS: Record<TipoDespesa, string> = {
  compartilhada: "Compartilhada",
  rodrigo: "Individual Rodrigo",
  victoria: "Individual Victoria",
};

export const TIPO_EMOJI: Record<TipoDespesa, string> = {
  compartilhada: "🤝",
  rodrigo: "👤 Rodrigo",
  victoria: "👤 Victoria",
};

export const QUEM_PAGOU_OPTIONS: { value: QuemPagou; label: string }[] = [
  { value: "rodrigo", label: "Rodrigo" },
  { value: "victoria", label: "Victoria" },
  { value: "ambos", label: "Ambos" },
];
