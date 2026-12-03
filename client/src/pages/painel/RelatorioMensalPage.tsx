import { useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Aviso } from "../../components/Aviso";
import { BotoesExportar } from "../../components/BotoesExportar";
import { RelatorioParaExportar } from "../../models/RelatorioParaExportar";
import { ExportadorDeRelatorio } from "../../services/ExportadorDeRelatorio";
import { CartaoIndicador } from "../../components/CartaoIndicador";
import { GraficoVendasPorDia } from "../../components/GraficoVendasPorDia";
import { IconeCifrao, IconeEstrela, IconeRecibo, IconeSeta, IconeTendencia } from "../../components/Icones";
import { ContaDoCaixa } from "../../components/ContaDoCaixa";
import { TotaisPorFormaDePagamento } from "../../components/TotaisPorFormaDePagamento";
import { VariacaoTexto } from "../../components/VariacaoTexto";
import { useRequisicao } from "../../hooks/useRequisicao";
import { DataDaVenda } from "../../models/DataDaVenda";
import { Dinheiro } from "../../models/Dinheiro";
import { FormaDePagamento } from "../../models/FormaDePagamento";
import { MesReferencia } from "../../models/MesReferencia";
import { RelatorioService } from "../../services/RelatorioService";
import type { ResumoDTO } from "../../services/types";

const relatorios = new RelatorioService();

function totalDaForma(resumo: ResumoDTO, codigo: string): number {
  return resumo.porFormaDePagamento.find((f) => f.codigo === codigo)?.total ?? 0;
}

