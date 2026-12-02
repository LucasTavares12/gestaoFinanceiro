import { useState } from "react";
import { Link } from "react-router-dom";
import { Aviso } from "../../components/Aviso";
import { CartaoIndicador } from "../../components/CartaoIndicador";
import { IconeCalendario, IconeCifrao, IconeFormaDePagamento, IconeRecibo } from "../../components/Icones";
import { ModalCorrigirVenda } from "../../components/ModalCorrigirVenda";
import { TabelaDeVendas } from "../../components/TabelaDeVendas";
import { useRequisicao } from "../../hooks/useRequisicao";
import { DataDaVenda } from "../../models/DataDaVenda";
import { Dinheiro } from "../../models/Dinheiro";
import { FormaDePagamento } from "../../models/FormaDePagamento";
import { SessaoUsuario } from "../../services/SessaoUsuario";
import { VendaService } from "../../services/VendaService";
import type { CodigoFormaDePagamento, VendaDTO } from "../../services/types";

const vendaService = new VendaService();
const buscarHistorico = () => vendaService.historico();

/** Agrupa as vendas (já da mais nova para a mais antiga) por dia, mantendo a ordem. */
function agruparPorDia(vendas: VendaDTO[]): { data: string; vendas: VendaDTO[] }[] {
  const grupos: { data: string; vendas: VendaDTO[] }[] = [];
  for (const venda of vendas) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.data === venda.data) {
      ultimo.vendas.push(venda);
    } else {
      grupos.push({ data: venda.data, vendas: [venda] });
    }
  }
  return grupos;
}

function somar(vendas: VendaDTO[]): number {
  return vendas.reduce((soma, venda) => soma + Math.round(venda.valor * 100), 0) / 100;
}

/**
 * Todas as vendas dos últimos 30 dias, da mais nova para a mais antiga, agrupadas por dia.
 * O master corrige ou apaga uma venda aqui mesmo; dashboard e relatórios usam as
 * mesmas vendas, então já mostram o valor corrigido. As vendas mais antigas que
 * 30 dias saem desta lista, mas continuam nos relatórios mensais.
 */
