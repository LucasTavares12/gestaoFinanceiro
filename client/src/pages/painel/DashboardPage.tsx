import { Link, useNavigate } from "react-router-dom";
import { Aviso } from "../../components/Aviso";
import { CartaoIndicador } from "../../components/CartaoIndicador";
import { CartaoMeta } from "../../components/CartaoMeta";
import { IconeCifrao, IconeEstrela, IconeRecibo, IconeTendencia } from "../../components/Icones";
import { GraficoVendasPorDia } from "../../components/GraficoVendasPorDia";
import { ContaDoCaixa } from "../../components/ContaDoCaixa";
import { TotaisPorFormaDePagamento } from "../../components/TotaisPorFormaDePagamento";
import { VariacaoTexto } from "../../components/VariacaoTexto";
import { useRequisicao } from "../../hooks/useRequisicao";
import { DataDaVenda } from "../../models/DataDaVenda";
import { Dinheiro } from "../../models/Dinheiro";
import { MesReferencia } from "../../models/MesReferencia";
import { RelatorioService } from "../../services/RelatorioService";
import { SessaoUsuario } from "../../services/SessaoUsuario";

const relatorios = new RelatorioService();
const buscarDashboard = () => relatorios.dashboard();

/**
 * Visão geral do mês atual: total vendido (com a comparação ao mês anterior),
 * número de vendas, ticket médio, melhor dia, gráfico por dia, totais por forma
 * de pagamento e recebido menos troco. O dia a dia fica no relatório diário.
 */
export function DashboardPage() {
  const navegar = useNavigate();
  const { dados, erro, carregando, recarregar } = useRequisicao(buscarDashboard);

  if (!dados) {
    return erro ? <Aviso tipo="erro">{erro}</Aviso> : <p className="texto-secundario">Carregando...</p>;
  }

  const { mes, meta } = dados;
  const mesAtual = new MesReferencia(mes.mes);
  const mesAnterior = new MesReferencia(mes.mesAnterior.mes);

  return (
    <div className="pilha">
      <div className="cabecalho-pagina">
        <div>
          <p className="sobretitulo">{mesAtual.formatar()}</p>
          <h1>Olá, {SessaoUsuario.getNome().split(" ")[0] || "bem-vindo"}</h1>
          <p className="texto-secundario">Resumo das vendas do mês.</p>
        </div>
        <button type="button" className="botao-secundario botao-compacto" onClick={recarregar} disabled={carregando}>
          {carregando ? "Atualizando..." : "Atualizar"}
        </button>
      </div>

      {erro && <Aviso tipo="erro">{erro}</Aviso>}

      <div className="grade-indicadores">
        <CartaoIndicador
          icone={<IconeCifrao />}
          destaque
          titulo="Vendido no mês"
          valor={new Dinheiro(mes.resumo.total).formatar()}
          detalhe={<VariacaoTexto percentual={mes.variacaoPercentual} comparadoA={mesAnterior.nomeDoMes()} />}
        />
        <CartaoIndicador
          icone={<IconeRecibo />}
          titulo="Vendas no mês"
          valor={mes.resumo.quantidade.toLocaleString("pt-BR")}
        />
        <CartaoIndicador
          icone={<IconeTendencia />}
          titulo="Ticket médio"
          valor={new Dinheiro(mes.resumo.ticketMedio).formatar()}
        />
        <CartaoIndicador
          icone={<IconeEstrela />}
          titulo="Melhor dia"
          valor={mes.melhorDia ? new Dinheiro(mes.melhorDia.total).formatar() : "—"}
          detalhe={mes.melhorDia ? new DataDaVenda(mes.melhorDia.data).formatarLongo() : "Nenhuma venda ainda"}
        />
      </div>

      <CartaoMeta mes={mes.mes} meta={meta} podeEditar={SessaoUsuario.ehMaster()} onAlterada={recarregar} />

      <section className="cartao">
        <div className="cabecalho-secao">
          <h2 className="titulo-secao">Vendas por dia do Mês</h2>
          <Link to={`/painel/mensal?mes=${mes.mes}`} className="botao-texto">
            Ver relatório do mês
          </Link>
        </div>
        <GraficoVendasPorDia dias={mes.dias} onSelecionarDia={(data) => navegar(`/painel/diario?data=${data}`)} />
        <p className="texto-secundario texto-pequeno">Toque em um dia para ver as vendas dele.</p>
      </section>

      <div className="grade-duas">
        <section className="cartao">
          <h2 className="titulo-secao">Por forma de pagamento do Mês</h2>
          <TotaisPorFormaDePagamento resumo={mes.resumo} />
        </section>
        <section className="cartao">
          <h2 className="titulo-secao">Recebido menos troco do Mês</h2>
          <ContaDoCaixa resumo={mes.resumo} />
        </section>
      </div>
    </div>
  );
}