/** O mês inteiro: soma de cada dia, soma do mês e comparação com o mês anterior. */
export function RelatorioMensalPage() {
  const navegar = useNavigate();
  const [parametros, setParametros] = useSearchParams();
  const textoMes = parametros.get("mes");
  const valorMes: string = MesReferencia.ehValido(textoMes) ? textoMes : MesReferencia.atual().toString();

  const buscar = useCallback(() => relatorios.mensal(valorMes), [valorMes]);
  const mes = new MesReferencia(valorMes);
  const { dados, erro, carregando } = useRequisicao(buscar);

  const irPara = (novo: MesReferencia) => setParametros({ mes: novo.toString() });
  const abrirDia = (data: string) => navegar(`/painel/diario?data=${data}`);
  const diasPassados = dados?.dias.filter((dia) => !dia.futuro) ?? [];

  return (
    <div className="pilha">
      <div className="cabecalho-pagina">
        <div>
          <h1>Relatório mensal</h1>
          <p className="texto-secundario primeira-maiuscula">{mes.formatar()}</p>
        </div>
        <div className="navegador-periodo nao-imprimir">
          <button type="button" className="botao-icone" onClick={() => irPara(mes.somarMeses(-1))} aria-label="Mês anterior">
            <IconeSeta direcao="esquerda" />
          </button>
          <input
            type="month"
            aria-label="Escolher mês"
            value={valorMes}
            max={MesReferencia.atual().toString()}
            onChange={(e) => MesReferencia.ehValido(e.target.value) && irPara(new MesReferencia(e.target.value))}
          />
          <button
            type="button"
            className="botao-icone"
            onClick={() => irPara(mes.somarMeses(1))}
            disabled={mes.ehAtual() || mes.ehFuturo()}
            aria-label="Próximo mês"
          >
            <IconeSeta direcao="direita" />
          </button>
          <button type="button" className="botao-secundario so-desktop" onClick={() => window.print()}>
            Imprimir
          </button>
        </div>
      </div>

      {erro && <Aviso tipo="erro">{erro}</Aviso>}

      {!dados ? (
        !erro && <p className="texto-secundario">Carregando...</p>
      ) : (
        <div className={carregando ? "pilha carregando" : "pilha"}>
          <BotoesExportar
            desabilitado={carregando}
            onExportar={(formato) => ExportadorDeRelatorio.exportar(RelatorioParaExportar.doMes(dados), formato)}
          />
          <div className="grade-indicadores">
            <CartaoIndicador
              icone={<IconeCifrao />}
              destaque
              titulo="Total do mês"
              valor={new Dinheiro(dados.resumo.total).formatar()}
              detalhe={
                <VariacaoTexto
                  percentual={dados.variacaoPercentual}
                  comparadoA={new MesReferencia(dados.mesAnterior.mes).nomeDoMes()}
                />
              }
            />
            <CartaoIndicador icone={<IconeRecibo />} titulo="Vendas" valor={dados.resumo.quantidade.toLocaleString("pt-BR")} />
            <CartaoIndicador icone={<IconeTendencia />} titulo="Ticket médio" valor={new Dinheiro(dados.resumo.ticketMedio).formatar()} />
            <CartaoIndicador
              icone={<IconeEstrela />}
              titulo="Melhor dia"
              valor={dados.melhorDia ? new Dinheiro(dados.melhorDia.total).formatar() : "—"}
              detalhe={dados.melhorDia ? new DataDaVenda(dados.melhorDia.data).formatarLongo() : "Nenhuma venda no mês"}
            />
          </div>

          <section className="cartao">
            <h2 className="titulo-secao">Vendas por dia</h2>
            <GraficoVendasPorDia dias={dados.dias} onSelecionarDia={abrirDia} />
          </section>

          <div className="grade-duas grade-fechamento">
            <section className="cartao">
              <h2 className="titulo-secao">Por forma de pagamento</h2>
              <TotaisPorFormaDePagamento resumo={dados.resumo} />
            </section>
            <section className="cartao">
              <h2 className="titulo-secao">Recebido menos troco</h2>
              <ContaDoCaixa resumo={dados.resumo} />
            </section>
          </div>

          <section className="cartao">
            <h2 className="titulo-secao">Soma de cada dia</h2>
            <div className="rolagem-horizontal">
              <table className="tabela tabela-mensal">
                <thead>
                  <tr>
                    <th>Dia</th>
                    <th className="numero">Vendas</th>
                    {FormaDePagamento.codigos().map((codigo) => (
                      <th key={codigo} className="numero so-desktop-celula">
                        {FormaDePagamento.nomeCurto(codigo)}
                      </th>
                    ))}
                    <th className="numero">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {diasPassados.map((dia) => {
                    const data = new DataDaVenda(dia.data);
                    const semVenda = dia.resumo.quantidade === 0;
                    return (
                      <tr
                        key={dia.data}
                        className={semVenda ? "linha-clicavel sem-venda" : "linha-clicavel"}
                        onClick={() => abrirDia(dia.data)}
                      >
                        <td>
                          <button type="button" className="botao-link" onClick={() => abrirDia(dia.data)}>
                            {data.formatarCurto()} <span className="texto-secundario">{data.diaDaSemana()}</span>
                          </button>
                        </td>
                        <td className="numero">{dia.resumo.quantidade}</td>
                        {FormaDePagamento.codigos().map((codigo) => {
                          const total = totalDaForma(dia.resumo, codigo);
                          return (
                            <td key={codigo} className="numero so-desktop-celula">
                              {total === 0 ? <span className="texto-secundario">—</span> : new Dinheiro(total).formatar()}
                            </td>
                          );
                        })}
                        <td className="numero">
                          <strong>{new Dinheiro(dia.resumo.total).formatar()}</strong>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <th>Total</th>
                    <th className="numero">{dados.resumo.quantidade}</th>
                    {FormaDePagamento.codigos().map((codigo) => (
                      <th key={codigo} className="numero so-desktop-celula">
                        {new Dinheiro(totalDaForma(dados.resumo, codigo)).formatar()}
                      </th>
                    ))}
                    <th className="numero">{new Dinheiro(dados.resumo.total).formatar()}</th>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
