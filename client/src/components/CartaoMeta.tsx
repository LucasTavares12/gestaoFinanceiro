import { useState } from "react";
import { Dinheiro } from "../models/Dinheiro";
import { MesReferencia } from "../models/MesReferencia";
import { ValorDigitado } from "../models/ValorDigitado";
import { MetaService } from "../services/MetaService";
import type { MetaDTO } from "../services/types";
import { Aviso } from "./Aviso";
import { CampoDeValor } from "./CampoDeValor";
import { IconeAlvo } from "./Icones";
import { Modal } from "./Modal";

const metaService = new MetaService();

interface Props {
  /** Mês do dashboard (AAAA-MM). */
  mes: string;
  meta: MetaDTO | null;
  /** Só o master define ou altera a meta. */
  podeEditar: boolean;
  onAlterada: () => void;
}

/**
 * Meta de vendas do mês: barra de progresso, quanto falta e quanto vender por dia
 * para bater a meta. Sem meta, o master vê um convite para definir uma.
 */
export function CartaoMeta({ mes, meta, podeEditar, onAlterada }: Props) {
  const [editando, setEditando] = useState(false);
  const nomeDoMes = new MesReferencia(mes).nomeDoMes();

  if (!meta && !podeEditar) {
    return null;
  }

  const editor = editando && (
    <ModalMeta
      mes={mes}
      meta={meta}
      onFechar={() => setEditando(false)}
      onSalvo={() => {
        setEditando(false);
        onAlterada();
      }}
    />
  );

  if (!meta) {
    return (
      <section className="cartao cartao-meta cartao-meta-vazia">
        <span className="indicador-icone" aria-hidden="true">
          <IconeAlvo />
        </span>
        <div>
          <h2 className="titulo-secao">Meta de {nomeDoMes}</h2>
          <p className="texto-secundario texto-pequeno">
            Defina quanto a loja quer vender no mês e acompanhe aqui quanto falta e quanto vender por dia.
          </p>
        </div>
        <button type="button" className="botao-primario botao-compacto" onClick={() => setEditando(true)}>
          Definir meta
        </button>
        {editor}
      </section>
    );
  }

  const largura = Math.min(meta.percentual, 100);

  return (
    <section className={meta.atingida ? "cartao cartao-meta meta-atingida" : "cartao cartao-meta"}>
      <div className="cabecalho-secao">
        <h2 className="titulo-secao com-icone">
          <span className="indicador-icone" aria-hidden="true">
            <IconeAlvo />
          </span>
          Meta de {nomeDoMes}
        </h2>
        {podeEditar && (
          <button type="button" className="botao-texto" onClick={() => setEditando(true)}>
            Alterar meta
          </button>
        )}
      </div>

      <p className="meta-valores">
        <strong>{new Dinheiro(meta.vendido).formatar()}</strong>
        <span className="texto-secundario"> de {new Dinheiro(meta.valor).formatar()}</span>
      </p>

      <div
        className="meta-trilho"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(largura)}
        aria-label={`Meta: ${meta.percentual.toLocaleString("pt-BR")}% atingida`}
      >
        <span className="meta-barra" style={{ width: `${largura}%` }} />
      </div>

      <p className="meta-situacao">
        <strong>{meta.percentual.toLocaleString("pt-BR")}%</strong>
        {meta.atingida ? (
          <span> · Meta batida! {meta.vendido > meta.valor && `Passou ${new Dinheiro(meta.vendido - meta.valor).formatar()}.`}</span>
        ) : meta.diasRestantes > 0 ? (
          <span className="texto-secundario">
            {" "}
            · Faltam {new Dinheiro(meta.falta).formatar()}: vender {new Dinheiro(meta.porDia).formatar()} por dia nos{" "}
            {meta.diasRestantes} {meta.diasRestantes === 1 ? "dia que resta" : "dias que restam"} (contando hoje)
          </span>
        ) : (
          <span className="texto-secundario"> · Faltaram {new Dinheiro(meta.falta).formatar()}</span>
        )}
      </p>
      {editor}
    </section>
  );
}

function ModalMeta({
  mes,
  meta,
  onFechar,
  onSalvo,
}: {
  mes: string;
  meta: MetaDTO | null;
  onFechar: () => void;
  onSalvo: () => void;
}) {
  const [valor, setValor] = useState(meta ? ValorDigitado.deValor(meta.valor) : ValorDigitado.vazio());
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function executar(acao: () => Promise<unknown>) {
    setSalvando(true);
    setErro("");
    try {
      await acao();
      onSalvo();
    } catch (e) {
      setErro((e as Error).message);
      setSalvando(false);
    }
  }

  return (
    <Modal titulo={`Meta de ${new MesReferencia(mes).formatar()}`} onFechar={onFechar}>
      <form
        className="formulario"
        onSubmit={(evento) => {
          evento.preventDefault();
          executar(() => metaService.definir(mes, valor.getValor()));
        }}
      >
        <label htmlFor="valor-meta">Quanto a loja quer vender no mês</label>
        <CampoDeValor id="valor-meta" valor={valor} onChange={setValor} autoFocus />
        {erro && <Aviso tipo="erro">{erro}</Aviso>}
        <div className="botoes">
          {meta && (
            <button
              type="button"
              className="botao-texto perigo"
              disabled={salvando}
              onClick={() => executar(() => metaService.remover(mes))}
            >
              Tirar meta
            </button>
          )}
          <button type="button" className="botao-secundario" onClick={onFechar}>
            Cancelar
          </button>
          <button type="submit" className="botao-primario" disabled={salvando || !valor.estaPreenchido()}>
            {salvando ? "Salvando..." : "Salvar meta"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
