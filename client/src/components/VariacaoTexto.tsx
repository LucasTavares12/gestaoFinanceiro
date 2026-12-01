import { Variacao } from "../models/Variacao";
import { IconeVariacao } from "./Icones";

interface Props {
  percentual: number | null;
  comparadoA: string;
}

/** "↑ +12,5% vs outubro": seta + sinal + texto, para não depender só da cor. */
export function VariacaoTexto({ percentual, comparadoA }: Props) {
  const variacao = new Variacao(percentual);
  if (!variacao.existe()) {
    return <span className="variacao">Sem vendas em {comparadoA} para comparar</span>;
  }
  return (
    <span className={`variacao variacao-${variacao.sentido()}`}>
      <IconeVariacao sentido={variacao.sentido()} />
      {variacao.formatar()} vs {comparadoA}
    </span>
  );
}
