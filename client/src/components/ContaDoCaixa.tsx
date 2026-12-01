import { Dinheiro } from "../models/Dinheiro";
import type { ResumoDTO } from "../services/types";
import { IconeFormaDePagamento } from "./Icones";

/**
 * O caminho do dinheiro: tudo o que os clientes entregaram, menos as saídas de
 * troco (em dinheiro e em Pix), dá o total vendido (a soma das vendas).
 */
export function ContaDoCaixa({ resumo }: { resumo: ResumoDTO }) {
  const trocoEm = (codigo: "DINHEIRO" | "PIX") => resumo.troco.porForma.find((f) => f.codigo === codigo);
  const emDinheiro = trocoEm("DINHEIRO");
  const emPix = trocoEm("PIX");

  return (
    <ul className="lista-simples conta-do-caixa">
      <li>
        <span>Total recebido</span>
        <strong>{new Dinheiro(resumo.totalRecebido).formatar()}</strong>
      </li>
      <li>
        <span className="com-icone">
          <IconeFormaDePagamento forma="DINHEIRO" tamanho={18} />
          <span>
            − Troco em dinheiro{" "}
            <span className="texto-secundario texto-pequeno">· saiu da gaveta · {quantos(emDinheiro?.quantidade)}</span>
          </span>
        </span>
        <span className="saida">{new Dinheiro(-(emDinheiro?.total ?? 0)).formatar()}</span>
      </li>
      <li>
        <span className="com-icone">
          <IconeFormaDePagamento forma="PIX" tamanho={18} />
          <span>
            − Troco em Pix{" "}
            <span className="texto-secundario texto-pequeno">· saiu da conta · {quantos(emPix?.quantidade)}</span>
          </span>
        </span>
        <span className="saida">{new Dinheiro(-(emPix?.total ?? 0)).formatar()}</span>
      </li>
      <li className="conta-resultado">
        <strong>= Total vendido</strong>
        <strong>{new Dinheiro(resumo.total).formatar()}</strong>
      </li>
    </ul>
  );
}

function quantos(quantidade = 0): string {
  return `${quantidade} ${quantidade === 1 ? "troco" : "trocos"}`;
}
