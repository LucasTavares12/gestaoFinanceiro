import { DataDaVenda } from "../models/DataDaVenda";
import { Dinheiro } from "../models/Dinheiro";
import { PagamentoNoCredito } from "../models/PagamentoNoCredito";
import type { VendaDTO } from "../services/types";
import { IconeFormaDePagamento } from "./Icones";

/**
 * Uma venda numa lista simples (dashboard e "Registradas agora" do balcão):
 * ícone, hora e forma na primeira linha; troco, parcelamento e observação embaixo, menores;
 * o valor à direita. Funciona bem na largura do celular.
 */
export function ItemDeVenda({ venda, extra }: { venda: VendaDTO; extra?: React.ReactNode }) {
  const detalhes = [
    venda.troco &&
      `Recebido ${new Dinheiro(venda.valorRecebido).formatar()} · troco ${new Dinheiro(venda.troco.valor).formatar()} (${venda.troco.formaNome})`,
    venda.credito &&
      `${PagamentoNoCredito.descrever(venda.credito)} · cobrado ${new Dinheiro(venda.credito.valorCobrado).formatar()}`,
    venda.observacao,
  ].filter(Boolean);

  return (
    <li className="item-venda">
      <span className="item-venda-icone">
        <IconeFormaDePagamento forma={venda.formaPagamento} tamanho={18} />
      </span>
      <span className="item-venda-texto">
        <span>
          {DataDaVenda.hora(venda.criadoEm)} · {venda.formaPagamentoNome}
        </span>
        {detalhes.map((detalhe) => (
          <span key={detalhe as string} className="texto-secundario texto-pequeno">
            {detalhe}
          </span>
        ))}
        {extra}
      </span>
      <strong className="item-venda-valor">{new Dinheiro(venda.valor).formatar()}</strong>
    </li>
  );
}
