import { useState } from "react";
import { useRequisicao } from "../hooks/useRequisicao";
import { PagamentoEmDinheiro } from "../models/PagamentoEmDinheiro";
import { PagamentoNoCredito } from "../models/PagamentoNoCredito";
import { TaxaService } from "../services/TaxaService";
import { ValorDigitado } from "../models/ValorDigitado";
import { VendaService } from "../services/VendaService";
import type { CodigoFormaDePagamento, VendaDTO } from "../services/types";
import { Aviso } from "./Aviso";
import { CampoPagamentoEmDinheiro } from "./CampoPagamentoEmDinheiro";
import { CampoPagamentoNoCredito } from "./CampoPagamentoNoCredito";
import { CampoDeValor } from "./CampoDeValor";
import { Modal } from "./Modal";
import { SeletorFormaDePagamento } from "./SeletorFormaDePagamento";

const vendaService = new VendaService();
const taxaService = new TaxaService();
const buscarTaxas = () => taxaService.buscar();

interface Props {
  venda: VendaDTO;
  onFechar: () => void;
  onSalvo: () => void;
}

/** Corrige uma venda lançada errada (valor, forma, troco, parcelamento ou observação). Só o master usa. */
export function ModalCorrigirVenda({ venda, onFechar, onSalvo }: Props) {
  const [valor, setValor] = useState(ValorDigitado.deValor(venda.valor));
  const [forma, setForma] = useState<CodigoFormaDePagamento>(venda.formaPagamento);
  const [pagamento, setPagamento] = useState(PagamentoEmDinheiro.daVenda(venda));
  const [credito, setCredito] = useState(PagamentoNoCredito.daVenda(venda));
  const taxas = useRequisicao(buscarTaxas);
  const [observacao, setObservacao] = useState(venda.observacao ?? "");
  const [erro, setErro] = useState("");
  const [salvando, setSalvando] = useState(false);

  // Com a simulação desligada, o parcelamento já gravado na venda é mantido como estava.
  const simular = taxas.dados?.simulacaoAtiva === true;

  async function salvar(evento: React.FormEvent) {
    evento.preventDefault();
    setSalvando(true);
    setErro("");
    try {
      await vendaService.corrigir(venda.id, {
        valor: valor.getValor(),
        formaPagamento: forma,
        observacao,
        troco: pagamento.trocoParaEnvio(valor, forma),
        credito: credito.paraEnvio(forma),
      });
      onSalvo();
    } catch (e) {
      setErro((e as Error).message);
      setSalvando(false);
    }
  }

  return (
    <Modal titulo="Corrigir venda" onFechar={onFechar}>
      <form className="formulario" onSubmit={salvar}>
        <label htmlFor="corrigir-valor">Valor da venda</label>
        <CampoDeValor id="corrigir-valor" valor={valor} onChange={setValor} />

        <span className="rotulo">Forma de pagamento</span>
        <SeletorFormaDePagamento selecionada={forma} onSelecionar={setForma} />
        {forma === "DINHEIRO" && (
          <CampoPagamentoEmDinheiro
            id="corrigir-dinheiro"
            valorDaVenda={valor}
            pagamento={pagamento}
            onChange={setPagamento}
          />
        )}
        {forma === "CARTAO_CREDITO" && simular && (
          <CampoPagamentoNoCredito
            id="corrigir-credito"
            valorDaVenda={valor}
            taxas={taxas.dados ?? null}
            erroAoCarregar={taxas.erro}
            pagamento={credito}
            onChange={setCredito}
          />
        )}

        <label htmlFor="corrigir-observacao">Observação</label>
        <input
          id="corrigir-observacao"
          type="text"
          maxLength={255}
          value={observacao}
          onChange={(e) => setObservacao(e.target.value)}
        />

        {erro && <Aviso tipo="erro">{erro}</Aviso>}

        <div className="botoes">
          <button type="button" className="botao-secundario" onClick={onFechar}>
            Cancelar
          </button>
          <button type="submit" className="botao-primario" disabled={
              salvando ||
              !valor.estaPreenchido() ||
              pagamento.problema(valor, forma) !== null ||
              (simular && venda.credito !== null && credito.problema(forma) !== null)
            }
          >
            {salvando ? "Salvando..." : "Salvar correção"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
