import { Dinheiro } from "../models/Dinheiro";
import type { CodigoFormaDoTroco, ResumoDTO } from "../services/types";
import { IconeFormaDePagamento } from "./Icones";

const TROCOS: { codigo: CodigoFormaDoTroco; nome: string; ondeSaiu: string }[] = [
  { codigo: "DINHEIRO", nome: "Troco em dinheiro", ondeSaiu: "saiu da gaveta" },
  { codigo: "PIX", nome: "Troco em Pix", ondeSaiu: "saiu da conta" },
];

/**
 * O caminho do dinheiro: tudo o que os clientes entregaram, menos as saídas de
 * troco (em dinheiro e em Pix), dá o total vendido (a soma das vendas).
 */
export function ContaDoCaixa({ resumo }: { resumo: ResumoDTO }) {
  return (
    <ul className="lista-simples conta-do-caixa">
      <li className="item-venda">
        <span className="item-venda-icone" />
        <span className="item-venda-texto">Total recebido</span>
        <strong className="item-venda-valor">{new Dinheiro(resumo.totalRecebido).formatar()}</strong>
      </li>
      {TROCOS.map(({ codigo, nome, ondeSaiu }) => {
        const troco = resumo.troco.porForma.find((f) => f.codigo === codigo);
        const quantidade = troco?.quantidade ?? 0;
        return (
          <li key={codigo} className="item-venda">
            <span className="item-venda-icone">
              <IconeFormaDePagamento forma={codigo} tamanho={18} />
            </span>
            <span className="item-venda-texto">
              <span>− {nome}</span>
              <span className="texto-secundario texto-pequeno">
                {ondeSaiu} · {quantidade} {quantidade === 1 ? "troco" : "trocos"}
              </span>
            </span>
            <span className="item-venda-valor saida">{new Dinheiro(-(troco?.total ?? 0) || 0).formatar()}</span>
          </li>
        );
      })}
      <li className="item-venda conta-resultado">
        <span className="item-venda-icone" />
        <strong className="item-venda-texto">= Total vendido</strong>
        <strong className="item-venda-valor">{new Dinheiro(resumo.total).formatar()}</strong>
      </li>
    </ul>
  );
}
