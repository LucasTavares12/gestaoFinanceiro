import { useTema } from "../hooks/useTema";

/** Logo da loja (ou o ícone "R$", se não houver) + nome do sistema. */
export function Marca({ centralizada = false }: { centralizada?: boolean }) {
  const { logo } = useTema();

  return (
    <div className={centralizada ? "marca marca-centro" : "marca"}>
      {logo ? (
        <img className="marca-logo" src={logo} alt="Logo da loja" />
      ) : (
        <span className="marca-icone" aria-hidden="true">
          R$
        </span>
      )}
      <span>Gestão Financeira</span>
    </div>
  );
}
