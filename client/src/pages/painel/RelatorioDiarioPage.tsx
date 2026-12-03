import { useCallback, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Aviso } from "../../components/Aviso";
import { BotoesExportar } from "../../components/BotoesExportar";
import { RelatorioParaExportar } from "../../models/RelatorioParaExportar";
import { ExportadorDeRelatorio } from "../../services/ExportadorDeRelatorio";
import { CartaoIndicador } from "../../components/CartaoIndicador";
import { IconeCifrao, IconeRecibo, IconeSeta, IconeTendencia } from "../../components/Icones";
import { ModalCorrigirVenda } from "../../components/ModalCorrigirVenda";
import { ContaDoCaixa } from "../../components/ContaDoCaixa";
import { TabelaDeVendas } from "../../components/TabelaDeVendas";
import { TotaisPorFormaDePagamento } from "../../components/TotaisPorFormaDePagamento";
import { useRequisicao } from "../../hooks/useRequisicao";
import { DataDaVenda } from "../../models/DataDaVenda";
import { Dinheiro } from "../../models/Dinheiro";
import { RelatorioService } from "../../services/RelatorioService";
import { SessaoUsuario } from "../../services/SessaoUsuario";
import { VendaService } from "../../services/VendaService";
import type { VendaDTO } from "../../services/types";

const relatorios = new RelatorioService();
const vendaService = new VendaService();

/** A página do caderno de um dia: todas as vendas, o total e o fechamento por forma de pagamento. */
export function RelatorioDiarioPage() {
  const [parametros, setParametros] = useSearchParams();
  const textoData = parametros.get("data");
  const valorData: string = DataDaVenda.ehValida(textoData) ? textoData : DataDaVenda.hoje().toString();

  const buscar = useCallback(() => relatorios.diario(valorData), [valorData]);
  const data = new DataDaVenda(valorData);
  const { dados, erro, carregando, recarregar } = useRequisicao(buscar);
  const [corrigindo, setCorrigindo] = useState<VendaDTO | null>(null);
  const [erroAcao, setErroAcao] = useState("");

  const irPara = (nova: DataDaVenda) => setParametros({ data: nova.toString() });

  async function apagar(venda: VendaDTO) {
    const confirmar = window.confirm(
      `Apagar a venda de ${new Dinheiro(venda.valor).formatar()} (${venda.formaPagamentoNome}) das ${DataDaVenda.hora(venda.criadoEm)}?`
    );
    if (!confirmar) {
      return;
    }
    setErroAcao("");
    try {
      await vendaService.apagar(venda.id);
      recarregar();
    } catch (e) {
      setErroAcao((e as Error).message);
    }
  }

  return (
    <div className="pilha">
      <div className="cabecalho-pagina">
        <div>
          <h1>Relatório diário</h1>
          <p className="texto-secundario primeira-maiuscula">{data.formatarLongo()}</p>
        </div>
        <div className="navegador-periodo nao-imprimir">
          <button type="button" className="botao-icone" onClick={() => irPara(data.somarDias(-1))} aria-label="Dia anterior">
            <IconeSeta direcao="esquerda" />
          </button>
          <input
            type="date"
            aria-label="Escolher dia"
            value={valorData}
            max={DataDaVenda.hoje().toString()}
            onChange={(e) => DataDaVenda.ehValida(e.target.value) && irPara(new DataDaVenda(e.target.value))}
          />
          <button
            type="button"
            className="botao-icone"
            onClick={() => irPara(data.somarDias(1))}
            disabled={data.ehHoje() || data.ehFutura()}
            aria-label="Próximo dia"
          >
            <IconeSeta direcao="direita" />
          </button>
          {!data.ehHoje() && (
            <button type="button" className="botao-secundario" onClick={() => irPara(DataDaVenda.hoje())}>
              Hoje
            </button>
          )}
          <button type="button" className="botao-secundario so-desktop" onClick={() => window.print()}>
            Imprimir
          </button>
        </div>
      </div>

      {erro && <Aviso tipo="erro">{erro}</Aviso>}
      {erroAcao && <Aviso tipo="erro">{erroAcao}</Aviso>}

      {!dados ? (
        !erro && <p className="texto-secundario">Carregando...</p>
      ) : (
        <div className={carregando ? "pilha carregando" : "pilha"}>
          <BotoesExportar
            desabilitado={carregando}
            onExportar={(formato) => ExportadorDeRelatorio.exportar(RelatorioParaExportar.doDia(dados), formato)}
          />
          <div className="grade-indicadores grade-tres">
            <CartaoIndicador icone={<IconeCifrao />} destaque titulo="Total do dia" valor={new Dinheiro(dados.resumo.total).formatar()} />
            <CartaoIndicador icone={<IconeRecibo />} titulo="Vendas" valor={dados.resumo.quantidade.toLocaleString("pt-BR")} />
            <CartaoIndicador icone={<IconeTendencia />} titulo="Ticket médio" valor={new Dinheiro(dados.resumo.ticketMedio).formatar()} />
          </div>

          <div className="grade-duas grade-fechamento">
            <section className="cartao">
              <h2 className="titulo-secao">Fechamento por forma de pagamento</h2>
              <TotaisPorFormaDePagamento resumo={dados.resumo} />
            </section>
            <section className="cartao">
              <h2 className="titulo-secao">Recebido menos troco</h2>
              <ContaDoCaixa resumo={dados.resumo} />
            </section>
          </div>

          <section className="cartao">
            <h2 className="titulo-secao">Vendas do dia</h2>
            <TabelaDeVendas
              vendas={dados.vendas}
              podeAlterar={SessaoUsuario.ehMaster()}
              onEditar={setCorrigindo}
              onApagar={apagar}
            />
            {dados.vendas.length > 0 && (
              <p className="total-rodape">
                Total: <strong>{new Dinheiro(dados.resumo.total).formatar()}</strong>
              </p>
            )}
          </section>
        </div>
      )}

      {corrigindo && (
        <ModalCorrigirVenda
          venda={corrigindo}
          onFechar={() => setCorrigindo(null)}
          onSalvo={() => {
            setCorrigindo(null);
            recarregar();
          }}
        />
      )}
    </div>
  );
}
