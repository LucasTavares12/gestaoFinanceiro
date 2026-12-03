import { useState } from "react";
import { Aviso } from "./Aviso";
import { IconeBaixar } from "./Icones";
import type { FormatoDeExportacao } from "../services/ExportadorDeRelatorio";

interface Props {
  /** Gera e baixa o arquivo no formato pedido. */
  onExportar: (formato: FormatoDeExportacao) => Promise<void>;
  desabilitado?: boolean;
}

/** "Exportar: Excel | PDF" — gera o arquivo no aparelho e baixa. */
export function BotoesExportar({ onExportar, desabilitado = false }: Props) {
  const [gerando, setGerando] = useState<FormatoDeExportacao | null>(null);
  const [erro, setErro] = useState("");

  async function exportar(formato: FormatoDeExportacao) {
    setGerando(formato);
    setErro("");
    try {
      await onExportar(formato);
    } catch (e) {
      console.error(e);
      setErro("Não foi possível gerar o arquivo. Tente de novo.");
    } finally {
      setGerando(null);
    }
  }

  return (
    <div className="botoes-exportar nao-imprimir">
      <span className="texto-secundario texto-pequeno">Exportar</span>
      {(["excel", "pdf"] as const).map((formato) => (
        <button
          key={formato}
          type="button"
          className="botao-secundario botao-compacto"
          onClick={() => exportar(formato)}
          disabled={desabilitado || gerando !== null}
        >
          <IconeBaixar tamanho={16} />
          {gerando === formato ? "Gerando..." : formato === "excel" ? "Excel" : "PDF"}
        </button>
      ))}
      {erro && <Aviso tipo="erro">{erro}</Aviso>}
    </div>
  );
}
