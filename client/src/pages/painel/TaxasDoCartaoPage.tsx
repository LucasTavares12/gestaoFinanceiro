import { useCallback, useState } from "react";
import { Navigate } from "react-router-dom";
import { Aviso } from "../../components/Aviso";
import { useRequisicao } from "../../hooks/useRequisicao";
import { Dinheiro } from "../../models/Dinheiro";
import { PagamentoNoCredito } from "../../models/PagamentoNoCredito";
import { SessaoUsuario } from "../../services/SessaoUsuario";
import { TaxaService } from "../../services/TaxaService";
import type { CodigoBandeira, TaxasDoCreditoDTO } from "../../services/types";

const taxaService = new TaxaService();

/** Valor usado no exemplo embaixo da tabela. */
const VALOR_DE_EXEMPLO = 100;

/** As taxas como texto, para a pessoa poder digitar "4,5" sem o campo brigar com ela. */
type Rascunho = Record<CodigoBandeira, string[]>;

function paraRascunho(dados: TaxasDoCreditoDTO): Rascunho {
  return Object.fromEntries(
    dados.bandeiras.map((b) => [b.codigo, b.taxas.map((t) => String(t).replace(".", ","))])
  ) as Rascunho;
}

function lerTaxa(texto: string): number | null {
  const numero = Number(texto.trim().replace(",", "."));
  return texto.trim() !== "" && Number.isFinite(numero) && numero >= 0 && numero <= 50 ? numero : null;
}

/**
 * Taxas do cartão no crédito (só master).
 *  - Botão "Simular parcelas no balcão": desligado, a venda no crédito é registrada só com o
 *    valor e a forma; ligado, o balcão mostra as parcelas de à vista até 10x com as taxas.
 *  - Tabela com a taxa de cada bandeira e número de parcelas, como aparece na maquininha.
 */
