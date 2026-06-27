import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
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
import { Switch } from "@/components/ui/switch";
import { useDespesas } from "@/hooks/use-budget";
import { useMes } from "@/hooks/use-mes";
import { useMesData, useEnsureRendas, invalidateMes } from "@/hooks/use-budget";
import { supabase } from "@/lib/supabase";
import { formatBRL } from "@/lib/format";
import { TIPO_LABELS } from "@/lib/constants";
import { RENDA_PADRAO, USER_NAMES } from "@/lib/constants";
import type { CategoriaDespesa, Despesa, TipoDespesa, Usuario } from "@/lib/types";
import { Plus, Pencil, Trash2 } from "lucide-react";

export const Route = createFileRoute("/configuracoes")({
  validateSearch: (s: Record<string, unknown>) => ({ mes: (s.mes as string) || undefined }),
  component: ConfiguracoesPage,
});

const emptyForm = {
  nome: "",
  tipo: "compartilhada" as TipoDespesa,
  categoria: "despesa" as CategoriaDespesa,
  valor_total: "",
  meta_reserva: "",
  descricao_objetivo: "",
};

function ConfiguracoesPage() {
  const { mes, setMes } = useMes();
  const { data: despesas = [], isLoading } = useDespesas();
  const { rendas } = useMesData(mes);
  const ensureRendas = useEnsureRendas(mes);
  const qc = useQueryClient();
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<string | null>(null);

  useEffect(() => {
    ensureRendas.mutate();
  }, [mes]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditId(null);
  };

  const save = async () => {
    if (!form.nome.trim()) {
      toast.error("Informe o nome da despesa");
      return;
    }
    const payload = {
      nome: form.nome.trim(),
      tipo: form.tipo,
      categoria: form.categoria,
      valor_total: Number(form.valor_total) || 0,
      meta_reserva: form.categoria === "reserva" && form.meta_reserva ? Number(form.meta_reserva) : null,
      descricao_objetivo: form.descricao_objetivo || null,
      ordem: editId ? undefined : despesas.length + 1,
    };

    if (editId) {
      const { error } = await supabase.from("despesas").update(payload).eq("id", editId);
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Despesa atualizada");
    } else {
      const { error } = await supabase.from("despesas").insert(payload);
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Despesa criada");
    }
    qc.invalidateQueries({ queryKey: ["despesas"] });
    resetForm();
  };

  const edit = (id: string) => {
    const d = despesas.find((x) => x.id === id);
    if (!d) return;
    setEditId(id);
    setForm({
      nome: d.nome,
      tipo: d.tipo,
      categoria: d.categoria,
      valor_total: String(d.valor_total),
      meta_reserva: d.meta_reserva ? String(d.meta_reserva) : "",
      descricao_objetivo: d.descricao_objetivo ?? "",
    });
  };

  const remove = async (id: string) => {
    if (!confirm("Desativar esta despesa?")) return;
    const { error } = await supabase.from("despesas").update({ ativo: false }).eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Despesa desativada");
      qc.invalidateQueries({ queryKey: ["despesas"] });
    }
  };

  const toggleAtivo = async (id: string, ativo: boolean) => {
    await supabase.from("despesas").update({ ativo }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["despesas"] });
  };

  const saveRenda = async (usuario: Usuario, valor: number) => {
    const existing = rendas.data?.find((r) => r.usuario === usuario);
    const { error } = existing
      ? await supabase.from("rendas").update({ valor }).eq("id", existing.id)
      : await supabase.from("rendas").insert({ mes, usuario, valor });
    if (error) toast.error(error.message);
    else {
      toast.success("Renda atualizada");
      invalidateMes(qc, mes);
    }
  };

  const despesasList = despesas.filter((d) => d.categoria === "despesa");
  const reservasList = despesas.filter((d) => d.categoria === "reserva");

  return (
    <PageContainer>
      <PageHeader
        title="Configurações"
        description="Cadastro de despesas e reservas mensais. Valores por pessoa são calculados automaticamente."
      >
        <MesSelector mes={mes} onChange={setMes} />
      </PageHeader>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">Rendas do mês</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {(["rodrigo", "victoria"] as Usuario[]).map((u) => {
            const renda = rendas.data?.find((r) => r.usuario === u);
            const val = renda?.valor ?? RENDA_PADRAO[u];
            return (
              <div key={u} className="space-y-2">
                <Label>{USER_NAMES[u]}</Label>
                <Input
                  type="number"
                  step="0.01"
                  defaultValue={val}
                  key={`${mes}-${u}-${val}`}
                  onBlur={(e) => saveRenda(u, Number(e.target.value) || RENDA_PADRAO[u])}
                />
                <p className="text-xs text-muted-foreground">
                  Padrão: {formatBRL(RENDA_PADRAO[u])}
                </p>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-lg">{editId ? "Editar" : "Nova"} despesa / reserva</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label>Nome</Label>
            <Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Categoria</Label>
            <Select
              value={form.categoria}
              onValueChange={(v) => setForm({ ...form, categoria: v as CategoriaDespesa })}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="despesa">Despesa</SelectItem>
                <SelectItem value="reserva">Reserva</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Tipo (responsável)</Label>
            <Select value={form.tipo} onValueChange={(v) => setForm({ ...form, tipo: v as TipoDespesa })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.entries(TIPO_LABELS).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Valor total mensal (R$)</Label>
            <Input
              type="number"
              step="0.01"
              value={form.valor_total}
              onChange={(e) => setForm({ ...form, valor_total: e.target.value })}
            />
          </div>
          {form.categoria === "reserva" && (
            <>
              <div className="space-y-2">
                <Label>Meta total (R$)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={form.meta_reserva}
                  onChange={(e) => setForm({ ...form, meta_reserva: e.target.value })}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Descrição do objetivo</Label>
                <Textarea
                  value={form.descricao_objetivo}
                  onChange={(e) => setForm({ ...form, descricao_objetivo: e.target.value })}
                />
              </div>
            </>
          )}
          <div className="flex gap-2 sm:col-span-2">
            <Button onClick={save}>
              <Plus className="mr-1 h-4 w-4" />
              {editId ? "Salvar" : "Adicionar"}
            </Button>
            {editId && (
              <Button variant="outline" onClick={resetForm}>
                Cancelar
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <DespesaTable title="Despesas mensais" items={despesasList} isLoading={isLoading} onEdit={edit} onRemove={remove} onToggle={toggleAtivo} />
      <div className="mt-6">
        <DespesaTable title="Reservas mensais" items={reservasList} isLoading={isLoading} onEdit={edit} onRemove={remove} onToggle={toggleAtivo} isReserva />
      </div>
    </PageContainer>
  );
}

function DespesaTable({
  title,
  items,
  isLoading,
  onEdit,
  onRemove,
  onToggle,
  isReserva,
}: {
  title: string;
  items: Despesa[];
  isLoading: boolean;
  onEdit: (id: string) => void;
  onRemove: (id: string) => void;
  onToggle: (id: string, ativo: boolean) => void;
  isReserva?: boolean;
}) {
  return (
    <Card>
      <CardHeader><CardTitle className="text-lg">{title}</CardTitle></CardHeader>
      <CardContent className="overflow-x-auto p-0">
        {isLoading ? (
          <p className="p-4 text-muted-foreground">Carregando...</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Rodrigo</TableHead>
                <TableHead className="text-right">Victoria</TableHead>
                {isReserva && <TableHead className="text-right">Meta</TableHead>}
                <TableHead>Ativo</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((d) => (
                <TableRow key={d.id} className={!d.ativo ? "opacity-50" : ""}>
                  <TableCell className="font-medium">{d.nome}</TableCell>
                  <TableCell>{TIPO_LABELS[d.tipo]}</TableCell>
                  <TableCell className="text-right">{formatBRL(Number(d.valor_total))}</TableCell>
                  <TableCell className="text-right">{formatBRL(Number(d.valor_rodrigo))}</TableCell>
                  <TableCell className="text-right">{formatBRL(Number(d.valor_victoria))}</TableCell>
                  {isReserva && (
                    <TableCell className="text-right">
                      {d.meta_reserva ? formatBRL(Number(d.meta_reserva)) : "—"}
                    </TableCell>
                  )}
                  <TableCell>
                    <Switch checked={d.ativo} onCheckedChange={(v) => onToggle(d.id, v)} />
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => onEdit(d.id)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => onRemove(d.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
