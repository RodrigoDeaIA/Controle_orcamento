import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { formatMesLabel } from "@/hooks/use-mes";

interface MesSelectorProps {
  mes: string;
  onChange: (mes: string) => void;
}

export function MesSelector({ mes, onChange }: MesSelectorProps) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="space-y-1">
        <Label htmlFor="mes-ref">Mês de referência</Label>
        <Input
          id="mes-ref"
          type="month"
          value={mes}
          onChange={(e) => onChange(e.target.value)}
          className="w-44"
        />
      </div>
      <p className="pb-2 text-sm text-muted-foreground">{formatMesLabel(mes)}</p>
    </div>
  );
}
