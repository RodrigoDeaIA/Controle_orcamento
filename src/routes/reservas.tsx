import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PageContainer, PageHeader } from "@/components/page-header";
import { MesSelector } from "@/components/mes-selector";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useMes } from "@/hooks/use-mes";
import { useDespesas, useMesData, useTodasReservas, invalidateMes } from "@/hooks/use-budget";
import { supabase } from "@/lib/supabase";
import { formatBRL } from "@/lib/format";
import { progressoReservaAcumulado } from "@/lib/calculations";
import { TIPO_EMOJI } from "@/lib/constants";

export const Route = createFileRoute("/reservas")({
  validateSearch: (s: Record<string, unknown>) => ({ mes: (s.mes as string) || undefined }),
  component: ReservasPage,
});

function ReservasPage() {
  const { mes, setMes } = useMes();
  const { data: despesas = [] } = useDespesas();
  const { reservasMensais } = useMesData(mes);
  const { data: todasReservas = [] } = useTodasReservas();
  const qc = useQueryClient();

  const reservas = despesas.filter((d) => d.ativo && d.categoria === "reserva");

  const getRm = (despesaId: string) =>
    reservasMensais.data?.find((r) => r.despesa_id === despesaId);

  const upsertReserva = async (
    despesaId: string,
    field: "guardou_rodrigo" | "guardou_victoria",
    checked: boolean,
    valorRodrigo: number,
    valorVictoria: number,
  ) => {
    const existing = getRm(despesaId);
    const payload = {
      mes,
      despesa_id: despesaId,
      guardou_rodrigo: field === "guardou_rodrigo" ? checked : (existing?.guardou_rodrigo ?? false),
      guardou_victoria: field === "guardou_victoria" ? checked : (existing?.guardou_victoria ?? false),
      valor_guardado_rodrigo:
        field === "guardou_rodrigo"
          ? checked
            ? valorRodrigo
            : 0
          : (existing?.valor_guardado_rodrigo ?? 0),
      valor_guardado_victoria:
        field === "guardou_victoria"
          ? checked
            ? valorVictoria
            : 0
          : (existing?.valor_guardado_victoria ?? 0),
    };

    const { error } = existing
      ? await supabase.from("reservas_mensais").update(payload).eq("id", existing.id)
      : await supabase.from("reservas_mensais").insert(payload);

    if (error) toast.error(error.message);
    else {
      invalidateMes(qc, mes);
      qc.invalidateQueries({ queryKey: ["reservas_mensais", "all"] });
    }
  };

  return (
    <PageContainer>
      <PageHeader
        title="Reservas"
        description="Marque se guardou o valor previsto neste mês e acompanhe o progresso em direção à meta."
      >
        <MesSelector mes={mes} onChange={setMes} />
      </PageHeader>

      <div className="grid gap-4">
        {reservas.map((d) => {
          const rm = getRm(d.id);
          const prog = progressoReservaAcumulado(d.id, todasReservas);
          const meta = Number(d.meta_reserva) || 0;
          const pct = meta > 0 ? Math.min(100, (prog.total / meta) * 100) : 0;
          const prevR = Number(d.valor_rodrigo);
          const prevV = Number(d.valor_victoria);

          return (
            <Card key={d.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-lg">
                  <span>{d.nome}</span>
                  <span className="text-sm font-normal">{TIPO_EMOJI[d.tipo]}</span>
                </CardTitle>
                {d.descricao_objetivo && (
                  <p className="text-sm text-muted-foreground">{d.descricao_objetivo}</p>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  {prevR > 0 && (
                    <div className="flex items-center gap-3 rounded-lg border p-3">
                      <Checkbox
                        id={`r-${d.id}`}
                        checked={rm?.guardou_rodrigo ?? false}
                        onCheckedChange={(c) =>
                          upsertReserva(d.id, "guardou_rodrigo", Boolean(c), prevR, prevV)
                        }
                      />
                      <Label htmlFor={`r-${d.id}`} className="flex-1 cursor-pointer">
                        Rodrigo guardou {formatBRL(prevR)}
                      </Label>
                    </div>
                  )}
                  {prevV > 0 && (
                    <div className="flex items-center gap-3 rounded-lg border p-3">
                      <Checkbox
                        id={`v-${d.id}`}
                        checked={rm?.guardou_victoria ?? false}
                        onCheckedChange={(c) =>
                          upsertReserva(d.id, "guardou_victoria", Boolean(c), prevR, prevV)
                        }
                      />
                      <Label htmlFor={`v-${d.id}`} className="flex-1 cursor-pointer">
                        Victoria guardou {formatBRL(prevV)}
                      </Label>
                    </div>
                  )}
                </div>

                {meta > 0 && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progresso acumulado</span>
                      <span>
                        {formatBRL(prog.total)} de {formatBRL(meta)} ({pct.toFixed(0)}%)
                      </span>
                    </div>
                    <Progress value={pct} />
                    <p className="text-xs text-muted-foreground">
                      Rodrigo: {formatBRL(prog.rodrigo)} · Victoria: {formatBRL(prog.victoria)}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="mt-6">
        <CardHeader><CardTitle className="text-lg">Resumo do mês</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reserva</TableHead>
                <TableHead className="text-right">Previsto</TableHead>
                <TableHead>Rodrigo</TableHead>
                <TableHead>Victoria</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reservas.map((d) => {
                const rm = getRm(d.id);
                const okR = !Number(d.valor_rodrigo) || rm?.guardou_rodrigo;
                const okV = !Number(d.valor_victoria) || rm?.guardou_victoria;
                return (
                  <TableRow key={d.id}>
                    <TableCell>{d.nome}</TableCell>
                    <TableCell className="text-right">{formatBRL(Number(d.valor_total))}</TableCell>
                    <TableCell>{okR ? "✅" : "⏳"}</TableCell>
                    <TableCell>{okV ? "✅" : "⏳"}</TableCell>
                    <TableCell>{okR && okV ? "✅ Completo" : "⏳ Pendente"}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
