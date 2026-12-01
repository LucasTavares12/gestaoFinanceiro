import { useState } from "react";
import { DataDaVenda } from "../models/DataDaVenda";
import { Dinheiro } from "../models/Dinheiro";
import { EscalaDoGrafico } from "../models/EscalaDoGrafico";
import type { DiaDoMesDTO } from "../services/types";

interface Props {
  dias: DiaDoMesDTO[];
  /** Clique numa barra (ex: abrir o relatório daquele dia). */
  onSelecionarDia?: (data: string) => void;
}

/**
 * Faturamento de cada dia do mês em colunas. Uma série só (o título diz o que é),
 * grade discreta, e um tooltip com data, total e quantidade ao passar o mouse ou focar.
 * A coluna inteira é a área de toque, bem maior que a barra.
 */
export function GraficoVendasPorDia({ dias, onSelecionarDia }: Props) {
  const [ativo, setAtivo] = useState<number | null>(null);
  const escala = new EscalaDoGrafico(Math.max(...dias.map((d) => d.resumo.total), 0));
  const marcasDoEixoX = new Set([1, 5, 10, 15, 20, 25, dias.length]);
  const diaAtivo = ativo === null ? null : dias[ativo];

  return (
    <div className="grafico" onMouseLeave={() => setAtivo(null)}>
      <div className="grafico-plot">
        {escala.marcas().map((marca) => (
          <div key={marca} className="grafico-grade" style={{ bottom: `${escala.percentual(marca)}%` }}>
            <span className="grafico-grade-rotulo">{new Dinheiro(marca).formatarCompacto()}</span>
          </div>
        ))}

        <div className="grafico-colunas">
          {dias.map((dia, indice) => {
            const data = new DataDaVenda(dia.data);
            const rotulo = `${data.formatarCurto()}: ${new Dinheiro(dia.resumo.total).formatar()} em ${dia.resumo.quantidade} venda(s)`;
            return (
              <button
                key={dia.data}
                type="button"
                className={ativo === indice ? "grafico-coluna ativa" : "grafico-coluna"}
                disabled={dia.futuro}
                aria-label={rotulo}
                onMouseEnter={() => setAtivo(indice)}
                onFocus={() => setAtivo(indice)}
                onBlur={() => setAtivo(null)}
                onClick={() => onSelecionarDia?.(dia.data)}
              >
                {dia.resumo.total > 0 && (
                  <span className="grafico-barra" style={{ height: `${escala.percentual(dia.resumo.total)}%` }} />
                )}
              </button>
            );
          })}
        </div>

        {diaAtivo && ativo !== null && (
          <div
            className="grafico-tooltip"
            style={{ left: `${((ativo + 0.5) / dias.length) * 100}%` }}
            role="presentation"
          >
            <strong>
              {new DataDaVenda(diaAtivo.data).diaDaSemana()} {new DataDaVenda(diaAtivo.data).formatarCurto()}
            </strong>
            <span>{new Dinheiro(diaAtivo.resumo.total).formatar()}</span>
            <span className="texto-secundario">
              {diaAtivo.resumo.quantidade === 1 ? "1 venda" : `${diaAtivo.resumo.quantidade} vendas`}
            </span>
          </div>
        )}
      </div>

      <div className="grafico-eixo-x" aria-hidden="true">
        {dias.map((dia, indice) => (
          <span key={dia.data}>{marcasDoEixoX.has(indice + 1) ? indice + 1 : ""}</span>
        ))}
      </div>
    </div>
  );
}
