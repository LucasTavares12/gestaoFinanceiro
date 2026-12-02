import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Aviso } from "../../components/Aviso";
import { Marca } from "../../components/Marca";
import { ArquivoDeLogo } from "../../models/ArquivoDeLogo";
import { Paleta } from "../../models/Paleta";
import { PersonalizacaoService } from "../../services/PersonalizacaoService";
import { SessaoUsuario } from "../../services/SessaoUsuario";
import { TemaDoSistema } from "../../services/TemaDoSistema";
import type { PersonalizacaoDTO } from "../../services/types";

const personalizacaoService = new PersonalizacaoService();

type CampoDeCorDaPaleta = "corFundo" | "corTexto" | "corDestaque";

const CORES: { campo: CampoDeCorDaPaleta; nome: string; descricao: string }[] = [
  { campo: "corFundo", nome: "Cor de fundo", descricao: "Fundo das telas e dos cartões." },
  { campo: "corTexto", nome: "Cor dos textos e do menu", descricao: "Textos, menu lateral e faixa superior das telas." },
  { campo: "corDestaque", nome: "Cor de destaque", descricao: "Botões, item selecionado, gráficos e links." },
];

function mesmaPersonalizacao(a: PersonalizacaoDTO, b: PersonalizacaoDTO): boolean {
  return a.corFundo === b.corFundo && a.corTexto === b.corTexto && a.corDestaque === b.corDestaque && a.logo === b.logo;
}

/**
 * Identidade visual do sistema (só master): logo e as três cores principais.
 * As mudanças aparecem na hora, como pré-visualização neste navegador, e só passam
 * a valer para todos (balcão, login e painel) depois de salvar.
 */
