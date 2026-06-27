import type { BalancoPessoa, Despesa, Lancamento, Renda, ReservaMensal, ResumoLinha, Usuario } from "./types";
import { RENDA_PADRAO } from "./constants";

export function num(v: number | string | null | undefined): number {
  if (v == null) return 0;
  return typeof v === "number" ? v : Number(v) || 0;
}

export function calcularResumoDespesas(
  despesas: Despesa[],
  lancamentos: Lancamento[],
): ResumoLinha[] {
  const despesasAtivas = despesas.filter((d) => d.ativo && d.categoria === "despesa");

  return despesasAtivas.map((despesa) => {
    const related = lancamentos.filter(
      (l) => l.tipo === "despesa" && l.despesa_id === despesa.id,
    );
    const realizadoRodrigo = related.reduce((s, l) => s + num(l.valor_rodrigo), 0);
    const realizadoVictoria = related.reduce((s, l) => s + num(l.valor_victoria), 0);

    return {
      despesa,
      previstoRodrigo: num(despesa.valor_rodrigo),
      previstoVictoria: num(despesa.valor_victoria),
      previstoTotal: num(despesa.valor_total),
      realizadoRodrigo,
      realizadoVictoria,
      realizadoTotal: realizadoRodrigo + realizadoVictoria,
    };
  });
}

export function calcularResumoReservas(
  despesas: Despesa[],
  reservasMensais: ReservaMensal[],
): Array<{
  despesa: Despesa;
  previstoRodrigo: number;
  previstoVictoria: number;
  previstoTotal: number;
  guardouRodrigo: boolean;
  guardouVictoria: boolean;
  progressoRodrigo: number;
  progressoVictoria: number;
  meta: number | null;
}> {
  const reservas = despesas.filter((d) => d.ativo && d.categoria === "reserva");

  return reservas.map((despesa) => {
    const rm = reservasMensais.find((r) => r.despesa_id === despesa.id);
    return {
      despesa,
      previstoRodrigo: num(despesa.valor_rodrigo),
      previstoVictoria: num(despesa.valor_victoria),
      previstoTotal: num(despesa.valor_total),
      guardouRodrigo: rm?.guardou_rodrigo ?? false,
      guardouVictoria: rm?.guardou_victoria ?? false,
      progressoRodrigo: num(rm?.valor_guardado_rodrigo),
      progressoVictoria: num(rm?.valor_guardado_victoria),
      meta: despesa.meta_reserva,
    };
  });
}

export function calcularBalanco(
  rendas: Renda[],
  resumoDespesas: ResumoLinha[],
  resumoReservas: ReturnType<typeof calcularResumoReservas>,
  lancamentosReserva: Lancamento[],
): BalancoPessoa[] {
  const usuarios: Usuario[] = ["rodrigo", "victoria"];

  return usuarios.map((usuario) => {
    const renda = rendas.find((r) => r.usuario === usuario);
    const entrada = num(renda?.valor ?? RENDA_PADRAO[usuario]);

    const previstoDespesas =
      usuario === "rodrigo"
        ? resumoDespesas.reduce((s, r) => s + r.previstoRodrigo, 0)
        : resumoDespesas.reduce((s, r) => s + r.previstoVictoria, 0);

    const previstoReservas =
      usuario === "rodrigo"
        ? resumoReservas.reduce((s, r) => s + r.previstoRodrigo, 0)
        : resumoReservas.reduce((s, r) => s + r.previstoVictoria, 0);

    const realizadoDespesas =
      usuario === "rodrigo"
        ? resumoDespesas.reduce((s, r) => s + r.realizadoRodrigo, 0)
        : resumoDespesas.reduce((s, r) => s + r.realizadoVictoria, 0);

    const realizadoReservas = lancamentosReserva.reduce((s, l) => {
      return s + (usuario === "rodrigo" ? num(l.valor_rodrigo) : num(l.valor_victoria));
    }, 0);

    const sobraReal = entrada - realizadoDespesas - realizadoReservas;

    return {
      usuario,
      entrada,
      previstoDespesas,
      previstoReservas,
      realizadoDespesas,
      realizadoReservas,
      sobraReal,
    };
  });
}

export function progressoReservaAcumulado(
  despesaId: string,
  todasReservas: ReservaMensal[],
): { rodrigo: number; victoria: number; total: number } {
  const rows = todasReservas.filter((r) => r.despesa_id === despesaId);
  const rodrigo = rows.reduce((s, r) => s + num(r.valor_guardado_rodrigo), 0);
  const victoria = rows.reduce((s, r) => s + num(r.valor_guardado_victoria), 0);
  return { rodrigo, victoria, total: rodrigo + victoria };
}
