import { ValorDigitado } from "../models/ValorDigitado";

interface Props {
  id: string;
  valor: ValorDigitado;
  onChange: (valor: ValorDigitado) => void;
  grande?: boolean;
  autoFocus?: boolean;
}

/** Cursor sempre no fim: os números entram pela direita, como numa maquininha. */
function cursorNoFim(campo: HTMLInputElement) {
  requestAnimationFrame(() => campo.setSelectionRange(campo.value.length, campo.value.length));
}

/** Campo de valor em reais: só números, que entram como centavos (ver ValorDigitado). */
export function CampoDeValor({ id, valor, onChange, grande = false, autoFocus = false }: Props) {
  return (
    <input
      id={id}
      className={grande ? "campo-valor campo-valor-grande" : "campo-valor"}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      autoFocus={autoFocus}
      value={valor.formatar()}
      onChange={(evento) => {
        onChange(valor.aposEdicao(evento.target.value));
        cursorNoFim(evento.target);
      }}
      onFocus={(evento) => cursorNoFim(evento.target)}
      onClick={(evento) => cursorNoFim(evento.currentTarget)}
    />
  );
}
