import { useSyncExternalStore } from "react";
import { TemaDoSistema } from "../services/TemaDoSistema";

/** Logo e cores em uso agora (inclusive a pré-visualização da aba Personalização). */
export function useTema() {
  return useSyncExternalStore(TemaDoSistema.assinar, TemaDoSistema.getAtual);
}
