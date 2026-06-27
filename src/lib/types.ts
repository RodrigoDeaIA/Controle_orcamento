export type Usuario = "rodrigo" | "victoria";
export type TipoDespesa = "compartilhada" | "rodrigo" | "victoria";
export type CategoriaDespesa = "despesa" | "reserva";
export type QuemPagou = "rodrigo" | "victoria" | "ambos";
export type TipoLancamento = "despesa" | "reserva";

export interface Profile {
  id: string;
  usuario: Usuario;
  nome: string;
}

export interface Despesa {
  id: string;
  nome: string;
  tipo: TipoDespesa;
  categoria: CategoriaDespesa;
  valor_total: number;
  valor_rodrigo: number;
  valor_victoria: number;
  meta_reserva: number | null;
  descricao_objetivo: string | null;
  ativo: boolean;
  ordem: number;
  created_at: string;
}

export interface Lancamento {
  id: string;
  mes: string;
  data: string;
  descricao: string;
  despesa_id: string | null;
  tipo: TipoLancamento;
  quem_pagou: QuemPagou | null;
  valor_rodrigo: number;
  valor_victoria: number;
  observacao: string | null;
  created_at: string;
  despesas?: Pick<Despesa, "nome" | "categoria"> | null;
}

export interface ReservaMensal {
  id: string;
  mes: string;
  despesa_id: string;
  guardou_rodrigo: boolean;
  guardou_victoria: boolean;
  valor_guardado_rodrigo: number;
  valor_guardado_victoria: number;
  created_at: string;
}

export interface PagamentoMes {
  id: string;
  mes: string;
  despesa_id: string;
  quem_pagou: QuemPagou | null;
  observacao: string | null;
  updated_at: string;
}

export interface Renda {
  id: string;
  mes: string;
  usuario: Usuario;
  valor: number;
  descricao: string | null;
}

export interface ResumoLinha {
  despesa: Despesa;
  previstoRodrigo: number;
  previstoVictoria: number;
  previstoTotal: number;
  realizadoRodrigo: number;
  realizadoVictoria: number;
  realizadoTotal: number;
}

export interface BalancoPessoa {
  usuario: Usuario;
  entrada: number;
  previstoDespesas: number;
  previstoReservas: number;
  realizadoDespesas: number;
  realizadoReservas: number;
  sobraReal: number;
}
