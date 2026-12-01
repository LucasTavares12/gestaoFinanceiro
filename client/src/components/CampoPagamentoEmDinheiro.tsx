import { Dinheiro } from "../models/Dinheiro";
import type { PagamentoEmDinheiro } from "../models/PagamentoEmDinheiro";
import type { ValorDigitado } from "../models/ValorDigitado";
import type { CodigoFormaDoTroco } from "../services/types";
import { CampoDeValor } from "./CampoDeValor";
import { IconeFormaDePagamento } from "./Icones";

interface Props {
  id: string;
  /** Valor da venda (soma dos produtos), para calcular o troco. */
  valorDaVenda: ValorDigitado;
  pagamento: PagamentoEmDinheiro;
  onChange: (pagamento: PagamentoEmDinheiro) => void;
}

const FORMAS_DO_TROCO: { codigo: CodigoFormaDoTroco; nome: string }[] = [
  { codigo: "DINHEIRO", nome: "Dinheiro" },
  { codigo: "PIX", nome: "Pix" },
];

/**
 * Aparece quando a forma é dinheiro: quanto o cliente entregou, o troco calculado
 * (recebido − valor da venda) e se ele foi devolvido em dinheiro ou em Pix.
 * O botão "Valor certinho" é para quando o cliente entregou o valor exato.
 */
export function CampoPagamentoEmDinheiro({ id, valorDaVenda, pagamento, onChange }: Props) {
  const certinho = pagamento.ehCertinho();
  const troco = pagamento.troco(valorDaVenda);
  const problema = pagamento.problema(valorDaVenda, "DINHEIRO");
  const recebidoNaTela = pagamento.recebidoNaTela(valorDaVenda);

  return (
    <div className="bloco-troco">
      <label htmlFor={`${id}-recebido`}>
        Valor recebido <span className="texto-secundario">(o que o cliente entregou)</span>
      </label>
      <div className="recebido-linha">
        <CampoDeValor
          id={`${id}-recebido`}
          valor={recebidoNaTela}
          onChange={(valor) => onChange(pagamento.comRecebido(valor))}
        />
        <button
          type="button"
          aria-pressed={certinho}
          className={certinho ? "opcao-forma opcao-baixa selecionada" : "opcao-forma opcao-baixa"}
          onClick={() => onChange(pagamento.comCertinho(!certinho))}
          disabled={!valorDaVenda.estaPreenchido()}
        >
          Valor certinho
        </button>
      </div>

      {certinho && <p className="conta-troco">Sem troco: o cliente entregou o valor exato.</p>}

      {problema && recebidoNaTela.estaPreenchido() && (
        <p className="conta-troco conta-troco-erro" role="alert">
          {problema}
        </p>
      )}

      {!certinho && !problema && troco === 0 && (
        <p className="conta-troco">Sem troco: o valor recebido é igual ao da venda.</p>
      )}

      {!problema && troco > 0 && (
        <>
          <p className="conta-troco troco-a-devolver" aria-live="polite">
            Troco a devolver: <strong>{new Dinheiro(troco).formatar()}</strong>
          </p>
          <span className="rotulo" id={`${id}-forma`}>
            Troco devolvido em
          </span>
          <div className="seletor-duas" role="radiogroup" aria-labelledby={`${id}-forma`}>
            {FORMAS_DO_TROCO.map(({ codigo, nome }) => (
              <button
                key={codigo}
                type="button"
                role="radio"
                aria-checked={pagamento.getFormaDoTroco() === codigo}
                className={
                  pagamento.getFormaDoTroco() === codigo ? "opcao-forma opcao-baixa selecionada" : "opcao-forma opcao-baixa"
                }
                onClick={() => onChange(pagamento.comFormaDoTroco(codigo))}
              >
                <IconeFormaDePagamento forma={codigo} tamanho={20} />
                <span>{nome}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
