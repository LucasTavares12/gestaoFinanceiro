import { useState } from "react";
import { Link } from "react-router-dom";
import { Aviso } from "../components/Aviso";
import { CampoDeValor } from "../components/CampoDeValor";
import { IconeFormaDePagamento } from "../components/Icones";
import { SeletorFormaDePagamento } from "../components/SeletorFormaDePagamento";
import { DataDaVenda } from "../models/DataDaVenda";
import { Dinheiro } from "../models/Dinheiro";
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
  const [observacao, setObservacao] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [ultima, setUltima] = useState<VendaDTO | null>(null);
  const [lancadasAgora, setLancadasAgora] = useState<VendaDTO[]>([]);

  const podeEnviar = valor.estaPreenchido() && forma !== null && !enviando;

  async function registrar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!podeEnviar || forma === null) {
      return;
    }
    setEnviando(true);
    setErro("");
    try {
      const venda = await vendaService.registrar({ valor: valor.getValor(), formaPagamento: forma, observacao });
      setUltima(venda);
      setLancadasAgora((anteriores) => [venda, ...anteriores].slice(0, 10));
      setValor(ValorDigitado.vazio());
      setForma(null);
      setObservacao("");
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="pagina-balcao">
      <header className="topo-balcao">
        <div className="marca">
          <span className="marca-icone" aria-hidden="true">R$</span>
          <span>Gestão Financeira</span>
        </div>
        <Link className="botao-secundario" to={SessaoUsuario.estaAtiva() ? "/painel" : "/entrar"}>
          {SessaoUsuario.estaAtiva() ? "Abrir painel" : "Entrar"}
        </Link>
      </header>

      <main className="conteudo-balcao">
        <p className="data-de-hoje">Hoje, {DataDaVenda.hoje().formatarLongo()}</p>
        <h1>Registrar venda</h1>

        <form className="cartao formulario" onSubmit={registrar}>
          <label htmlFor="valor-venda">Valor da venda</label>
          <CampoDeValor id="valor-venda" valor={valor} onChange={setValor} grande autoFocus />

          <span className="rotulo">Forma de pagamento</span>
          <SeletorFormaDePagamento selecionada={forma} onSelecionar={setForma} />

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
          {ultima && !erro && (
            <Aviso tipo="sucesso">
              Venda de <strong>{new Dinheiro(ultima.valor).formatar()}</strong> ({ultima.formaPagamentoNome}) registrada.
            </Aviso>
          )}

          <button type="submit" className="botao-primario botao-grande" disabled={!podeEnviar}>
            {enviando ? "Registrando..." : "Registrar venda"}
          </button>
        </form>

        {lancadasAgora.length > 0 && (
          <section className="cartao">
            <h2 className="titulo-secao">Registradas agora neste aparelho</h2>
            <ul className="lista-simples">
              {lancadasAgora.map((venda) => (
                <li key={venda.id}>
                  <span className="com-icone">
                    <IconeFormaDePagamento forma={venda.formaPagamento} tamanho={18} />
                    {DataDaVenda.hora(venda.criadoEm)} · {venda.formaPagamentoNome}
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
