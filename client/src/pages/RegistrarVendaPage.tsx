import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Aviso } from "../components/Aviso";
import { ItemDeVenda } from "../components/ItemDeVenda";
import { Marca } from "../components/Marca";
import { CampoDeValor } from "../components/CampoDeValor";
import { CampoPagamentoEmDinheiro } from "../components/CampoPagamentoEmDinheiro";
import { CampoPagamentoNoCredito } from "../components/CampoPagamentoNoCredito";
import { IconeAdicionar, IconeConfirmado, IconeDesfazer, IconeFormaDePagamento } from "../components/Icones";
import { SeletorFormaDePagamento } from "../components/SeletorFormaDePagamento";
import { DataDaVenda } from "../models/DataDaVenda";
import { Dinheiro } from "../models/Dinheiro";
import { PagamentoEmDinheiro } from "../models/PagamentoEmDinheiro";
import { PagamentoNoCredito } from "../models/PagamentoNoCredito";
import { ValorDigitado } from "../models/ValorDigitado";
import { SessaoUsuario } from "../services/SessaoUsuario";
import { TaxaService } from "../services/TaxaService";
import { VendaService } from "../services/VendaService";
import { useRequisicao } from "../hooks/useRequisicao";
import type { CodigoFormaDePagamento, VendaDTO } from "../services/types";

const vendaService = new VendaService();
const taxaService = new TaxaService();
const buscarTaxas = () => taxaService.buscar();

type JanelasDeDesfazer = Record<number, { codigo: string; ate: number }>;

