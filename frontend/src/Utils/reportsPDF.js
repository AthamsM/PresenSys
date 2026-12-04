import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatDate } from "./formatDate";

export function reportsPDF(
  dataList,
  options = {},
  fileName = "relatorio_faltas.pdf"
) {
  if (!dataList || dataList.length === 0) {
    return;
  }

  const { startDate = "", endDate = "", grade = "", className = "" } = options;

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 14;

  // Cabeçalho do documento
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(21, 93, 221);
  doc.text("PresenSys — Relatório de Faltas", marginX, 18);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);

  const periodText =
    startDate && endDate
      ? `${formatDate(startDate)} até ${formatDate(endDate)}`
      : "Não informado";
  const gradeText = grade || "Todas";
  const classText = className || "Todas";
  const generatedAt = new Date().toLocaleString("pt-BR");

  doc.text(
    `Período: ${periodText}   |   Série: ${gradeText}   |   Turma: ${classText}`,
    marginX,
    25
  );
  doc.text(`Gerado em: ${generatedAt}`, marginX, 30);

  // Resumo agregado
  const totalStudents = dataList.length;
  const totalFouls = dataList.reduce(
    (acc, item) => acc + Number(item.foul || 0),
    0
  );
  const totalExcused = dataList.reduce(
    (acc, item) => acc + Number(item.excusedAbsence || 0),
    0
  );

  doc.setDrawColor(209, 213, 220);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(marginX, 34, pageWidth - marginX * 2, 10, 2, 2, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(38, 50, 56);
  doc.text(
    `Alunos: ${totalStudents}     |     Total de faltas: ${totalFouls}     |     Justificadas: ${totalExcused}`,
    marginX + 4,
    40.5
  );

  const rows = dataList.map((item) => [
    item.name || "-",
    item.registration || "-",
    item.grade || "-",
    item.class || "-",
    String(item.foul ?? 0),
    String(item.excusedAbsence ?? 0),
  ]);

  autoTable(doc, {
    startY: 48,
    margin: { left: marginX, right: marginX, bottom: 16 },
    head: [["Aluno", "Matrícula", "Série", "Turma", "Faltas", "Justificadas"]],
    body: rows,
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: 9,
      textColor: [38, 50, 56],
      cellPadding: 2.8,
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [21, 93, 221],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      halign: "center",
    },
    alternateRowStyles: {
      fillColor: [249, 251, 252],
    },
    columnStyles: {
      0: { halign: "left" },
      1: { halign: "center", cellWidth: 26 },
      2: { halign: "center", cellWidth: 22 },
      3: { halign: "center", cellWidth: 16 },
      4: { halign: "center", cellWidth: 18 },
      5: { halign: "center", cellWidth: 24 },
    },
  });

  // Rodapé com numeração de páginas
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(148, 163, 184);
    doc.text("PresenSys", marginX, pageHeight - 8);
    doc.text(
      `Página ${i} de ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 8,
      { align: "right" }
    );
  }

  doc.save(fileName);
}
