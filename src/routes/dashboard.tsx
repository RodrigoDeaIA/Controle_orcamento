import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import { PageContainer, PageHeader } from "@/components/page-header";
import { MesSelector } from "@/components/mes-selector";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table";
import { useMes } from "@/hooks/use-mes";
import { useDespesas, useMesData, useEnsureRendas } from "@/hooks/use-budget";
import { formatBRL } from "@/lib/format";
import { TIPO_EMOJI } from "@/lib/constants";
import { USER_NAMES } from "@/lib/constants";
import {
  calcularBalanco,
  calcularResumoDespesas,
  calcularResumoReservas,
} from "@/lib/calculations";
import { RENDA_PADRAO } from "@/lib/constants";

export const Route = createFileRoute("/dashboard")({
  validateSearch: (s: Record<string, unknown>) => ({
    mes: (s.mes as string) || undefined,
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { mes, setMes } = useMes();
  const { data: despesas = [], isLoading } = useDespesas();
  const { lancamentos, reservasMensais, rendas } = useMesData(mes);
  const ensureRendas = useEnsureRendas(mes);

  useEffect(() => {
    ensureRendas.mutate();
  }, [mes]);

  const resumoDespesas = useMemo(
    () => calcularResumoDespesas(despesas, lancamentos.data ?? []),
    [despesas, lancamentos.data],
  );

  const resumoReservas = useMemo(
    () => calcularResumoReservas(despesas, reservasMensais.data ?? []),
    [despesas, reservasMensais.data],
  );

  const lancReserva = (lancamentos.data ?? []).filter((l) => l.tipo === "reserva");

  const rendasMes = rendas.data?.length
    ? rendas.data
    : [
        { mes, usuario: "rodrigo" as const, valor: RENDA_PADRAO.rodrigo, id: "", descricao: null },
        { mes, usuario: "victoria" as const, valor: RENDA_PADRAO.victoria, id: "", descricao: null },
      ];

  const balanco = useMemo(
    () => calcularBalanco(rendasMes, resumoDespesas, resumoReservas, lancReserva),
    [rendasMes, resumoDespesas, resumoReservas, lancReserva],
  );

  const totaisDespesas = resumoDespesas.reduce(
    (acc, r) => ({
      prevR: acc.prevR + r.previstoRodrigo,
      prevV: acc.prevV + r.previstoVictoria,
      prevT: acc.prevT + r.previstoTotal,
      realT: acc.realT + r.realizadoTotal,
    }),
    { prevR: 0, prevV: 0, prevT: 0, realT: 0 },
  );

  if (isLoading) {
    return (
      <PageContainer>
        <p className="text-muted-foreground">Carregando...</p>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        title="Resumo Mensal"
        description="Previsto vs realizado — troque o mês para consultar outro período."
      >
        <MesSelector mes={mes} onChange={setMes} />
      </PageHeader>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Despesas</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Despesa</TableHead>
                <TableHead>Responsável</TableHead>
                <TableHead className="text-right">Prev. Rodrigo</TableHead>
                <TableHead className="text-right">Prev. Victoria</TableHead>
                <TableHead className="text-right">Prev. Total</TableHead>
                <TableHead className="text-right">Realizado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {resumoDespesas.map((r) => (
                <TableRow key={r.despesa.id}>
                  <TableCell className="font-medium">{r.despesa.nome}</TableCell>
                  <TableCell>{TIPO_EMOJI[r.despesa.tipo]}</TableCell>
                  <TableCell className="text-right">{formatBRL(r.previstoRodrigo)}</TableCell>
                  <TableCell className="text-right">{formatBRL(r.previstoVictoria)}</TableCell>
                  <TableCell className="text-right">{formatBRL(r.previstoTotal)}</TableCell>
                  <TableCell className="text-right">{formatBRL(r.realizadoTotal)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={2} className="font-semibold">
                  Total
                </TableCell>
                <TableCell className="text-right font-semibold">{formatBRL(totaisDespesas.prevR)}</TableCell>
                <TableCell className="text-right font-semibold">{formatBRL(totaisDespesas.prevV)}</TableCell>
                <TableCell className="text-right font-semibold">{formatBRL(totaisDespesas.prevT)}</TableCell>
                <TableCell className="text-right font-semibold">{formatBRL(totaisDespesas.realT)}</TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Reservas do mês</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reserva</TableHead>
                <TableHead>Responsável</TableHead>
                <TableHead className="text-right">Meta Rodrigo</TableHead>
                <TableHead className="text-right">Meta Victoria</TableHead>
                <TableHead className="text-right">Meta Total</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {resumoReservas.map((r) => {
                const okR = !r.previstoRodrigo || r.guardouRodrigo;
                const okV = !r.previstoVictoria || r.guardouVictoria;
                const ok = okR && okV;
                return (
                  <TableRow key={r.despesa.id}>
                    <TableCell className="font-medium">{r.despesa.nome}</TableCell>
                    <TableCell>{TIPO_EMOJI[r.despesa.tipo]}</TableCell>
                    <TableCell className="text-right">{formatBRL(r.previstoRodrigo)}</TableCell>
                    <TableCell className="text-right">{formatBRL(r.previstoVictoria)}</TableCell>
                    <TableCell className="text-right">{formatBRL(r.previstoTotal)}</TableCell>
                    <TableCell>{ok ? "✅ Guardado" : "⏳ Pendente"}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Balanço por pessoa</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pessoa</TableHead>
                <TableHead className="text-right">Entrada</TableHead>
                <TableHead className="text-right">Prev. Despesas</TableHead>
                <TableHead className="text-right">Prev. Reservas</TableHead>
                <TableHead className="text-right">Realizado Desp.</TableHead>
                <TableHead className="text-right">Realizado Res.</TableHead>
                <TableHead className="text-right">Sobra Real</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {balanco.map((b) => (
                <TableRow key={b.usuario}>
                  <TableCell className="font-medium">{USER_NAMES[b.usuario]}</TableCell>
                  <TableCell className="text-right">{formatBRL(b.entrada)}</TableCell>
                  <TableCell className="text-right">{formatBRL(b.previstoDespesas)}</TableCell>
                  <TableCell className="text-right">{formatBRL(b.previstoReservas)}</TableCell>
                  <TableCell className="text-right">{formatBRL(b.realizadoDespesas)}</TableCell>
                  <TableCell className="text-right">{formatBRL(b.realizadoReservas)}</TableCell>
                  <TableCell
                    className={`text-right font-semibold ${b.sobraReal >= 0 ? "text-emerald-600" : "text-destructive"}`}
                  >
                    {formatBRL(b.sobraReal)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
