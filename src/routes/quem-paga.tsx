import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PageContainer, PageHeader } from "@/components/page-header";
import { MesSelector } from "@/components/mes-selector";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
  TableFooter,
} from "@/components/ui/table";
import { useMes } from "@/hooks/use-mes";
import { useDespesas, useMesData, invalidateMes } from "@/hooks/use-budget";
import { supabase } from "@/lib/supabase";
import { formatBRL } from "@/lib/format";
import { QUEM_PAGOU_OPTIONS, USER_NAMES } from "@/lib/constants";
import type { QuemPagou } from "@/lib/types";

export const Route = createFileRoute("/quem-paga")({
  validateSearch: (s: Record<string, unknown>) => ({ mes: (s.mes as string) || undefined }),
  component: QuemPagaPage,
});

function QuemPagaPage() {
  const { mes, setMes } = useMes();
  const { data: despesas = [] } = useDespesas();
  const { pagamentosMes } = useMesData(mes);
  const qc = useQueryClient();

  const despesasAtivas = despesas.filter((d) => d.ativo && d.categoria === "despesa");
  const reservasAtivas = despesas.filter((d) => d.ativo && d.categoria === "reserva");

  const getPag = (despesaId: string) =>
    pagamentosMes.data?.find((p) => p.despesa_id === despesaId);

  const upsert = async (despesaId: string, field: "quem_pagou" | "observacao", value: string | null) => {
    const existing = getPag(despesaId);
    const payload = {
      mes,
      despesa_id: despesaId,
      quem_pagou: field === "quem_pagou" ? (value as QuemPagou | null) : (existing?.quem_pagou ?? null),
      observacao: field === "observacao" ? value : (existing?.observacao ?? null),
      updated_at: new Date().toISOString(),
    };

    const { error } = existing
      ? await supabase.from("pagamentos_mes").update(payload).eq("id", existing.id)
      : await supabase.from("pagamentos_mes").insert(payload);

    if (error) toast.error(error.message);
    else invalidateMes(qc, mes);
  };

  const totaisDesp = despesasAtivas.reduce(
    (a, d) => ({
      r: a.r + Number(d.valor_rodrigo),
      v: a.v + Number(d.valor_victoria),
      t: a.t + Number(d.valor_total),
    }),
    { r: 0, v: 0, t: 0 },
  );

  const totaisRes = reservasAtivas.reduce(
    (a, d) => ({
      r: a.r + Number(d.valor_rodrigo),
      v: a.v + Number(d.valor_victoria),
      t: a.t + Number(d.valor_total),
    }),
    { r: 0, v: 0, t: 0 },
  );

  return (
    <PageContainer>
      <PageHeader
        title="Quem Paga o Quê"
        description="Previsto automático das configurações. Registre quem efetivamente pagou cada conta."
      >
        <MesSelector mes={mes} onChange={setMes} />
      </PageHeader>

      <Card className="mb-6">
        <CardHeader><CardTitle className="text-lg">Despesas</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Despesa</TableHead>
                <TableHead className="text-right">Prev. Rodrigo</TableHead>
                <TableHead className="text-right">Prev. Victoria</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Quem pagou?</TableHead>
                <TableHead>Observação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {despesasAtivas.map((d) => {
                const pag = getPag(d.id);
                return (
                  <TableRow key={d.id}>
                    <TableCell className="font-medium">{d.nome}</TableCell>
                    <TableCell className="text-right">{formatBRL(Number(d.valor_rodrigo))}</TableCell>
                    <TableCell className="text-right">{formatBRL(Number(d.valor_victoria))}</TableCell>
                    <TableCell className="text-right">{formatBRL(Number(d.valor_total))}</TableCell>
                    <TableCell>
                      <Select
                        value={pag?.quem_pagou ?? ""}
                        onValueChange={(v) => upsert(d.id, "quem_pagou", v || null)}
                      >
                        <SelectTrigger className="w-32"><SelectValue placeholder="—" /></SelectTrigger>
                        <SelectContent>
                          {QUEM_PAGOU_OPTIONS.map((o) => (
                            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Input
                        defaultValue={pag?.observacao ?? ""}
                        placeholder="Observação..."
                        onBlur={(e) => {
                          if (e.target.value !== (pag?.observacao ?? "")) {
                            upsert(d.id, "observacao", e.target.value || null);
                          }
                        }}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell className="font-semibold">Total</TableCell>
                <TableCell className="text-right font-semibold">{formatBRL(totaisDesp.r)}</TableCell>
                <TableCell className="text-right font-semibold">{formatBRL(totaisDesp.v)}</TableCell>
                <TableCell className="text-right font-semibold">{formatBRL(totaisDesp.t)}</TableCell>
                <TableCell colSpan={2} />
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader><CardTitle className="text-lg">Reservas</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reserva</TableHead>
                <TableHead className="text-right">Meta Rodrigo</TableHead>
                <TableHead className="text-right">Meta Victoria</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Quem guardou?</TableHead>
                <TableHead>Observação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reservasAtivas.map((d) => {
                const pag = getPag(d.id);
                return (
                  <TableRow key={d.id}>
                    <TableCell className="font-medium">{d.nome}</TableCell>
                    <TableCell className="text-right">{formatBRL(Number(d.valor_rodrigo))}</TableCell>
                    <TableCell className="text-right">{formatBRL(Number(d.valor_victoria))}</TableCell>
                    <TableCell className="text-right">{formatBRL(Number(d.valor_total))}</TableCell>
                    <TableCell>
                      <Select
                        value={pag?.quem_pagou ?? ""}
                        onValueChange={(v) => upsert(d.id, "quem_pagou", v || null)}
                      >
                        <SelectTrigger className="w-32"><SelectValue placeholder="—" /></SelectTrigger>
                        <SelectContent>
                          {QUEM_PAGOU_OPTIONS.map((o) => (
                            <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Input
                        defaultValue={pag?.observacao ?? ""}
                        onBlur={(e) => {
                          if (e.target.value !== (pag?.observacao ?? "")) {
                            upsert(d.id, "observacao", e.target.value || null);
                          }
                        }}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell className="font-semibold">Total</TableCell>
                <TableCell className="text-right font-semibold">{formatBRL(totaisRes.r)}</TableCell>
                <TableCell className="text-right font-semibold">{formatBRL(totaisRes.v)}</TableCell>
                <TableCell className="text-right font-semibold">{formatBRL(totaisRes.t)}</TableCell>
                <TableCell colSpan={2} />
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Comprometido total por pessoa</CardTitle></CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            {(["rodrigo", "victoria"] as const).map((u) => {
              const desp = u === "rodrigo" ? totaisDesp.r : totaisDesp.v;
              const res = u === "rodrigo" ? totaisRes.r : totaisRes.v;
              return (
                <div key={u} className="rounded-lg border p-4">
                  <p className="font-semibold">{USER_NAMES[u]}</p>
                  <p className="text-sm text-muted-foreground">
                    Despesas: {formatBRL(desp)} · Reservas: {formatBRL(res)}
                  </p>
                  <p className="mt-1 text-lg font-bold">Total: {formatBRL(desp + res)}</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
