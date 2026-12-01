import { useState } from "react";
import { Link } from "react-router-dom";
import { Aviso } from "../components/Aviso";
import { Marca } from "../components/Marca";
import { CampoDeValor } from "../components/CampoDeValor";
import { CampoPagamentoEmDinheiro } from "../components/CampoPagamentoEmDinheiro";
import { IconeConfirmado, IconeFormaDePagamento } from "../components/Icones";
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
    setErro("");
  }

  /** Volta para o formulário, com tudo em branco, pronto para a próxima venda. */
  function registrarOutra() {
    limparCampos();
    setUltima(null);
  }

  return (
    <div className="pagina-balcao">
      <header className="topo-balcao">
        <div className="topo-balcao-linha">
          <Marca />
          <Link className="botao-secundario" to={SessaoUsuario.estaAtiva() ? "/painel" : "/entrar"}>
            {SessaoUsuario.estaAtiva() ? "Abrir painel" : "Entrar"}
          </Link>
        </div>
      </header>

      <main className="conteudo-balcao">
        <p className="data-de-hoje">Hoje, {DataDaVenda.hoje().formatarLongo()}</p>
        <h1>Registrar venda</h1>

        {ultima ? (
          <section className="cartao confirmacao-venda" role="status">
            <span className="confirmacao-icone" aria-hidden="true">
              <IconeConfirmado tamanho={40} />
            </span>
            <h2>Venda registrada</h2>
            <p className="confirmacao-valor">{new Dinheiro(ultima.valor).formatar()}</p>
            <p className="texto-secundario com-icone confirmacao-detalhe">
              <IconeFormaDePagamento forma={ultima.formaPagamento} tamanho={18} />
              {ultima.formaPagamentoNome} · {DataDaVenda.hora(ultima.criadoEm)}
            </p>
            {ultima.troco && (
              <p className="texto-secundario confirmacao-detalhe">
                Recebido {new Dinheiro(ultima.valorRecebido).formatar()} − troco {new Dinheiro(ultima.troco.valor).formatar()}{" "}
                em {ultima.troco.formaNome}
              </p>
            )}
            {ultima.observacao && <p className="texto-secundario confirmacao-detalhe">{ultima.observacao}</p>}
            <button type="button" className="botao-primario botao-grande" onClick={registrarOutra} autoFocus>
              Registrar outra venda
            </button>
          </section>
        ) : (
          <form className="cartao formulario" onSubmit={registrar}>
            <label htmlFor="valor-venda">Valor da venda</label>
            <CampoDeValor id="valor-venda" valor={valor} onChange={setValor} grande autoFocus />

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
            />

            {erro && <Aviso tipo="erro">{erro}</Aviso>}

            <button type="submit" className="botao-primario botao-grande" disabled={!podeEnviar}>
              {enviando ? "Registrando..." : "Registrar venda"}
            </button>
          </form>
        )}

        {lancadasAgora.length > 0 && (
          <section className="cartao">
            <h2 className="titulo-secao">Registradas agora neste aparelho</h2>
            <ul className="lista-simples">
              {lancadasAgora.map((venda) => (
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
                  </span>
                  <strong>{new Dinheiro(venda.valor).formatar()}</strong>
                </li>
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
