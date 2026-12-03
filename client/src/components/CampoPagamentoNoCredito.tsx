import { Dinheiro } from "../models/Dinheiro";
import type { PagamentoNoCredito } from "../models/PagamentoNoCredito";
import type { ValorDigitado } from "../models/ValorDigitado";
import type { TaxasDoCreditoDTO } from "../services/types";

interface Props {
  id: string;
  /** Valor da venda (soma dos produtos): é sobre ele que a taxa é repassada. */
  valorDaVenda: ValorDigitado;
  /** Taxas de cada bandeira; `null` enquanto carregam. */
  taxas: TaxasDoCreditoDTO | null;
  /** Mensagem se não deu para carregar as taxas. */
  erroAoCarregar?: string;
  pagamento: PagamentoNoCredito;
  onChange: (pagamento: PagamentoNoCredito) => void;
}

/**
 * Aparece quando a forma é cartão de crédito: faz na hora a simulação que antes era feita
 * no aplicativo da maquininha. Escolhe a bandeira e aparecem as parcelas de 1x a 10x com
 * os valores já com a taxa; o cliente escolhe uma. A venda continua com o valor da venda.
 */
export function CampoPagamentoNoCredito({ id, valorDaVenda, taxas, erroAoCarregar, pagamento, onChange }: Props) {
  if (!taxas) {
    return (
      <div className="bloco-troco">
        <p className={erroAoCarregar ? "conta-troco conta-troco-erro" : "conta-troco"}>
          {erroAoCarregar ?? "Carregando as taxas do cartão..."}
        </p>
      </div>
    );
  }

  const opcoes = pagamento.simular(taxas, valorDaVenda);
  const escolhida = opcoes.find((o) => o.parcelas === pagamento.getParcelas());

  return (
    <div className="bloco-troco bloco-credito">
      <span className="rotulo" id={`${id}-bandeira`}>
        Bandeira do cartão
      </span>
      <div className="seletor-bandeira" role="radiogroup" aria-labelledby={`${id}-bandeira`}>
        {taxas.bandeiras.map(({ codigo, nome }) => (
          <button
            key={codigo}
            type="button"
            role="radio"
            aria-checked={pagamento.getBandeira() === codigo}
            className={pagamento.getBandeira() === codigo ? "opcao-forma opcao-baixa selecionada" : "opcao-forma opcao-baixa"}
            onClick={() => onChange(pagamento.comBandeira(codigo))}
          >
            {nome}
          </button>
        ))}
      </div>

      {pagamento.getBandeira() && !valorDaVenda.estaPreenchido() && (
        <p className="conta-troco">Digite o valor da venda para ver as parcelas.</p>
      )}

      {opcoes.length > 0 && (
        <>
          <span className="rotulo" id={`${id}-parcelas`}>
            Parcelas <span className="texto-secundario">(já com a taxa do cartão)</span>
          </span>
          <div className="lista-parcelas" role="radiogroup" aria-labelledby={`${id}-parcelas`}>
            {opcoes.map((opcao) => {
              const selecionada = opcao.parcelas === pagamento.getParcelas();
              return (
                <button
                  key={opcao.parcelas}
                  type="button"
                  role="radio"
                  aria-checked={selecionada}
                  className={selecionada ? "opcao-parcela selecionada" : "opcao-parcela"}
                  onClick={() => onChange(pagamento.comParcelas(opcao.parcelas))}
                >
                  <span className="opcao-parcela-vezes">{opcao.parcelas === 1 ? "À vista" : `${opcao.parcelas}x`}</span>
                  <span className="opcao-parcela-valor">
                    {opcao.parcelas === 1
                      ? new Dinheiro(opcao.valorCobrado).formatar()
                      : `${opcao.parcelas}x de ${new Dinheiro(opcao.valorParcela).formatar()}`}
                  </span>
                  <span className="opcao-parcela-total texto-secundario">
                    {opcao.parcelas === 1 ? "" : `total ${new Dinheiro(opcao.valorCobrado).formatar()}`}
                  </span>
                </button>
              );
            })}
          </div>

          {escolhida && (
            <p className="conta-troco" aria-live="polite">
              Passar na maquininha:{" "}
              <strong>{new Dinheiro(escolhida.valorCobrado).formatar()}</strong>
              {escolhida.parcelas > 1 && ` em ${escolhida.parcelas}x`}. A venda fica registrada com{" "}
              {valorDaVenda.formatar()}.
            </p>
          )}
          {!taxas.configurada && (
            <p className="texto-secundario texto-pequeno">
              Atenção: as taxas ainda são de exemplo. Peça ao responsável para cadastrar as taxas do cartão no
              painel.
            </p>
          )}
        </>
      )}
    </div>
  );
}
