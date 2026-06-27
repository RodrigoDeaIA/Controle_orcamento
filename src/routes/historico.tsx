import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageContainer, PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useDespesas, useMesData, useMesesHistorico } from "@/hooks/use-budget";
import { formatMesLabel } from "@/hooks/use-mes";
import { formatBRL } from "@/lib/format";
import { calcularBalanco, calcularResumoDespesas, calcularResumoReservas } from "@/lib/calculations";
import { RENDA_PADRAO, USER_NAMES } from "@/lib/constants";
import { currentMonthKey } from "@/lib/format";

export const Route = createFileRoute("/historico")({
  component: HistoricoPage,
});

function HistoricoPage() {
  const { data: meses = [] } = useMesesHistorico();
  const [mesSel, setMesSel] = useState(meses[0] ?? currentMonthKey());
  const { data: despesas = [] } = useDespesas();
  const { lancamentos, reservasMensais, rendas } = useMesData(mesSel);

  const mesOptions = useMemo(() => {
    const set = new Set(meses);
    set.add(currentMonthKey());
    return Array.from(set).sort().reverse();
  }, [meses]);

  const resumoDespesas = calcularResumoDespesas(despesas, lancamentos.data ?? []);
  const resumoReservas = calcularResumoReservas(despesas, reservasMensais.data ?? []);
  const lancReserva = (lancamentos.data ?? []).filter((l) => l.tipo === "reserva");

  const rendasMes = rendas.data?.length
    ? rendas.data
    : [
        { mes: mesSel, usuario: "rodrigo" as const, valor: RENDA_PADRAO.rodrigo, id: "", descricao: null },
        { mes: mesSel, usuario: "victoria" as const, valor: RENDA_PADRAO.victoria, id: "", descricao: null },
      ];

  const balanco = calcularBalanco(rendasMes, resumoDespesas, resumoReservas, lancReserva);
  const totalRealizado = resumoDespesas.reduce((s, r) => s + r.realizadoTotal, 0);

  return (
    <PageContainer>
      <PageHeader
        title="Histórico"
        description="Consulte meses anteriores. Os dados permanecem no banco quando você muda de mês."
      />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Select value={mesSel} onValueChange={setMesSel}>
          <SelectTrigger className="w-52">
            <SelectValue placeholder="Selecione o mês" />
          </SelectTrigger>
          <SelectContent>
            {mesOptions.map((m) => (
              <SelectItem key={m} value={m}>
                {formatMesLabel(m)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" asChild>
          <Link to="/dashboard" search={{ mes: mesSel }}>
            Ver dashboard completo
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 mb-6">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Lançamentos</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{lancamentos.data?.length ?? 0}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Realizado (despesas)</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{formatBRL(totalRealizado)}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Reservas registradas</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{reservasMensais.data?.length ?? 0}</p></CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Balanço — {formatMesLabel(mesSel)}</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pessoa</TableHead>
                <TableHead className="text-right">Entrada</TableHead>
                <TableHead className="text-right">Realizado Desp.</TableHead>
                <TableHead className="text-right">Realizado Res.</TableHead>
                <TableHead className="text-right">Sobra Real</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {balanco.map((b) => (
                <TableRow key={b.usuario}>
                  <TableCell>{USER_NAMES[b.usuario]}</TableCell>
                  <TableCell className="text-right">{formatBRL(b.entrada)}</TableCell>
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
