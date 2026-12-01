/** Formatos de dados que a API devolve (espelham os `toJSON` do server). */

export type CodigoFormaDePagamento = "DINHEIRO" | "PIX" | "CARTAO_DEBITO" | "CARTAO_CREDITO";
export type CodigoPerfil = "MASTER" | "GERENTE";

export interface VendaDTO {
  id: number;
  data: string;
  valor: number;
  formaPagamento: CodigoFormaDePagamento;
  formaPagamentoNome: string;
  observacao: string | null;
  criadoEm: string;
}

export interface NovaVendaDTO {
  valor: number;
  formaPagamento: CodigoFormaDePagamento;
  observacao: string;
}

export interface TotalPorFormaDTO {
  codigo: CodigoFormaDePagamento;
  nome: string;
  quantidade: number;
  total: number;
  percentual: number;
}

export interface ResumoDTO {
  total: number;
  quantidade: number;
  ticketMedio: number;
  porFormaDePagamento: TotalPorFormaDTO[];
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

export interface DashboardDTO {
  hoje: RelatorioDiarioDTO;
  mes: RelatorioMensalDTO;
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
