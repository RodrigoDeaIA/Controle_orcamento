export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          usuario: "rodrigo" | "victoria";
          nome: string;
          created_at: string;
        };
        Insert: {
          id: string;
          usuario: "rodrigo" | "victoria";
          nome: string;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
      };
      despesas: {
        Row: {
          id: string;
          nome: string;
          tipo: "compartilhada" | "rodrigo" | "victoria";
          categoria: "despesa" | "reserva";
          valor_total: number;
          valor_rodrigo: number;
          valor_victoria: number;
          meta_reserva: number | null;
          descricao_objetivo: string | null;
          ativo: boolean;
          ordem: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          nome: string;
          tipo: "compartilhada" | "rodrigo" | "victoria";
          categoria?: "despesa" | "reserva";
          valor_total?: number;
          meta_reserva?: number | null;
          descricao_objetivo?: string | null;
          ativo?: boolean;
          ordem?: number;
        };
        Update: Partial<Database["public"]["Tables"]["despesas"]["Insert"]>;
      };
      lancamentos: {
        Row: {
          id: string;
          mes: string;
          data: string;
          descricao: string;
          despesa_id: string | null;
          tipo: "despesa" | "reserva";
          quem_pagou: "rodrigo" | "victoria" | "ambos" | null;
          valor_rodrigo: number;
          valor_victoria: number;
          observacao: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          mes: string;
          data: string;
          descricao: string;
          despesa_id?: string | null;
          tipo: "despesa" | "reserva";
          quem_pagou?: "rodrigo" | "victoria" | "ambos" | null;
          valor_rodrigo?: number;
          valor_victoria?: number;
          observacao?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["lancamentos"]["Insert"]>;
      };
      reservas_mensais: {
        Row: {
          id: string;
          mes: string;
          despesa_id: string;
          guardou_rodrigo: boolean;
          guardou_victoria: boolean;
          valor_guardado_rodrigo: number;
          valor_guardado_victoria: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          mes: string;
          despesa_id: string;
          guardou_rodrigo?: boolean;
          guardou_victoria?: boolean;
          valor_guardado_rodrigo?: number;
          valor_guardado_victoria?: number;
        };
        Update: Partial<Database["public"]["Tables"]["reservas_mensais"]["Insert"]>;
      };
      pagamentos_mes: {
        Row: {
          id: string;
          mes: string;
          despesa_id: string;
          quem_pagou: "rodrigo" | "victoria" | "ambos" | null;
          observacao: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          mes: string;
          despesa_id: string;
          quem_pagou?: "rodrigo" | "victoria" | "ambos" | null;
          observacao?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["pagamentos_mes"]["Insert"]>;
      };
      rendas: {
        Row: {
          id: string;
          mes: string;
          usuario: "rodrigo" | "victoria";
          valor: number;
          descricao: string | null;
        };
        Insert: {
          id?: string;
          mes: string;
          usuario: "rodrigo" | "victoria";
          valor: number;
          descricao?: string | null;
        };
        Update: Partial<Database["public"]["Tables"]["rendas"]["Insert"]>;
      };
    };
  };
}
