import { useEffect } from "react";

interface Props {
  titulo: string;
  onFechar: () => void;
  children: React.ReactNode;
}

/** Janela sobre a tela. Fecha com Esc, com o botão × ou clicando fora. */
export function Modal({ titulo, onFechar, children }: Props) {
  useEffect(() => {
    const aoTeclar = (evento: KeyboardEvent) => evento.key === "Escape" && onFechar();
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [onFechar]);

  return (
    <div className="modal-fundo" onMouseDown={(evento) => evento.target === evento.currentTarget && onFechar()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={titulo}>
        <header className="modal-cabecalho">
          <h2>{titulo}</h2>
          <button type="button" className="botao-icone" onClick={onFechar} aria-label="Fechar">
            ×
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
