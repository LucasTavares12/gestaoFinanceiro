import { Paleta } from "../models/Paleta";
import { RelatorioParaExportar, type Celula, type TabelaExportada } from "../models/RelatorioParaExportar";
import { Download } from "./Download";
import { TemaDoSistema } from "./TemaDoSistema";

export type FormatoDeExportacao = "excel" | "pdf";

const FORMATO_REAIS = '"R$" #,##0.00;[Red]-"R$" #,##0.00';

/**
 * Gera o arquivo do relatório no próprio aparelho (Excel .xlsx ou PDF), com as cores
 * da personalização e a logo, se houver. As bibliotecas só são baixadas na primeira
 * exportação, para não pesar o carregamento do sistema.
 */
export class ExportadorDeRelatorio {
  public static async exportar(relatorio: RelatorioParaExportar, formato: FormatoDeExportacao): Promise<void> {
    if (formato === "excel") {
      await ExportadorDeRelatorio.paraExcel(relatorio);
    } else {
      await ExportadorDeRelatorio.paraPdf(relatorio);
    }
  }

  // ---------------- Excel ----------------
  private static async paraExcel(relatorio: RelatorioParaExportar): Promise<void> {
    const { Workbook } = await import("exceljs");
    const tema = TemaDoSistema.getAtual();
    const corDestaque = tema.corDestaque.replace("#", "").toUpperCase();
    const corSobreDestaque = Paleta.de(tema).corSobreDestaque().replace("#", "").toUpperCase();

    const livro = new Workbook();
    livro.creator = "Gestão Financeira";
    livro.created = new Date();
    const planilha = livro.addWorksheet(relatorio.titulo, { views: [{ showGridLines: false }] });

    planilha.addRow([relatorio.titulo]).font = { bold: true, size: 16 };
    planilha.addRow([relatorio.subtitulo]).font = { color: { argb: "FF666666" } };
    planilha.addRow([]);
    for (const [rotulo, valor] of relatorio.resumo) {
      const linha = planilha.addRow([rotulo, valor]);
      linha.getCell(1).font = { color: { argb: "FF666666" } };
      linha.getCell(2).font = { bold: true };
    }

    for (const tabela of relatorio.tabelas) {
      planilha.addRow([]);
      planilha.addRow([tabela.titulo]).font = { bold: true, size: 12 };
      const cabecalho = planilha.addRow(tabela.colunas.map((c) => c.titulo));
      cabecalho.eachCell((celula) => {
        celula.font = { bold: true, color: { argb: `FF${corSobreDestaque}` } };
        celula.fill = { type: "pattern", pattern: "solid", fgColor: { argb: `FF${corDestaque}` } };
      });
      for (const linha of tabela.linhas) {
        ExportadorDeRelatorio.formatarLinha(planilha.addRow(linha), tabela);
      }
      if (tabela.rodape) {
        const rodape = planilha.addRow(tabela.rodape);
        ExportadorDeRelatorio.formatarLinha(rodape, tabela);
        rodape.font = { bold: true };
        rodape.eachCell((celula) => {
          celula.border = { top: { style: "thin", color: { argb: "FF999999" } } };
        });
      }
    }

    // Larguras: a maior das tabelas em cada coluna.
    const colunas = Math.max(...relatorio.tabelas.map((t) => t.colunas.length), 2);
    for (let i = 1; i <= colunas; i++) {
      const larguras = relatorio.tabelas.flatMap((t) =>
        [t.colunas[i - 1]?.titulo ?? "", ...t.linhas.map((l) => ExportadorDeRelatorio.comoTexto(l[i - 1]))].map((s) => s.length)
      );
      planilha.getColumn(i).width = Math.min(Math.max(...larguras, i <= 2 ? 16 : 10) + 3, 48);
    }

    const conteudo = await livro.xlsx.writeBuffer();
    Download.salvar(
      new Blob([conteudo], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
      `${relatorio.nomeDoArquivo}.xlsx`
    );
  }

  private static formatarLinha(linha: import("exceljs").Row, tabela: TabelaExportada): void {
    tabela.colunas.forEach((coluna, i) => {
      const celula = linha.getCell(i + 1);
      if (coluna.tipo === "dinheiro") {
        celula.numFmt = FORMATO_REAIS;
        celula.alignment = { horizontal: "right" };
      } else if (coluna.tipo === "numero") {
        celula.alignment = { horizontal: "right" };
      }
    });
  }

  // ---------------- PDF ----------------
  private static async paraPdf(relatorio: RelatorioParaExportar): Promise<void> {
    const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
    const tema = TemaDoSistema.getAtual();
    const destaque = ExportadorDeRelatorio.rgb(tema.corDestaque);
    const sobreDestaque = ExportadorDeRelatorio.rgb(Paleta.de(tema).corSobreDestaque());
    const escuro = ExportadorDeRelatorio.rgb(tema.corTexto);

    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const largura = doc.internal.pageSize.getWidth();
    const margem = 40;

    // Faixa do topo com a marca
    doc.setFillColor(...escuro);
    doc.rect(0, 0, largura, 64, "F");
    let xTexto = margem;
    if (tema.logo) {
      try {
        doc.addImage(tema.logo, margem, 14, 36, 36, undefined, "FAST");
        xTexto = margem + 46;
      } catch {
        // formato de imagem que o PDF não aceita: segue sem a logo
      }
    }
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Gestão Financeira", xTexto, 38);
    doc.setFillColor(...destaque);
    doc.rect(0, 64, largura, 4, "F");

    doc.setTextColor(...escuro);
    doc.setFontSize(20);
    doc.text(relatorio.titulo, margem, 104);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(110, 110, 110);
    doc.text(relatorio.subtitulo, margem, 122);

    // Números do resumo lado a lado
    let y = 146;
    const colunaResumo = (largura - margem * 2) / Math.min(relatorio.resumo.length, 3);
    relatorio.resumo.forEach(([rotulo, valor], i) => {
      const x = margem + (i % 3) * colunaResumo;
      const linhaY = y + Math.floor(i / 3) * 42;
      doc.setFontSize(9);
      doc.setTextColor(110, 110, 110);
      doc.text(rotulo, x, linhaY);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(...escuro);
      doc.text(valor, x, linhaY + 17);
      doc.setFont("helvetica", "normal");
    });
    y += Math.ceil(relatorio.resumo.length / 3) * 42 + 8;

    for (const tabela of relatorio.tabelas) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(...escuro);
      if (y > doc.internal.pageSize.getHeight() - 120) {
        doc.addPage();
        y = 50;
      }
      doc.text(tabela.titulo, margem, y);
      const alinhamento = Object.fromEntries(
        tabela.colunas.map((c, i) => [i, { halign: c.tipo === "texto" ? ("left" as const) : ("right" as const) }])
      );
      autoTable(doc, {
        startY: y + 8,
        margin: { left: margem, right: margem },
        head: [tabela.colunas.map((c) => c.titulo)],
        body: tabela.linhas.map((linha) => linha.map((v, i) => ExportadorDeRelatorio.paraPdfCelula(v, tabela, i))),
        foot: tabela.rodape ? [tabela.rodape.map((v, i) => ExportadorDeRelatorio.paraPdfCelula(v, tabela, i))] : undefined,
        theme: "grid",
        styles: { font: "helvetica", fontSize: 9, cellPadding: 5, lineColor: [225, 225, 225], lineWidth: 0.5 },
        headStyles: { fillColor: destaque, textColor: sobreDestaque, fontStyle: "bold" },
        footStyles: { fillColor: [245, 245, 245], textColor: escuro, fontStyle: "bold" },
        columnStyles: alinhamento,
        showFoot: "lastPage",
        // Cabeçalho e total alinhados como a coluna (números à direita).
        didParseCell: (celula) => {
          if (celula.section !== "body" && tabela.colunas[celula.column.index]?.tipo !== "texto") {
            celula.cell.styles.halign = "right";
          }
        },
      });
      y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 28;
    }

    // Rodapé de cada página
    const paginas = doc.getNumberOfPages();
    const geradoEm = new Date().toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
    for (let pagina = 1; pagina <= paginas; pagina++) {
      doc.setPage(pagina);
      doc.setFontSize(8);
      doc.setTextColor(140, 140, 140);
      const altura = doc.internal.pageSize.getHeight();
      doc.text(`Gerado em ${geradoEm} · Gestão Financeira`, margem, altura - 20);
      doc.text(`Página ${pagina} de ${paginas}`, largura - margem, altura - 20, { align: "right" });
    }

    Download.salvar(doc.output("blob"), `${relatorio.nomeDoArquivo}.pdf`);
  }

  private static paraPdfCelula(valor: Celula, tabela: TabelaExportada, indice: number): string {
    if (valor === null || valor === "") {
      return tabela.colunas[indice]?.tipo === "dinheiro" ? "—" : "";
    }
    if (typeof valor === "number" && tabela.colunas[indice]?.tipo === "dinheiro") {
      return RelatorioParaExportar.dinheiro(valor);
    }
    return String(valor);
  }

  private static comoTexto(valor: Celula | undefined): string {
    if (valor === null || valor === undefined) {
      return "";
    }
    return typeof valor === "number" ? RelatorioParaExportar.dinheiro(valor) : valor;
  }

  private static rgb(hex: string): [number, number, number] {
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
  }
}
