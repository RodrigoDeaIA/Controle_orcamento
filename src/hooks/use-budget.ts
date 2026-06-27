import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Despesa, Lancamento, PagamentoMes, Renda, ReservaMensal } from "@/lib/types";
import { RENDA_PADRAO } from "@/lib/constants";

export function useDespesas() {
  return useQuery({
    queryKey: ["despesas"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("despesas")
        .select("*")
        .order("ordem", { ascending: true });
      if (error) throw error;
      return data as Despesa[];
    },
  });
}

export function useMesData(mes: string) {
  const lancamentos = useQuery({
    queryKey: ["lancamentos", mes],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lancamentos")
        .select("*, despesas(nome, categoria)")
        .eq("mes", mes)
        .order("data", { ascending: false });
      if (error) throw error;
      return data as Lancamento[];
    },
  });

  const reservasMensais = useQuery({
    queryKey: ["reservas_mensais", mes],
    queryFn: async () => {
      const { data, error } = await supabase.from("reservas_mensais").select("*").eq("mes", mes);
      if (error) throw error;
      return data as ReservaMensal[];
    },
  });

  const pagamentosMes = useQuery({
    queryKey: ["pagamentos_mes", mes],
    queryFn: async () => {
      const { data, error } = await supabase.from("pagamentos_mes").select("*").eq("mes", mes);
      if (error) throw error;
      return data as PagamentoMes[];
    },
  });

  const rendas = useQuery({
    queryKey: ["rendas", mes],
    queryFn: async () => {
      const { data, error } = await supabase.from("rendas").select("*").eq("mes", mes);
      if (error) throw error;
      return data as Renda[];
    },
  });

  return { lancamentos, reservasMensais, pagamentosMes, rendas };
}

export function useTodasReservas() {
  return useQuery({
    queryKey: ["reservas_mensais", "all"],
    queryFn: async () => {
      const { data, error } = await supabase.from("reservas_mensais").select("*");
      if (error) throw error;
      return data as ReservaMensal[];
    },
  });
}

export function useMesesHistorico() {
  return useQuery({
    queryKey: ["meses_historico"],
    queryFn: async () => {
      const [lanc, res, pag, ren] = await Promise.all([
        supabase.from("lancamentos").select("mes"),
        supabase.from("reservas_mensais").select("mes"),
        supabase.from("pagamentos_mes").select("mes"),
        supabase.from("rendas").select("mes"),
      ]);
      const meses = new Set<string>();
      for (const row of lanc.data ?? []) meses.add(row.mes);
      for (const row of res.data ?? []) meses.add(row.mes);
      for (const row of pag.data ?? []) meses.add(row.mes);
      for (const row of ren.data ?? []) meses.add(row.mes);
      return Array.from(meses).sort().reverse();
    },
  });
}

export function useEnsureRendas(mes: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data: existing } = await supabase.from("rendas").select("*").eq("mes", mes);
      const rows = existing ?? [];
      const inserts = [];
      if (!rows.find((r) => r.usuario === "rodrigo")) {
        inserts.push({ mes, usuario: "rodrigo", valor: RENDA_PADRAO.rodrigo });
      }
      if (!rows.find((r) => r.usuario === "victoria")) {
        inserts.push({ mes, usuario: "victoria", valor: RENDA_PADRAO.victoria });
      }
      if (inserts.length) {
        const { error } = await supabase.from("rendas").insert(inserts);
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["rendas", mes] }),
  });
}

export function invalidateMes(qc: ReturnType<typeof useQueryClient>, mes: string) {
  qc.invalidateQueries({ queryKey: ["lancamentos", mes] });
  qc.invalidateQueries({ queryKey: ["reservas_mensais", mes] });
  qc.invalidateQueries({ queryKey: ["pagamentos_mes", mes] });
  qc.invalidateQueries({ queryKey: ["rendas", mes] });
  qc.invalidateQueries({ queryKey: ["meses_historico"] });
}
