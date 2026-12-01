import { Link, useNavigate } from "react-router-dom";
import { Aviso } from "../../components/Aviso";
import { CartaoIndicador } from "../../components/CartaoIndicador";
import { GraficoVendasPorDia } from "../../components/GraficoVendasPorDia";
import { IconeFormaDePagamento } from "../../components/Icones";
import { ContaDoCaixa } from "../../components/ContaDoCaixa";
import { TotaisPorFormaDePagamento } from "../../components/TotaisPorFormaDePagamento";
import { VariacaoTexto } from "../../components/VariacaoTexto";
import { useRequisicao } from "../../hooks/useRequisicao";
import { DataDaVenda } from "../../models/DataDaVenda";
import { Dinheiro } from "../../models/Dinheiro";
import { MesReferencia } from "../../models/MesReferencia";
import { RelatorioService } from "../../services/RelatorioService";

const relatorios = new RelatorioService();
const buscarDashboard = () => relatorios.dashboard();

function quantidade(n: number): string {
  return n === 1 ? "1 venda" : `${n} vendas`;
}

/** Visão geral: hoje e o mês atual, com gráfico por dia e totais por forma de pagamento. */
export function DashboardPage() {
  const navegar = useNavigate();
  const { dados, erro, carregando, recarregar } = useRequisicao(buscarDashboard);

  if (!dados) {
    return erro ? <Aviso tipo="erro">{erro}</Aviso> : <p className="texto-secundario">Carregando...</p>;
  }

  const { hoje, mes } = dados;
  const mesAtual = new MesReferencia(mes.mes);
  const mesAnterior = new MesReferencia(mes.mesAnterior.mes);
  const ultimas = [...hoje.vendas].reverse().slice(0, 6);

  return (
    <div className="pilha">
      <div className="cabecalho-pagina">
        <div>
          <h1>Dashboard</h1>
          <p className="texto-secundario">Hoje, {new DataDaVenda(hoje.data).formatarLongo()}</p>
        </div>
        <button type="button" className="botao-secundario" onClick={recarregar} disabled={carregando}>
          {carregando ? "Atualizando..." : "Atualizar"}
        </button>
      </div>

      {erro && <Aviso tipo="erro">{erro}</Aviso>}

      <div className="grade-indicadores">
        <CartaoIndicador
          destaque
          titulo="Vendido hoje"
          valor={new Dinheiro(hoje.resumo.total).formatar()}
          detalhe={quantidade(hoje.resumo.quantidade)}
        />
        <CartaoIndicador
          titulo={`Vendido em ${mesAtual.nomeDoMes()}`}
          valor={new Dinheiro(mes.resumo.total).formatar()}
          detalhe={<VariacaoTexto percentual={mes.variacaoPercentual} comparadoA={mesAnterior.nomeDoMes()} />}
        />
        <CartaoIndicador
          titulo="Vendas no mês"
          valor={mes.resumo.quantidade.toLocaleString("pt-BR")}
          detalhe={`Ticket médio ${new Dinheiro(mes.resumo.ticketMedio).formatar()}`}
        />
        <CartaoIndicador
          titulo="Melhor dia do mês"
          valor={mes.melhorDia ? new Dinheiro(mes.melhorDia.total).formatar() : "—"}
          detalhe={mes.melhorDia ? new DataDaVenda(mes.melhorDia.data).formatarLongo() : "Nenhuma venda ainda"}
        />
      </div>

      <section className="cartao">
        <div className="cabecalho-secao">
          <h2 className="titulo-secao">Vendas por dia · {mesAtual.formatar()}</h2>
          <Link to={`/painel/mensal?mes=${mes.mes}`} className="botao-texto">
            Ver relatório do mês
          </Link>
        </div>
        <GraficoVendasPorDia dias={mes.dias} onSelecionarDia={(data) => navegar(`/painel/diario?data=${data}`)} />
        <p className="texto-secundario texto-pequeno">Toque em um dia para ver as vendas dele.</p>
      </section>

      <div className="grade-duas">
        <section className="cartao">
          <h2 className="titulo-secao">Hoje por forma de pagamento</h2>
          <TotaisPorFormaDePagamento resumo={hoje.resumo} />
        </section>
        <section className="cartao">
          <h2 className="titulo-secao">{mesAtual.formatar()} por forma de pagamento</h2>
          <TotaisPorFormaDePagamento resumo={mes.resumo} />
        </section>
        <section className="cartao">
          <h2 className="titulo-secao">Hoje: recebido menos troco</h2>
          <ContaDoCaixa resumo={hoje.resumo} />
        </section>
        <section className="cartao">
          <h2 className="titulo-secao">{mesAtual.formatar()}: recebido menos troco</h2>
          <ContaDoCaixa resumo={mes.resumo} />
        </section>
      </div>

      <section className="cartao">
        <div className="cabecalho-secao">
          <h2 className="titulo-secao">Últimas vendas de hoje</h2>
          <Link to="/painel/diario" className="botao-texto">
            Ver todas
          </Link>
        </div>
        {ultimas.length === 0 ? (
          <p className="vazio">Nenhuma venda lançada hoje ainda.</p>
        ) : (
          <ul className="lista-simples">
            {ultimas.map((venda) => (
              <li key={venda.id}>
                <span className="com-icone">
                  <IconeFormaDePagamento forma={venda.formaPagamento} tamanho={18} />
                  {DataDaVenda.hora(venda.criadoEm)} · {venda.formaPagamentoNome}
                  {venda.troco && (
                    <span className="texto-secundario">
                      {" "}
                      · recebido {new Dinheiro(venda.valorRecebido).formatar()} − troco{" "}
                      {new Dinheiro(venda.troco.valor).formatar()} ({venda.troco.formaNome})
                    </span>
                  )}
                  {venda.observacao && <span className="texto-secundario"> · {venda.observacao}</span>}
                </span>
                <strong>{new Dinheiro(venda.valor).formatar()}</strong>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
