import { FormaDePagamento } from "../models/FormaDePagamento";
import type { CodigoFormaDePagamento } from "../services/types";
import { IconeFormaDePagamento } from "./Icones";

interface Props {
  selecionada: CodigoFormaDePagamento | null;
  onSelecionar: (forma: CodigoFormaDePagamento) => void;
}

/** Quatro botões grandes (bom para tocar no celular): dinheiro, Pix, débito e crédito. */
export function SeletorFormaDePagamento({ selecionada, onSelecionar }: Props) {
  return (
    <div className="seletor-forma" role="radiogroup" aria-label="Forma de pagamento">
      {FormaDePagamento.codigos().map((codigo) => (
        <button
          key={codigo}
          type="button"
          role="radio"
          aria-checked={selecionada === codigo}
          className={selecionada === codigo ? "opcao-forma selecionada" : "opcao-forma"}
          onClick={() => onSelecionar(codigo)}
        >
          <IconeFormaDePagamento forma={codigo} />
          <span>{FormaDePagamento.nome(codigo)}</span>
        </button>
      ))}
    </div>
  );
}
