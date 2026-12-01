import { Dinheiro } from "../models/Dinheiro";
import type { ResumoDTO } from "../services/types";
import { IconeFormaDePagamento } from "./Icones";

interface Props {
  resumo: ResumoDTO;
}

/**
 * Quanto entrou em cada forma de pagamento: uma linha por forma, com o nome, uma
 * barra (comprimento relativo à maior forma) e os números escritos ao lado.
 * Serve para conferir a gaveta de dinheiro e o extrato da maquininha e do Pix.
 */
export function TotaisPorFormaDePagamento({ resumo }: Props) {
  const maior = Math.max(...resumo.porFormaDePagamento.map((f) => f.total), 0);

  return (
    <ul className="totais-forma">
      {resumo.porFormaDePagamento.map((forma) => (
        <li key={forma.codigo} className="total-forma">
          <span className="total-forma-nome">
            <IconeFormaDePagamento forma={forma.codigo} tamanho={18} />
            {forma.nome}
          </span>
          <span className="total-forma-trilho" aria-hidden="true">
            {forma.total > 0 && (
              <span className="total-forma-barra" style={{ width: `${(forma.total / maior) * 100}%` }} />
            )}
          </span>
          <span className="total-forma-valor">
            <strong>{new Dinheiro(forma.total).formatar()}</strong>
            <span className="texto-secundario">
              {forma.percentual.toLocaleString("pt-BR")}% · {forma.quantidade}{" "}
              {forma.quantidade === 1 ? "venda" : "vendas"}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
