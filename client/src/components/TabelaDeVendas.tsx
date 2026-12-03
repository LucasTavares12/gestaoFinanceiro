import { DataDaVenda } from "../models/DataDaVenda";
import { Dinheiro } from "../models/Dinheiro";
import { PagamentoNoCredito } from "../models/PagamentoNoCredito";
import type { VendaDTO } from "../services/types";
import { IconeFormaDePagamento } from "./Icones";

interface Props {
  vendas: VendaDTO[];
  /** Só o master corrige e apaga vendas. */
  podeAlterar: boolean;
  onEditar?: (venda: VendaDTO) => void;
  onApagar?: (venda: VendaDTO) => void;
}

/** As vendas de um dia, como as linhas do caderno. No celular, cada linha vira um cartão. */
export function TabelaDeVendas({ vendas, podeAlterar, onEditar, onApagar }: Props) {
  if (vendas.length === 0) {
    return <p className="vazio">Nenhuma venda lançada neste dia.</p>;
  }

  return (
    <table className="tabela tabela-vendas">
      <thead>
        <tr>
          <th>#</th>
          <th>Hora</th>
          <th>Forma de pagamento</th>
          <th>Observação</th>
          <th className="numero">Valor</th>
          {podeAlterar && <th className="acoes">Ações</th>}
        </tr>
      </thead>
      <tbody>
        {vendas.map((venda, indice) => (
          <tr key={venda.id}>
            <td data-rotulo="#" className="texto-secundario">{indice + 1}</td>
            <td data-rotulo="Hora">{DataDaVenda.hora(venda.criadoEm)}</td>
            <td data-rotulo="Forma">
              <span className="com-icone">
                <IconeFormaDePagamento forma={venda.formaPagamento} tamanho={18} />
                {venda.formaPagamentoNome}
              </span>
              {venda.credito && (
                <span className="troco-da-venda">
                  {PagamentoNoCredito.descrever(venda.credito)}
                  <br />
                  cobrado {new Dinheiro(venda.credito.valorCobrado).formatar()}
                </span>
              )}
            </td>
            <td data-rotulo="Observação" className={venda.observacao ? "texto-secundario" : "texto-secundario sem-observacao"}>{venda.observacao ?? "—"}</td>
            <td data-rotulo="Valor" className="numero">
              <strong>{new Dinheiro(venda.valor).formatar()}</strong>
              {venda.troco && (
                <span className="troco-da-venda">
                  recebido {new Dinheiro(venda.valorRecebido).formatar()}
                  <br />− troco {new Dinheiro(venda.troco.valor).formatar()} · {venda.troco.formaNome}
                </span>
              )}
            </td>
            {podeAlterar && (
              <td className="acoes">
                <button type="button" className="botao-texto" onClick={() => onEditar?.(venda)}>
                  Corrigir
                </button>
                <button type="button" className="botao-texto perigo" onClick={() => onApagar?.(venda)}>
                  Apagar
                </button>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
