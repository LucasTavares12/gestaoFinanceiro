interface Props {
  titulo: string;
  valor: string;
  detalhe?: React.ReactNode;
  destaque?: boolean;
  /** Ícone pequeno no canto (ex: <IconeCifrao />). */
  icone?: React.ReactNode;
}

/** Número de destaque do dashboard (ex: "Vendido hoje — R$ 1.250,00"). */
export function CartaoIndicador({ titulo, valor, detalhe, destaque = false, icone }: Props) {
  return (
    <section className={destaque ? "indicador indicador-destaque" : "indicador"}>
      <div className="indicador-topo">
        <h3 className="indicador-titulo">{titulo}</h3>
        {icone && (
          <span className="indicador-icone" aria-hidden="true">
            {icone}
          </span>
        )}
      </div>
      <p className="indicador-valor">{valor}</p>
      {detalhe && <p className="indicador-detalhe">{detalhe}</p>}
    </section>
  );
}
