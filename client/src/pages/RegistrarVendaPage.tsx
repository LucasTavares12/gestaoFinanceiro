import { useState } from "react";
import { Link } from "react-router-dom";
import { Aviso } from "../components/Aviso";
import { ItemDeVenda } from "../components/ItemDeVenda";
import { Marca } from "../components/Marca";
import { CampoDeValor } from "../components/CampoDeValor";
import { CampoPagamentoEmDinheiro } from "../components/CampoPagamentoEmDinheiro";
import { IconeAdicionar, IconeConfirmado, IconeFormaDePagamento } from "../components/Icones";
import { SeletorFormaDePagamento } from "../components/SeletorFormaDePagamento";
import { DataDaVenda } from "../models/DataDaVenda";
import { Dinheiro } from "../models/Dinheiro";
import { PagamentoEmDinheiro } from "../models/PagamentoEmDinheiro";
import { ValorDigitado } from "../models/ValorDigitado";
import { SessaoUsuario } from "../services/SessaoUsuario";
import { VendaService } from "../services/VendaService";
import type { CodigoFormaDePagamento, VendaDTO } from "../services/types";

const vendaService = new VendaService();

/**
 * Tela inicial, usada pelos funcionários no balcão (sem login): informa o valor e a
 * forma de pagamento de cada venda, como antes se anotava no caderno.
 */
export function RegistrarVendaPage() {
  const [valor, setValor] = useState(ValorDigitado.vazio());
  const [forma, setForma] = useState<CodigoFormaDePagamento | null>(null);
  const [pagamento, setPagamento] = useState(PagamentoEmDinheiro.vazio());
  const [observacao, setObservacao] = useState("");
  const [mostrarObservacao, setMostrarObservacao] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [ultima, setUltima] = useState<VendaDTO | null>(null);
  const [lancadasAgora, setLancadasAgora] = useState<VendaDTO[]>([]);

  const podeEnviar = valor.estaPreenchido() && forma !== null && pagamento.problema(valor, forma) === null && !enviando;

  async function registrar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!podeEnviar || forma === null) {
      return;
    }
    setEnviando(true);
    setErro("");
    try {
      const venda = await vendaService.registrar({
        valor: valor.getValor(),
        formaPagamento: forma,
        observacao,
        troco: pagamento.trocoParaEnvio(valor, forma),
      });
      setUltima(venda);
      setLancadasAgora((anteriores) => [venda, ...anteriores].slice(0, 10));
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
    setObservacao("");
    setMostrarObservacao(false);
    setErro("");
  }

  /** Volta para o formulário, com tudo em branco, pronto para a próxima venda. */
  function registrarOutra() {
    limparCampos();
    setUltima(null);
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
            {(ultima.troco || ultima.observacao) && (
              <dl className="confirmacao-detalhes">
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
          </section>
        ) : (
          <form className="cartao formulario formulario-venda" onSubmit={registrar}>
            <div className="visor-valor">
              <label htmlFor="valor-venda">Valor da venda</label>
              <CampoDeValor id="valor-venda" valor={valor} onChange={setValor} grande autoFocus />
              <span className="visor-dica">Digite só os números: 4990 vira R$ 49,90</span>
            </div>

            <span className="rotulo">Forma de pagamento</span>
            <SeletorFormaDePagamento selecionada={forma} onSelecionar={setForma} />
            {forma === "DINHEIRO" && (
              <CampoPagamentoEmDinheiro
                id="dinheiro-venda"
                valorDaVenda={valor}
                pagamento={pagamento}
                onChange={setPagamento}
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
                <ItemDeVenda key={venda.id} venda={venda} />
              ))}
            </ul>
            <p className="texto-secundario texto-pequeno">
              Lançou algo errado? Avise o responsável: a correção é feita no painel.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