export function PersonalizacaoPage() {
  const [salvo, setSalvo] = useState(TemaDoSistema.getSalvo);
  const [rascunho, setRascunho] = useState(TemaDoSistema.getSalvo);
  const [mensagem, setMensagem] = useState<{ tipo: "sucesso" | "erro"; texto: string } | null>(null);
  const [salvando, setSalvando] = useState(false);

  // Saiu da tela sem salvar: volta para a personalização salva.
  useEffect(() => () => TemaDoSistema.descartar(), []);

  if (!SessaoUsuario.ehMaster()) {
    return <Navigate to="/painel" replace />;
  }

  const paleta = Paleta.de(rascunho);
  const legivel = paleta.textoLegivel();
  const alterado = !mesmaPersonalizacao(rascunho, salvo);
  const ehPadrao = mesmaPersonalizacao(rascunho, Paleta.PADRAO);

  function alterar(mudanca: Partial<PersonalizacaoDTO>) {
    const novo = { ...rascunho, ...mudanca };
    setRascunho(novo);
    setMensagem(null);
    TemaDoSistema.previsualizar(novo);
  }

  async function escolherLogo(evento: React.ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0];
    evento.target.value = ""; // permite escolher o mesmo arquivo de novo
    if (!arquivo) {
      return;
    }
    try {
      alterar({ logo: await new ArquivoDeLogo(arquivo).paraDataUrl() });
    } catch (e) {
      setMensagem({ tipo: "erro", texto: (e as Error).message });
    }
  }

  async function salvar(evento: React.FormEvent) {
    evento.preventDefault();
    setSalvando(true);
    setMensagem(null);
    try {
      const gravado = await personalizacaoService.salvar(rascunho);
      TemaDoSistema.confirmar(gravado);
      setSalvo(gravado);
      setRascunho(gravado);
      setMensagem({ tipo: "sucesso", texto: "Personalização salva. Ela já vale em todas as telas." });
    } catch (e) {
      setMensagem({ tipo: "erro", texto: (e as Error).message });
    } finally {
      setSalvando(false);
    }
  }

  function descartar() {
    setRascunho(salvo);
    setMensagem(null);
    TemaDoSistema.descartar();
  }

  return (
    <form className="pilha" onSubmit={salvar}>
      <div className="cabecalho-pagina">
        <div>
          <h1>Personalização</h1>
          <p className="texto-secundario">
            Logo e cores do sistema. As mudanças aparecem na hora nesta tela e valem para todos depois de salvar.
          </p>
        </div>
      </div>

      {mensagem && <Aviso tipo={mensagem.tipo}>{mensagem.texto}</Aviso>}

      <div className="grade-duas">
        <section className="cartao">
          <h2 className="titulo-secao">Logo</h2>
          <div className="logo-atual">
            <div className="logo-previas">
              {/* Fundo quadriculado: mostra a logo inteira e onde ela é transparente. */}
              <div className="logo-previa">
                {rascunho.logo ? (
                  <img src={rascunho.logo} alt="Logo escolhida" />
                ) : (
                  <span className="marca-icone marca-icone-grande" aria-hidden="true">
                    R$
                  </span>
                )}
              </div>
              <div className="logo-no-menu">
                <span className="texto-secundario texto-pequeno">No menu e no topo:</span>
                <div className="logo-no-menu-barra">
                  <Marca />
                </div>
              </div>
            </div>
            <div className="pilha-pequena">
              <p className="texto-secundario texto-pequeno">
                Aparece no topo do painel, na tela do balcão e no login. Prefira uma imagem com fundo transparente
                (PNG ou SVG).
              </p>
              <div className="botoes-esquerda">
                <label className="botao-secundario">
                  {rascunho.logo ? "Trocar logo" : "Escolher imagem"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
                    className="escondido"
                    onChange={escolherLogo}
                  />
                </label>
                {rascunho.logo && (
                  <button type="button" className="botao-texto perigo" onClick={() => alterar({ logo: null })}>
                    Remover logo
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="cartao">
          <h2 className="titulo-secao">Cores principais</h2>
          <div className="lista-cores">
            {CORES.map(({ campo, nome, descricao }) => (
              <CampoDeCor
                key={campo}
                id={`cor-${campo}`}
                nome={nome}
                descricao={descricao}
                valor={rascunho[campo]}
                onChange={(cor) => alterar({ [campo]: cor })}
              />
            ))}
          </div>
          {!legivel && (
            <div className="margem-topo">
              <Aviso tipo="erro">
                A cor dos textos está muito parecida com a cor de fundo: os textos ficariam difíceis de ler. Escolha
                cores com mais contraste para poder salvar.
              </Aviso>
            </div>
          )}
        </section>
      </div>

      <section className="cartao">
        <h2 className="titulo-secao">Como fica</h2>
        <div className="amostra-tema">
          <button type="button" className="botao-primario" tabIndex={-1}>
            Registrar venda
          </button>
          <button type="button" className="botao-secundario" tabIndex={-1}>
            Botão secundário
          </button>
          <span className="etiqueta">Master</span>
          <span className="texto-secundario">Texto secundário</span>
          <span className="botao-texto">Link</span>
        </div>
      </section>

      <div className="botoes barra-salvar">
        <button
          type="button"
          className="botao-texto"
          disabled={ehPadrao}
          onClick={() => alterar(Paleta.PADRAO)}
          title="Branco, preto e laranja, sem logo"
        >
          Restaurar padrão
        </button>
        <button type="button" className="botao-secundario" disabled={!alterado || salvando} onClick={descartar}>
          Descartar alterações
        </button>
        <button type="submit" className="botao-primario" disabled={!alterado || !legivel || salvando}>
          {salvando ? "Salvando..." : "Salvar personalização"}
        </button>
      </div>
    </form>
  );
}

interface PropsCampoDeCor {
  id: string;
  nome: string;
  descricao: string;
  valor: string;
  onChange: (cor: string) => void;
}

/** Seletor de cor do navegador + campo para digitar o código (#RRGGBB). */
function CampoDeCor({ id, nome, descricao, valor, onChange }: PropsCampoDeCor) {
  const [texto, setTexto] = useState(valor);
  const [valorAnterior, setValorAnterior] = useState(valor);

  // A cor mudou por fora (seletor, "restaurar padrão", "descartar"): atualiza o texto digitado.
  if (valor !== valorAnterior) {
    setValorAnterior(valor);
    setTexto(valor);
  }

  function digitar(novoTexto: string) {
    const comCerquilha = novoTexto.startsWith("#") ? novoTexto : `#${novoTexto}`;
    setTexto(novoTexto);
    if (Paleta.ehHexValido(comCerquilha)) {
      onChange(comCerquilha.toLowerCase());
    }
  }

  return (
    <div className="campo-cor">
      <input
        id={id}
        type="color"
        value={valor}
        onChange={(e) => onChange(e.target.value.toLowerCase())}
        aria-describedby={`${id}-descricao`}
      />
      <div className="campo-cor-textos">
        <label htmlFor={id}>{nome}</label>
        <span id={`${id}-descricao`} className="texto-secundario texto-pequeno">
          {descricao}
        </span>
      </div>
      <input
        type="text"
        className="campo-cor-codigo"
        value={texto}
        maxLength={7}
        spellCheck={false}
        aria-label={`${nome} (código)`}
        onChange={(e) => digitar(e.target.value.trim())}
        onBlur={() => setTexto(valor)}
      />
    </div>
  );
}
