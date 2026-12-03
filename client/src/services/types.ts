/** Formatos de dados que a API devolve (espelham os `toJSON` do server). */

export type CodigoFormaDePagamento = "DINHEIRO" | "PIX" | "CARTAO_DEBITO" | "CARTAO_CREDITO";
export type CodigoPerfil = "MASTER" | "GERENTE";
/** O troco só é devolvido em dinheiro ou em Pix. */
export type CodigoFormaDoTroco = "DINHEIRO" | "PIX";

export type CodigoBandeira = "VISA" | "MASTERCARD" | "ELO" | "HIPERCARD" | "AMEX";

/** Como foi a cobrança no cartão de crédito (o valor da venda continua sendo `VendaDTO.valor`). */
export interface CreditoDTO {
  bandeira: CodigoBandeira;
  bandeiraNome: string;
  parcelas: number;
  /** Quanto a maquininha cobrou: valor da venda + taxa repassada ao cliente. */
  valorCobrado: number;
  valorParcela: number;
}

/** O que o balcão envia: o servidor calcula o valor cobrado com as taxas cadastradas. */
export interface NovoCreditoDTO {
  bandeira: CodigoBandeira;
  parcelas: number;
}

/** Taxas de uma bandeira no crédito, em %: `taxas[0]` = 1x (à vista), `taxas[1]` = 2x... */
export interface TaxasDaBandeiraDTO {
  codigo: CodigoBandeira;
  nome: string;
  taxas: number[];
}

/** Como o balcão trata o crédito: se simula as parcelas e as taxas de cada bandeira. */
export interface TaxasDoCreditoDTO {
  /** Desligada: a venda no crédito leva só valor e forma, sem simular. */
  simulacaoAtiva: boolean;
  /** false enquanto o master não salvou as taxas da loja (estão as de exemplo). */
  configurada: boolean;
  maximoDeParcelas: number;
  bandeiras: TaxasDaBandeiraDTO[];
}

/** Troco devolvido numa venda paga em dinheiro (saída de caixa). */
export interface TrocoDTO {
  valor: number;
  forma: CodigoFormaDoTroco;
  formaNome: string;
}

export interface NovoTrocoDTO {
  valor: number;
  forma: CodigoFormaDoTroco;
}

export interface VendaDTO {
  id: number;
  data: string;
  /** Valor da venda (a soma dos produtos). */
  valor: number;
  /** Quanto o cliente entregou: valor da venda + troco. */
  valorRecebido: number;
  formaPagamento: CodigoFormaDePagamento;
  formaPagamentoNome: string;
  observacao: string | null;
  /** `null` quando não precisou de troco (ou a venda não foi em dinheiro). */
  troco: TrocoDTO | null;
  /** Bandeira e parcelas, quando foi no cartão de crédito e o parcelamento foi informado. */
  credito: CreditoDTO | null;
  criadoEm: string;
  /** Só na resposta de quem acabou de registrar no balcão: código para desfazer e até quando vale. */
  desfazer?: { codigo: string; ate: string };
}

export interface NovaVendaDTO {
  valor: number;
  formaPagamento: CodigoFormaDePagamento;
  observacao: string;
  troco: NovoTrocoDTO | null;
  credito: NovoCreditoDTO | null;
}

export interface TotalPorFormaDTO {
  codigo: CodigoFormaDePagamento;
  nome: string;
  quantidade: number;
  total: number;
  percentual: number;
}

export interface ResumoDTO {
  /** Total vendido (soma dos valores das vendas) = total recebido − troco. */
  total: number;
  totalRecebido: number;
  quantidade: number;
  ticketMedio: number;
  porFormaDePagamento: TotalPorFormaDTO[];
  /** Saídas de troco (descontadas do total recebido). */
  troco: {
    total: number;
    quantidade: number;
    porForma: { codigo: CodigoFormaDoTroco; nome: string; quantidade: number; total: number }[];
  };
}

export interface RelatorioDiarioDTO {
  data: string;
  resumo: ResumoDTO;
  vendas: VendaDTO[];
}

export interface DiaDoMesDTO {
  data: string;
  futuro: boolean;
  resumo: ResumoDTO;
}

export interface RelatorioMensalDTO {
  mes: string;
  resumo: ResumoDTO;
  dias: DiaDoMesDTO[];
  melhorDia: { data: string; total: number } | null;
  mesAnterior: { mes: string; total: number; quantidade: number };
  variacaoPercentual: number | null;
}

/** Vendas dos últimos `dias` dias (de `inicio` a `fim`), das mais novas para as mais antigas. */
export interface HistoricoDTO {
  inicio: string;
  fim: string;
  dias: number;
  resumo: ResumoDTO;
  vendas: VendaDTO[];
}

/** Progresso da meta do mês (calculado no servidor). */
export interface MetaDTO {
  mes: string;
  valor: number;
  vendido: number;
  percentual: number;
  falta: number;
  atingida: boolean;
  diasRestantes: number;
  porDia: number;
}

/** O dashboard mostra só o mês atual (e a meta, se o master definiu uma). */
export interface DashboardDTO {
  mes: RelatorioMensalDTO;
  meta: MetaDTO | null;
}

export interface UsuarioDTO {
  id: number;
  nome: string;
  email: string;
  perfil: CodigoPerfil;
  perfilNome: string;
  criadoEm: string;
}

/** Logo (data URL ou null) e as três cores principais, no formato "#rrggbb". */
export interface PersonalizacaoDTO {
  corFundo: string;
  corTexto: string;
  corDestaque: string;
  logo: string | null;
}

export interface NovoUsuarioDTO {
  nome: string;
  email: string;
  senha: string;
  perfil: CodigoPerfil;
}