export function TaxasDoCartaoPage() {
  const buscar = useCallback(() => taxaService.buscar(), []);
  const { dados: carregados, erro: erroAoCarregar } = useRequisicao(buscar);
  // Depois de salvar ou ligar/desligar, o servidor devolve a configuração nova: ela vale no lugar da carregada.
  const [atualizados, setAtualizados] = useState<TaxasDoCreditoDTO | null>(null);
  const dados = atualizados ?? carregados;

  const [rascunho, setRascunho] = useState<Rascunho | null>(null);
  const [mensagem, setMensagem] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [alternando, setAlternando] = useState(false);

  if (!SessaoUsuario.ehMaster()) {
    return <Navigate to="/painel" replace />;
  }

  if (!dados) {
    return erroAoCarregar ? <Aviso tipo="erro">{erroAoCarregar}</Aviso> : <p className="vazio">Carregando...</p>;
  }

  const original = paraRascunho(dados);
  const formulario = rascunho ?? original;
  const bandeiras = dados.bandeiras;
  const parcelas = Array.from({ length: dados.maximoDeParcelas }, (_, i) => i + 1);
  const invalidas = Object.values(formulario).some((taxas) => taxas.some((t) => lerTaxa(t) === null));
  const alterado = JSON.stringify(formulario) !== JSON.stringify(original);

  function alterarTaxa(codigo: CodigoBandeira, indice: number, texto: string) {
    setRascunho({ ...formulario, [codigo]: formulario[codigo].map((t, i) => (i === indice ? texto : t)) });
    setMensagem(null);
  }

  /** Muitas maquininhas cobram igual em todas as bandeiras: copia a primeira coluna para as outras. */
  function copiarPrimeiraParaTodas() {
    const primeira = formulario[bandeiras[0].codigo];
    setRascunho(Object.fromEntries(bandeiras.map((b) => [b.codigo, [...primeira]])) as Rascunho);
    setMensagem(null);
  }

  async function salvar(evento: React.FormEvent) {
    evento.preventDefault();
    if (invalidas) {
      return;
    }
    setSalvando(true);
    setMensagem(null);
    try {
      setAtualizados(
        await taxaService.salvarTaxas(
          bandeiras.map((b) => ({ codigo: b.codigo, taxas: formulario[b.codigo].map((t) => lerTaxa(t) as number) }))
        )
      );
      setRascunho(null);
      setMensagem({ tipo: "sucesso", texto: "Taxas salvas." });
    } catch (e) {
      setMensagem({ tipo: "erro", texto: (e as Error).message });
    } finally {
      setSalvando(false);
    }
  }

  /** Liga ou desliga a simulação no balcão. Não mexe nas taxas que estão sendo editadas. */
  async function alternarSimulacao() {
    if (!dados) {
      return;
    }
    const ativa = !dados.simulacaoAtiva;
    setAlternando(true);
    setMensagem(null);
    try {
      setAtualizados(await taxaService.definirSimulacao(ativa));
      setMensagem({
        tipo: "sucesso",
        texto: ativa
          ? "Simulação ligada: no crédito, o balcão mostra as parcelas com as taxas."
          : "Simulação desligada: no crédito, o balcão registra só o valor da venda e a forma de pagamento.",
      });
    } catch (e) {
      setMensagem({ tipo: "erro", texto: (e as Error).message });
    } finally {
      setAlternando(false);
    }
  }

  const exemplo = lerTaxa(formulario[bandeiras[0].codigo][2] ?? "");
  const opcaoExemplo = exemplo !== null ? PagamentoNoCredito.opcao(VALOR_DE_EXEMPLO, exemplo, 3) : null;

  return (
    <form className="pilha" onSubmit={salvar}>
      <div className="cabecalho-pagina">
        <div>
          <h1>Taxas do cartão</h1>
          <p className="texto-secundario">
            Taxas do crédito em %, por bandeira e número de parcelas, como aparecem na maquininha. Com a simulação
            ligada, o balcão usa estas taxas para mostrar as parcelas na hora, de à vista até {dados.maximoDeParcelas}x.
          </p>
        </div>
      </div>

      {mensagem && <Aviso tipo={mensagem.tipo}>{mensagem.texto}</Aviso>}

      <section className="cartao linha-interruptor">
        <div>
          <h2 className="titulo-secao" id="simulacao-titulo">
            Simular parcelas no balcão
          </h2>
          <p className="texto-secundario texto-pequeno" id="simulacao-descricao">
            {dados.simulacaoAtiva
              ? "Ligada: ao escolher cartão de crédito, o balcão mostra as parcelas de à vista até 10x já com a taxa, e a venda guarda a bandeira e as parcelas."
              : "Desligada: ao escolher cartão de crédito, o balcão registra só o valor da venda e a forma de pagamento, sem simular. Ligue quando as taxas estiverem preenchidas."}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={dados.simulacaoAtiva}
          aria-labelledby="simulacao-titulo"
          aria-describedby="simulacao-descricao"
          className={dados.simulacaoAtiva ? "interruptor ligado" : "interruptor"}
          disabled={alternando}
          onClick={alternarSimulacao}
        >
          <span className="interruptor-bolinha" aria-hidden="true" />
          <span className="interruptor-texto">{dados.simulacaoAtiva ? "Ligada" : "Desligada"}</span>
        </button>
      </section>

      {dados.simulacaoAtiva && !dados.configurada && (
        <Aviso tipo="erro">
          A simulação está ligada, mas as taxas ainda são de exemplo. Preencha as taxas que aparecem na maquininha e
          salve, ou desligue a simulação.
        </Aviso>
      )}

      <section className="cartao">
        <h2 className="titulo-secao">
          Taxas no crédito (%){" "}
          {!dados.configurada && <span className="etiqueta">de exemplo, ainda não salvas</span>}
        </h2>
        <div className="tabela-rolagem">
          <table className="tabela tabela-taxas">
            <thead>
              <tr>
                <th>Parcelas</th>
                {bandeiras.map((b) => (
                  <th key={b.codigo} className="numero">
                    {b.nome}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {parcelas.map((n, indice) => (
                <tr key={n}>
                  <th scope="row">{n === 1 ? "À vista (1x)" : `${n}x`}</th>
                  {bandeiras.map((b) => {
                    const texto = formulario[b.codigo][indice];
                    return (
                      <td key={b.codigo} className="numero">
                        <span className="campo-taxa">
                          <input
                            type="text"
                            inputMode="decimal"
                            value={texto}
                            aria-label={`Taxa ${b.nome} ${n}x`}
                            aria-invalid={lerTaxa(texto) === null}
                            onChange={(e) => alterarTaxa(b.codigo, indice, e.target.value)}
                          />
                          %
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {invalidas && (
          <div className="margem-topo">
            <Aviso tipo="erro">Cada taxa precisa ser um número de 0 a 50 (ex: 4,99).</Aviso>
          </div>
        )}
        {opcaoExemplo && exemplo !== null && (
          <p className="texto-secundario texto-pequeno margem-topo">
            Exemplo: venda de {new Dinheiro(VALOR_DE_EXEMPLO).formatar()} no {bandeiras[0].nome} em 3x com taxa de{" "}
            {String(exemplo).replace(".", ",")}% → o cliente paga {new Dinheiro(opcaoExemplo.valorCobrado).formatar()} (3x
            de {new Dinheiro(opcaoExemplo.valorParcela).formatar()}) e, depois da taxa, a loja recebe os{" "}
            {new Dinheiro(VALOR_DE_EXEMPLO).formatar()} da venda.
          </p>
        )}
      </section>

      <div className="botoes barra-salvar">
        <button type="button" className="botao-texto" onClick={copiarPrimeiraParaTodas}>
          Usar as taxas da {bandeiras[0].nome} em todas
        </button>
        <button
          type="button"
          className="botao-secundario"
          disabled={!alterado || salvando}
          onClick={() => {
            setRascunho(null);
            setMensagem(null);
          }}
        >
          Descartar alterações
        </button>
        <button type="submit" className="botao-primario" disabled={(!alterado && dados.configurada) || invalidas || salvando}>
          {salvando ? "Salvando..." : "Salvar taxas"}
        </button>
      </div>
    </form>
  );
}
