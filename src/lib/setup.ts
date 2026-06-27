import { supabase } from "./supabase";
import type { Usuario } from "./types";

export interface SetupStatus {
  rodrigo: boolean;
  victoria: boolean;
  completo: boolean;
}

export async function fetchSetupStatus(): Promise<SetupStatus> {
  const { data, error } = await supabase.rpc("get_setup_status");
  if (error) throw error;
  const raw = data as SetupStatus;
  return {
    rodrigo: Boolean(raw?.rodrigo),
    victoria: Boolean(raw?.victoria),
    completo: Boolean(raw?.completo),
  };
}

export function isSlotAvailable(status: SetupStatus, usuario: Usuario): boolean {
  return usuario === "rodrigo" ? !status.rodrigo : !status.victoria;
}
