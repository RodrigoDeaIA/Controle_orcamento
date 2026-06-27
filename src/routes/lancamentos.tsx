import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { PageContainer, PageHeader } from "@/components/page-header";
import { MesSelector } from "@/components/mes-selector";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { useMes } from "@/hooks/use-mes";
import { useDespesas, useMesData, invalidateMes } from "@/hooks/use-budget";
import { supabase } from "@/lib/supabase";
import { formatBRL, formatDate } from "@/lib/format";
import { QUEM_PAGOU_OPTIONS } from "@/lib/constants";
import type { QuemPagou, TipoLancamento } from "@/lib/types";
import { Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/lancamentos")({
  validateSearch: (s: Record<string, unknown>) => ({ mes: (s.mes as string) || undefined }),
  component: LancamentosPage,
});

function LancamentosPage() {
  const { mes, setMes } = useMes();
  const { data: despesas = [] } = useDespesas();
  const { lancamentos } = useMesData(mes);
  const qc = useQueryClient();

  const [form, setForm] = useState({
    data: new Date().toISOString().slice(0, 10),
    descricao: "",
    despesa_id: "",
    tipo: "despesa" as TipoLancamento,
    quem_pagou: "rodrigo" as QuemPagou,
    valor_total: "",
    observacao: "",
  });

  const despesaSel = despesas.find((d) => d.id === form.despesa_id);

  const calcValores = (total: number, quem: QuemPagou, despesaId: string) => {
    const d = despesas.find((x) => x.id === despesaId);
    if (!d) {
      if (quem === "ambos") return { rodrigo: total / 2, victoria: total / 2 };
      if (quem === "rodrigo") return { rodrigo: total, victoria: 0 };
      return { rodrigo: 0, victoria: total };
    }
    const ratio = Number(d.valor_total) || 1;
    return {
      rodrigo: (Number(d.valor_rodrigo) / ratio) * total,
      victoria: (Number(d.valor_victoria) / ratio) * total,
    };
  };

  const submit = async () => {
    const total = Number(form.valor_total);
    if (!form.descricao.trim() || !total) {
      toast.error("Preencha descrição e valor");
      return;
    }
    const { rodrigo, victoria } = calcValores(total, form.quem_pagou, form.despesa_id);

    const { error } = await supabase.from("lancamentos").insert({
      mes,
      data: form.data,
      descricao: form.descricao.trim(),
      despesa_id: form.despesa_id || null,
      tipo: form.tipo,
      quem_pagou: form.quem_pagou,
      valor_rodrigo: rodrigo,
      valor_victoria: victoria,
      observacao: form.observacao || null,
    });

    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Lançamento registrado");
    invalidateMes(qc, mes);
    setForm((f) => ({ ...f, descricao: "", valor_total: "", observacao: "" }));
  };

  const remove = async (id: string) => {
    if (!confirm("Excluir lançamento?")) return;
    const { error } = await supabase.from("lancamentos").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Excluído");
      invalidateMes(qc, mes);
    }
  };

  const filteredDespesas = despesas.filter(
    (d) => d.ativo && d.categoria === (form.tipo === "reserva" ? "reserva" : "despesa"),
  );

  return (
    <PageContainer>
      <PageHeader title="Lançamentos" description="Registre gastos e reservas reais do mês.">
        <MesSelector mes={mes} onChange={setMes} />
      </PageHeader>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Novo lançamento</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <Label>Data</Label>
            <Input type="date" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Tipo</Label>
            <Select value={form.tipo} onValueChange={(v) => setForm({ ...form, tipo: v as TipoLancamento, despesa_id: "" })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="despesa">Despesa</SelectItem>
                <SelectItem value="reserva">Reserva</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Categoria / Despesa</Label>
            <Select value={form.despesa_id} onValueChange={(v) => setForm({ ...form, despesa_id: v })}>
              <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
              <SelectContent>
                {filteredDespesas.map((d) => (
                  <SelectItem key={d.id} value={d.id}>{d.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label>Descrição</Label>
            <Input value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Quem pagou</Label>
            <Select value={form.quem_pagou} onValueChange={(v) => setForm({ ...form, quem_pagou: v as QuemPagou })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {QUEM_PAGOU_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Valor total (R$)</Label>
            <Input
              type="number"
              step="0.01"
              value={form.valor_total}
              onChange={(e) => setForm({ ...form, valor_total: e.target.value })}
            />
          </div>
          {despesaSel && form.valor_total && (
            <p className="text-sm text-muted-foreground sm:col-span-2">
              Split previsto: Rodrigo {formatBRL(calcValores(Number(form.valor_total), form.quem_pagou, form.despesa_id).rodrigo)} · Victoria{" "}
              {formatBRL(calcValores(Number(form.valor_total), form.quem_pagou, form.despesa_id).victoria)}
            </p>
          )}
          <div className="space-y-2 sm:col-span-2">
            <Label>Observação</Label>
            <Textarea value={form.observacao} onChange={(e) => setForm({ ...form, observacao: e.target.value })} />
          </div>
          <Button onClick={submit} className="sm:col-span-2 lg:col-span-1">
            <Plus className="mr-1 h-4 w-4" /> Registrar
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Lançamentos de {mes}</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead>Quem pagou</TableHead>
                <TableHead className="text-right">Rodrigo</TableHead>
                <TableHead className="text-right">Victoria</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {(lancamentos.data ?? []).map((l) => (
                <TableRow key={l.id}>
                  <TableCell>{formatDate(l.data)}</TableCell>
                  <TableCell>{l.descricao}</TableCell>
                  <TableCell>{l.despesas?.nome ?? "—"}</TableCell>
                  <TableCell className="capitalize">{l.quem_pagou ?? "—"}</TableCell>
                  <TableCell className="text-right">{formatBRL(Number(l.valor_rodrigo))}</TableCell>
                  <TableCell className="text-right">{formatBRL(Number(l.valor_victoria))}</TableCell>
                  <TableCell className="capitalize">{l.tipo}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" onClick={() => remove(l.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {!lancamentos.data?.length && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground">
                    Nenhum lançamento neste mês
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
