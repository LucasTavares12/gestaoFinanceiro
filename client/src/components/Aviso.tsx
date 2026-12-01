import { IconeAlerta, IconeConfirmado } from "./Icones";

interface Props {
  tipo: "sucesso" | "erro";
  children: React.ReactNode;
}

/** Mensagem de retorno (sucesso ou erro), sempre com ícone + texto, nunca só cor. */
export function Aviso({ tipo, children }: Props) {
  return (
    <div className={`aviso aviso-${tipo}`} role={tipo === "erro" ? "alert" : "status"}>
      {tipo === "erro" ? <IconeAlerta /> : <IconeConfirmado />}
      <span>{children}</span>
    </div>
  );
}