export function HistoricoPage() {
  const { dados, erro, carregando, recarregar } = useRequisicao(buscarHistorico);
  const [forma, setForma] = useState<CodigoFormaDePagamento | null>(null);
  const [busca, setBusca] = useState("");
  const [corrigindo, setCorrigindo] = useState<VendaDTO | null>(null);
  const [mensagem, setMensagem] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);
  const podeAlterar = SessaoUsuario.ehMaster();

  async function apagar(venda: VendaDTO) {
    const descricao = `${new Dinheiro(venda.valor).formatar()} (${venda.formaPagamentoNome}) de ${new DataDaVenda(venda.data).formatarCurto()}, ${DataDaVenda.hora(venda.criadoEm)}`;
    if (!window.confirm(`Apagar a venda de ${descricao}? Ela sai também do dashboard e dos relatórios.`)) {
      return;
    }
    setMensagem(null);
    try {
      await vendaService.apagar(venda.id);
      setMensagem({ tipo: "sucesso", texto: `Venda de ${descricao} apagada.` });
      recarregar();
    } catch (e) {
      setMensagem({ tipo: "erro", texto: (e as Error).message });
    }
  }

  const termo = busca.trim().toLowerCase();
  const filtradas = (dados?.vendas ?? []).filter((venda) => {
    if (forma && venda.formaPagamento !== forma) {
      return false;
    }
    if (!termo) {
      return true;
    }
    return (
      (venda.observacao ?? "").toLowerCase().includes(termo) ||
      new Dinheiro(venda.valor).formatar().toLowerCase().includes(termo)
    );
  });
  const filtrando = forma !== null || termo !== "";
  const grupos = agruparPorDia(filtradas);

  return (
    <div className="pilha">
      <div className="cabecalho-pagina">
        <div>
          <h1>Histórico de vendas</h1>
          <p className="texto-secundario">
            {dados
              ? `Últimos ${dados.dias} dias · ${new DataDaVenda(dados.inicio).formatarCurto()} a ${new DataDaVenda(dados.fim).formatarCurto()}`
              : "Últimos 30 dias"}
          </p>
          {podeAlterar && (
            <p className="texto-secundario texto-pequeno so-desktop">
              Corrija aqui uma venda lançada errada: dashboard e relatórios se atualizam junto.
            </p>
          )}
        </div>
        <button type="button" className="botao-secundario botao-compacto" onClick={recarregar} disabled={carregando}>
          {carregando ? "Atualizando..." : "Atualizar"}
        </button>
      </div>

      {erro && <Aviso tipo="erro">{erro}</Aviso>}
      {mensagem && <Aviso tipo={mensagem.tipo}>{mensagem.texto}</Aviso>}

      {!dados ? (
        !erro && <p className="texto-secundario">Carregando...</p>
      ) : (
        <div className={carregando ? "pilha carregando" : "pilha"}>
          <div className="grade-indicadores grade-tres">
            <CartaoIndicador
              icone={<IconeCifrao />}
              destaque
              titulo={filtrando ? "Total (filtrado)" : `Total em ${dados.dias} dias`}
              valor={new Dinheiro(filtrando ? somar(filtradas) : dados.resumo.total).formatar()}
            />
            <CartaoIndicador icone={<IconeRecibo />} titulo="Vendas" valor={filtradas.length.toLocaleString("pt-BR")} />
            <CartaoIndicador icone={<IconeCalendario />} titulo="Dias com venda" valor={grupos.length.toLocaleString("pt-BR")} />
          </div>

          <section className="cartao filtros-historico">
            <div className="chips" role="radiogroup" aria-label="Filtrar por forma de pagamento">
              <button
                type="button"
                role="radio"
                aria-checked={forma === null}
                className={forma === null ? "chip selecionado" : "chip"}
                onClick={() => setForma(null)}
              >
                Todas
              </button>
              {FormaDePagamento.codigos().map((codigo) => (
                <button
                  key={codigo}
                  type="button"
                  role="radio"
                  aria-checked={forma === codigo}
                  className={forma === codigo ? "chip selecionado" : "chip"}
                  onClick={() => setForma(codigo)}
                >
                  <IconeFormaDePagamento forma={codigo} tamanho={16} />
                  {FormaDePagamento.nomeCurto(codigo)}
                </button>
              ))}
            </div>
            <input
              type="search"
              className="campo-busca"
              placeholder="Buscar por observação ou valor"
              aria-label="Buscar por observação ou valor"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </section>

          {grupos.length === 0 ? (
            <section className="cartao">
              <p className="vazio">
                {filtrando ? "Nenhuma venda com esse filtro." : `Nenhuma venda nos últimos ${dados.dias} dias.`}
              </p>
            </section>
          ) : (
            grupos.map((grupo, indice) => {
              const data = new DataDaVenda(grupo.data);
              const quantidade = `${grupo.vendas.length} ${grupo.vendas.length === 1 ? "venda" : "vendas"}`;
              return (
                // Dia recolhível: no celular a lista de 30 dias fica curta. O mais recente
                // (ou todos, quando há filtro) já vem aberto.
                <details
                  key={`${grupo.data}-${filtrando}`}
                  className="cartao dia-historico"
                  open={indice === 0 || filtrando}
                >
                  <summary>
                    <span className="dia-historico-titulo">
                      <strong className="primeira-maiuscula">
                        {data.ehHoje() ? "Hoje" : data.formatarLongo().replace(/ de \d{4}$/, "")}
                      </strong>
                      <span className="texto-secundario texto-pequeno">{quantidade}</span>
                    </span>
                    <strong className="dia-historico-total">{new Dinheiro(somar(grupo.vendas)).formatar()}</strong>
                  </summary>
                  {/* Área com altura limite: dia com muitas vendas rola por dentro, sem esticar a página. */}
                  <div
                    className="dia-historico-rolagem"
                    tabIndex={0}
                    role="region"
                    aria-label={`Vendas de ${data.formatarLongo()}`}
                  >
                    <TabelaDeVendas
                      vendas={grupo.vendas}
                      podeAlterar={podeAlterar}
                      onEditar={setCorrigindo}
                      onApagar={apagar}
                    />
                  </div>
                  <Link to={`/painel/diario?data=${grupo.data}`} className="botao-texto link-relatorio-dia">
                    Ver relatório deste dia
                  </Link>
                </details>
              );
            })
          )}
        </div>
      )}

      {corrigindo && (
        <ModalCorrigirVenda
          venda={corrigindo}
          onFechar={() => setCorrigindo(null)}
          onSalvo={() => {
            setMensagem({ tipo: "sucesso", texto: "Venda corrigida. Dashboard e relatórios já mostram o novo valor." });
            setCorrigindo(null);
            recarregar();
          }}
        />
      )}
    </div>
  );
}
