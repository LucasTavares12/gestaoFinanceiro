import type { RelatorioDiarioDTO, RelatorioMensalDTO, ResumoDTO } from "../services/types";
import { DataDaVenda } from "./DataDaVenda";
import { FormaDePagamento } from "./FormaDePagamento";
import { MesReferencia } from "./MesReferencia";
import { PagamentoNoCredito } from "./PagamentoNoCredito";

export type TipoDeColuna = "texto" | "dinheiro" | "numero";
export type Celula = string | number | null;

export interface TabelaExportada {
  titulo: string;
  colunas: { titulo: string; tipo: TipoDeColuna }[];
  linhas: Celula[][];
  /** Linha de total, em negrito. */
  rodape?: Celula[];
}

/**
 * O conteúdo de um relatório para virar arquivo (Excel ou PDF), sem saber o formato:
 * título, números do resumo e as tabelas. Assim o Excel e o PDF saem sempre iguais.
 */
export class RelatorioParaExportar {
  public readonly titulo: string;
  public readonly subtitulo: string;
  public readonly nomeDoArquivo: string;
  public readonly resumo: [string, string][];
  public readonly tabelas: TabelaExportada[];

  private constructor(
    titulo: string,
    subtitulo: string,
    nomeDoArquivo: string,
    resumo: [string, string][],
    tabelas: TabelaExportada[]
  ) {
    this.titulo = titulo;
    this.subtitulo = subtitulo;
    this.nomeDoArquivo = nomeDoArquivo;
    this.resumo = resumo;
    this.tabelas = tabelas;
  }

  public static doDia(relatorio: RelatorioDiarioDTO): RelatorioParaExportar {
    const data = new DataDaVenda(relatorio.data);
    const vendas: TabelaExportada = {
      titulo: "Vendas do dia",
      colunas: [
        { titulo: "#", tipo: "numero" },
        { titulo: "Hora", tipo: "texto" },
        { titulo: "Forma de pagamento", tipo: "texto" },
        { titulo: "Observação", tipo: "texto" },
        { titulo: "Crédito (bandeira e parcelas)", tipo: "texto" },
        { titulo: "Cobrado na maquininha", tipo: "dinheiro" },
        { titulo: "Recebido", tipo: "dinheiro" },
        { titulo: "Troco", tipo: "dinheiro" },
        { titulo: "Troco em", tipo: "texto" },
        { titulo: "Valor", tipo: "dinheiro" },
      ],
      linhas: relatorio.vendas.map((venda, i) => [
        i + 1,
        DataDaVenda.hora(venda.criadoEm),
        venda.formaPagamentoNome,
        venda.observacao ?? "",
        venda.credito ? PagamentoNoCredito.descrever(venda.credito) : "",
        venda.credito?.valorCobrado ?? null,
        venda.valorRecebido,
        venda.troco?.valor ?? null,
        venda.troco?.formaNome ?? "",
        venda.valor,
      ]),
      rodape: ["Total", "", "", "", "", "", relatorio.resumo.totalRecebido, relatorio.resumo.troco.total, "", relatorio.resumo.total],
    };
    return new RelatorioParaExportar(
      "Relatório diário",
      RelatorioParaExportar.primeiraMaiuscula(data.formatarLongo()),
      `relatorio-diario-${relatorio.data}`,
      RelatorioParaExportar.numerosDoResumo(relatorio.resumo, "Total do dia"),
      [RelatorioParaExportar.porForma(relatorio.resumo), RelatorioParaExportar.contaDoCaixa(relatorio.resumo), vendas]
    );
  }

