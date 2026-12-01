interface Props {
  titulo: string;
  valor: string;
  detalhe?: React.ReactNode;
  destaque?: boolean;
}

/** Número de destaque do dashboard (ex: "Vendido hoje — R$ 1.250,00"). */
export function CartaoIndicador({ titulo, valor, detalhe, destaque = false }: Props) {
  return (
    <section className={destaque ? "indicador indicador-destaque" : "indicador"}>
      <h3 className="indicador-titulo">{titulo}</h3>
      <p className="indicador-valor">{valor}</p>
      {detalhe && <p className="indicador-detalhe">{detalhe}</p>}
    </section>
  );
}