/** "1:45" — quanto falta para acabar o prazo de desfazer. */
function formatarRestante(ms: number): string {
  const segundos = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, "0")}`;
}

/**
 * Tela inicial, usada pelos funcionários no balcão (sem login): informa o valor e a
 * forma de pagamento de cada venda, como antes se anotava no caderno.
 */
export function RegistrarVendaPage() {
  const [valor, setValor] = useState(ValorDigitado.vazio());
  const [forma, setForma] = useState<CodigoFormaDePagamento | null>(null);
  const [pagamento, setPagamento] = useState(PagamentoEmDinheiro.vazio());
  const [credito, setCredito] = useState(PagamentoNoCredito.vazio());
  // Taxas do cartão, para simular o parcelamento no crédito (recarregadas ao escolher crédito).
  const taxas = useRequisicao(buscarTaxas);
  const [observacao, setObservacao] = useState("");
  const [mostrarObservacao, setMostrarObservacao] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [ultima, setUltima] = useState<VendaDTO | null>(null);
  const [lancadasAgora, setLancadasAgora] = useState<VendaDTO[]>([]);
  const [aviso, setAviso] = useState("");
  // Desfazer: código de cada venda recém-lançada neste aparelho e até quando vale.
  const [janelas, setJanelas] = useState<JanelasDeDesfazer>({});
  const [agora, setAgora] = useState(() => Date.now());
  const [desfazendo, setDesfazendo] = useState<number | null>(null);

  const algumaJanelaAberta = Object.values(janelas).some((janela) => janela.ate > agora);
  const restante = (venda: VendaDTO) => (janelas[venda.id] ? janelas[venda.id].ate - agora : 0);

  // Relógio da contagem regressiva, só enquanto há venda que ainda dá para desfazer.
  useEffect(() => {
    if (!algumaJanelaAberta) {
      return;
    }
    const relogio = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(relogio);
  }, [algumaJanelaAberta]);

  // Simulação das parcelas no crédito: só quando o master deixou ligada no painel.
  // Desligada (ou sem conseguir carregar), a venda no crédito vai só com o valor e a forma.
  const simular = taxas.dados?.simulacaoAtiva === true;

  const podeEnviar =
    valor.estaPreenchido() &&
    forma !== null &&
    pagamento.problema(valor, forma) === null &&
    (!simular || credito.problema(forma) === null) &&
    !enviando;

  function escolherForma(codigo: CodigoFormaDePagamento) {
    setForma(codigo);
    if (codigo === "CARTAO_CREDITO") {
      taxas.recarregar(); // pega as taxas mais recentes, caso o master tenha mudado
    }
  }

  async function registrar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!podeEnviar || forma === null) {
      return;
    }
    setEnviando(true);
    setErro("");
    setAviso("");
    try {
      const venda = await vendaService.registrar({
        valor: valor.getValor(),
        formaPagamento: forma,
        observacao,
        troco: pagamento.trocoParaEnvio(valor, forma),
        credito: simular ? credito.paraEnvio(forma) : null,
      });
      setUltima(venda);
      setLancadasAgora((anteriores) => [venda, ...anteriores].slice(0, 10));
      if (venda.desfazer) {
        const { codigo, ate } = venda.desfazer;
        setJanelas((anteriores) => ({ ...anteriores, [venda.id]: { codigo, ate: Date.parse(ate) } }));
        setAgora(Date.now());
      }
      limparCampos();
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  function limparCampos() {
    setValor(ValorDigitado.vazio());
    setForma(null);
    setPagamento(PagamentoEmDinheiro.vazio());
    setCredito(PagamentoNoCredito.vazio());
    setObservacao("");
    setMostrarObservacao(false);
    setErro("");
  }

  /** Volta para o formulário, com tudo em branco, pronto para a próxima venda. */
  function registrarOutra() {
    limparCampos();
    setAviso("");
    setUltima(null);
  }

  function esquecerJanela(id: number) {
    setJanelas((anteriores) => {
      const { [id]: _removida, ...resto } = anteriores;
      void _removida;
      return resto;
    });
  }

  /** Desfaz uma venda recém-lançada e devolve os dados para o formulário, para corrigir. */
  async function desfazer(venda: VendaDTO) {
    const janela = janelas[venda.id];
    if (!janela) {
      return;
    }
    setDesfazendo(venda.id);
    setErro("");
    try {
      await vendaService.desfazer(venda.id, janela.codigo);
      esquecerJanela(venda.id);
      setLancadasAgora((anteriores) => anteriores.filter((v) => v.id !== venda.id));
      setValor(ValorDigitado.deValor(venda.valor));
      setForma(venda.formaPagamento);
      setPagamento(PagamentoEmDinheiro.daVenda(venda));
      setCredito(PagamentoNoCredito.daVenda(venda));
      setObservacao(venda.observacao ?? "");
      setMostrarObservacao(Boolean(venda.observacao));
      setUltima(null);
      setAviso(`Venda de ${new Dinheiro(venda.valor).formatar()} desfeita. Os dados voltaram para o formulário: corrija e registre de novo.`);
    } catch (e) {
      esquecerJanela(venda.id); // prazo acabou ou o responsável já mexeu nela
      setErro((e as Error).message);
    } finally {
      setDesfazendo(null);
    }
  }

  const hoje = DataDaVenda.hoje().formatarLongo();
  const quantasHoje = lancadasAgora.length;

  return (
    <div className="pagina-balcao">
      <header className="topo-balcao">
        <div className="topo-balcao-linha">
          <Marca />
          <Link className="botao-fantasma" to={SessaoUsuario.estaAtiva() ? "/painel" : "/entrar"}>
            {SessaoUsuario.estaAtiva() ? "Abrir painel" : "Entrar"}
          </Link>
        </div>
        <div className="heroi-balcao">
          <p className="heroi-data primeira-maiuscula">{hoje}</p>
          <h1>{ultima ? "Venda registrada!" : "Registrar venda"}</h1>
          <p className="heroi-contador">
            {quantasHoje === 0
              ? "Informe o valor e a forma de pagamento."
              : `${quantasHoje} ${quantasHoje === 1 ? "venda registrada" : "vendas registradas"} neste aparelho`}
          </p>
        </div>
      </header>

      <main className="conteudo-balcao">
        {ultima ? (
          <section className="cartao confirmacao-venda" role="status">
            <span className="confirmacao-icone" aria-hidden="true">
              <IconeConfirmado tamanho={44} />
            </span>
            <p className="confirmacao-valor">{new Dinheiro(ultima.valor).formatar()}</p>
            <p className="confirmacao-forma">
              <IconeFormaDePagamento forma={ultima.formaPagamento} tamanho={18} />
              {ultima.formaPagamentoNome} · {DataDaVenda.hora(ultima.criadoEm)}
            </p>
            {(ultima.troco || ultima.credito || ultima.observacao) && (
              <dl className="confirmacao-detalhes">
                {ultima.credito && (
                  <>
                    <div>
                      <dt>Crédito {ultima.credito.bandeiraNome}</dt>
                      <dd>
                        {ultima.credito.parcelas === 1
                          ? "À vista"
                          : `${ultima.credito.parcelas}x de ${new Dinheiro(ultima.credito.valorParcela).formatar()}`}
                      </dd>
                    </div>
                    <div>
                      <dt>Cobrado na maquininha</dt>
                      <dd>{new Dinheiro(ultima.credito.valorCobrado).formatar()}</dd>
                    </div>
                  </>
                )}
                {ultima.troco && (
                  <>
                    <div>
                      <dt>Recebido</dt>
                      <dd>{new Dinheiro(ultima.valorRecebido).formatar()}</dd>
                    </div>
                    <div>
                      <dt>Troco ({ultima.troco.formaNome})</dt>
                      <dd>{new Dinheiro(ultima.troco.valor).formatar()}</dd>
                    </div>
                  </>
                )}
                {ultima.observacao && (
                  <div>
                    <dt>Observação</dt>
                    <dd>{ultima.observacao}</dd>
                  </div>
                )}
              </dl>
            )}
            <button type="button" className="botao-primario botao-grande" onClick={registrarOutra} autoFocus>
              <IconeAdicionar /> Registrar outra venda
            </button>
            {restante(ultima) > 0 && (
              <button
                type="button"
                className="botao-desfazer"
                onClick={() => desfazer(ultima)}
                disabled={desfazendo === ultima.id}
              >
                <IconeDesfazer tamanho={18} />
                {desfazendo === ultima.id ? "Desfazendo..." : `Lançou errado? Desfazer (${formatarRestante(restante(ultima))})`}
              </button>
            )}
            {erro && <Aviso tipo="erro">{erro}</Aviso>}
          </section>
        ) : (
          <form className="cartao formulario formulario-venda" onSubmit={registrar}>
            <div className="visor-valor">
              <label htmlFor="valor-venda">Valor da venda</label>
              <CampoDeValor id="valor-venda" valor={valor} onChange={setValor} grande autoFocus />
              <span className="visor-dica">Digite só os números: 4990 vira R$ 49,90</span>
            </div>

            <span className="rotulo">Forma de pagamento</span>
            <SeletorFormaDePagamento selecionada={forma} onSelecionar={escolherForma} />
            {forma === "DINHEIRO" && (
              <CampoPagamentoEmDinheiro
                id="dinheiro-venda"
                valorDaVenda={valor}
                pagamento={pagamento}
                onChange={setPagamento}
              />
            )}
            {forma === "CARTAO_CREDITO" && simular && (
              <CampoPagamentoNoCredito
                id="credito-venda"
                valorDaVenda={valor}
                taxas={taxas.dados ?? null}
                erroAoCarregar={taxas.erro}
                pagamento={credito}
                onChange={setCredito}
              />
            )}

            {mostrarObservacao || observacao ? (
              <>
                <label htmlFor="observacao-venda">
                  Observação <span className="texto-secundario">(opcional)</span>
                </label>
                <input
                  id="observacao-venda"
                  type="text"
                  maxLength={255}
                  placeholder="Ex: 2 blusas e 1 calça"
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  autoFocus={mostrarObservacao && !observacao}
                />
              </>
            ) : (
              <button type="button" className="botao-texto adicionar-observacao" onClick={() => setMostrarObservacao(true)}>
                + Adicionar observação
              </button>
            )}

            {aviso && <Aviso tipo="sucesso">{aviso}</Aviso>}
            {erro && <Aviso tipo="erro">{erro}</Aviso>}

            {/* No celular, o botão fica preso embaixo da tela enquanto o formulário está visível. */}
            <div className="barra-registrar">
              <button type="submit" className="botao-primario botao-grande" disabled={!podeEnviar}>
                {enviando
                  ? "Registrando..."
                  : valor.estaPreenchido()
                    ? `Registrar ${valor.formatar()}`
                    : "Registrar venda"}
              </button>
            </div>
          </form>
        )}

        {lancadasAgora.length > 0 && (
          <section className="cartao">
            <h2 className="titulo-secao">Registradas agora neste aparelho</h2>
            <ul className="lista-simples">
              {lancadasAgora.map((venda) => (
                <ItemDeVenda
                  key={venda.id}
                  venda={venda}
                  extra={
                    restante(venda) > 0 && (
                      <button
                        type="button"
                        className="botao-desfazer botao-desfazer-pequeno"
                        onClick={() => desfazer(venda)}
                        disabled={desfazendo === venda.id}
                      >
                        <IconeDesfazer tamanho={14} />
                        {desfazendo === venda.id ? "Desfazendo..." : `Desfazer (${formatarRestante(restante(venda))})`}
                      </button>
                    )
                  }
                />
              ))}
            </ul>
            <p className="texto-secundario texto-pequeno">
              Lançou algo errado? Até 2 minutos depois dá para desfazer aqui; depois disso, avise o responsável (a
              correção é feita no painel).
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