  public static doMes(relatorio: RelatorioMensalDTO): RelatorioParaExportar {
    const mes = new MesReferencia(relatorio.mes);
    const codigos = FormaDePagamento.codigos();
    const totalDaForma = (resumo: ResumoDTO, codigo: string) =>
      resumo.porFormaDePagamento.find((f) => f.codigo === codigo)?.total ?? 0;
    const dias = relatorio.dias.filter((dia) => !dia.futuro);

    const porDia: TabelaExportada = {
      titulo: "Soma de cada dia",
      colunas: [
        { titulo: "Dia", tipo: "texto" },
        { titulo: "Vendas", tipo: "numero" },
        ...codigos.map((codigo) => ({ titulo: FormaDePagamento.nomeCurto(codigo), tipo: "dinheiro" as const })),
        { titulo: "Troco", tipo: "dinheiro" },
        { titulo: "Total", tipo: "dinheiro" },
      ],
      linhas: dias.map((dia) => {
        const data = new DataDaVenda(dia.data);
        return [
          `${data.formatarCurto()} ${data.diaDaSemana()}`,
          dia.resumo.quantidade,
          ...codigos.map((codigo) => totalDaForma(dia.resumo, codigo)),
          dia.resumo.troco.total,
          dia.resumo.total,
        ];
      }),
      rodape: [
        "Total",
        relatorio.resumo.quantidade,
        ...codigos.map((codigo) => totalDaForma(relatorio.resumo, codigo)),
        relatorio.resumo.troco.total,
        relatorio.resumo.total,
      ],
    };

    const resumo = RelatorioParaExportar.numerosDoResumo(relatorio.resumo, "Total do mês");
    if (relatorio.melhorDia) {
      resumo.push([
        "Melhor dia",
        `${new DataDaVenda(relatorio.melhorDia.data).formatarCurto()} (${RelatorioParaExportar.dinheiro(relatorio.melhorDia.total)})`,
      ]);
    }
    if (relatorio.variacaoPercentual !== null) {
      const sinal = relatorio.variacaoPercentual > 0 ? "+" : "";
      resumo.push([
        `Comparado a ${new MesReferencia(relatorio.mesAnterior.mes).nomeDoMes()}`,
        `${sinal}${relatorio.variacaoPercentual.toLocaleString("pt-BR")}%`,
      ]);
    }

    return new RelatorioParaExportar(
      "Relatório mensal",
      RelatorioParaExportar.primeiraMaiuscula(mes.formatar()),
      `relatorio-mensal-${relatorio.mes}`,
      resumo,
      [RelatorioParaExportar.porForma(relatorio.resumo), RelatorioParaExportar.contaDoCaixa(relatorio.resumo), porDia]
    );
  }

  public static dinheiro(valor: number): string {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(valor);
  }

  private static numerosDoResumo(resumo: ResumoDTO, rotuloDoTotal: string): [string, string][] {
    return [
      [rotuloDoTotal, RelatorioParaExportar.dinheiro(resumo.total)],
      ["Vendas", resumo.quantidade.toLocaleString("pt-BR")],
      ["Ticket médio", RelatorioParaExportar.dinheiro(resumo.ticketMedio)],
    ];
  }

  private static porForma(resumo: ResumoDTO): TabelaExportada {
    return {
      titulo: "Por forma de pagamento",
      colunas: [
        { titulo: "Forma", tipo: "texto" },
        { titulo: "Vendas", tipo: "numero" },
        { titulo: "%", tipo: "texto" },
        { titulo: "Total", tipo: "dinheiro" },
      ],
      linhas: resumo.porFormaDePagamento.map((f) => [f.nome, f.quantidade, `${f.percentual.toLocaleString("pt-BR")}%`, f.total]),
      rodape: ["Total", resumo.quantidade, "100%", resumo.total],
    };
  }

  private static contaDoCaixa(resumo: ResumoDTO): TabelaExportada {
    // Saída negativa; sem troco fica 0 (e não "-0", que apareceria como "-R$ 0,00").
    const troco = (codigo: string) => -(resumo.troco.porForma.find((f) => f.codigo === codigo)?.total ?? 0) || 0;
    return {
      titulo: "Recebido menos troco",
      colunas: [
        { titulo: "", tipo: "texto" },
        { titulo: "Valor", tipo: "dinheiro" },
      ],
      linhas: [
        ["Total recebido", resumo.totalRecebido],
        // Hífen comum (e não o sinal "−"): a fonte padrão do PDF não tem o sinal tipográfico.
        ["- Troco em dinheiro (saiu da gaveta)", troco("DINHEIRO")],
        ["- Troco em Pix (saiu da conta)", troco("PIX")],
      ],
      rodape: ["= Total vendido", resumo.total],
    };
  }

  private static primeiraMaiuscula(texto: string): string {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
  }
}
