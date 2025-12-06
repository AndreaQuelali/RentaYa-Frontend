import { Alert } from "react-native";
import * as Print from "expo-print";
import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { ReportItem } from "@/types/reports";
import { getReportRowValues } from "@/utils/reportHelpers";

export async function exportReportsToCsv(reports: ReportItem[]): Promise<void> {
  if (!reports.length) {
    Alert.alert("Exportar a Excel", "No hay datos para exportar.");
    return;
  }

  try {
    const currentDate = new Date().toISOString().split("T")[0];
    const fileName = `reportes_propiedades_${currentDate}.csv`;

    const header = [
      "Propiedad",
      "Tipo",
      "Modalidad",
      "Provincia",
      "Inquilino",
      "Precio Total (Bs)",
      "Rating",
      "Fecha inicio",
      "Fecha fin",
    ];

    const rows = reports.map((item) => {
      const row = getReportRowValues(item);
      return [
        row.title,
        row.propertyTypeName,
        row.operationTypeName,
        row.provinceName,
        row.userName,
        row.totalPrice,
        row.rating,
        row.startDate,
        row.finishDate,
      ]
        .map((value) => `"${String(value).replace(/"/g, '""')}"`)
        .join(",");
    });

    const csvContent = [header.join(","), ...rows].join("\n");
    const file = new FileSystem.File(FileSystem.Paths.document, fileName);
    await file.write(csvContent);

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(file.uri, {
        mimeType: "text/csv",
        dialogTitle: "Exportar reportes (Excel/CSV)",
      });
    } else {
      Alert.alert(
        "Archivo generado",
        `El archivo CSV fue generado en: ${file.uri}`
      );
    }
  } catch (error) {
    console.error("Error exportando a CSV:", error);
    Alert.alert(
      "Error",
      "Ocurrió un error al exportar a Excel/CSV. Intenta de nuevo."
    );
  }
}

export async function exportReportsToPdf(reports: ReportItem[]): Promise<void> {
  if (!reports.length) {
    Alert.alert("Exportar a PDF", "No hay datos para exportar.");
    return;
  }

  try {
    const now = new Date();
    const dateStr = now.toISOString().split("T")[0];
    const timeStr = now.toTimeString().split(" ")[0].replace(/:/g, "-");
    const fileName = `reporte-propiedades-${dateStr}_${timeStr}.pdf`;

    const rowsHtml = reports
      .map((item) => {
        const row = getReportRowValues(item);
        return `<tr>
<td>${row.title}</td>
<td>${row.propertyTypeName}</td>
<td>${row.operationTypeName}</td>
<td>${row.provinceName}</td>
<td>${row.userName}</td>
<td>Bs ${row.totalPrice}</td>
<td>${row.rating}</td>
<td>${row.startDate}</td>
<td>${row.finishDate}</td>
</tr>`;
      })
      .join("");

    const html = `
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <title>Reportes de Propiedades - ${dateStr}</title>
    <style>
      body { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; padding: 24px; }
      h1 { font-size: 20px; margin-bottom: 8px; }
      .date { font-size: 12px; color: #6b7280; margin-bottom: 16px; }
      table { width: 100%; border-collapse: collapse; font-size: 10px; }
      th, td { border: 1px solid #e5e7eb; padding: 4px 6px; text-align: left; }
      th { background-color: #f3f4f6; font-weight: 600; }
      td { word-wrap: break-word; }
    </style>
  </head>
  <body>
    <h1>Reportes de Propiedades</h1>
    <div class="date">Generado el: ${now.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })} ${now.toLocaleTimeString("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
    })}</div>
    <table>
      <thead>
        <tr>
          <th>Propiedad</th>
          <th>Tipo</th>
          <th>Modalidad</th>
          <th>Provincia</th>
          <th>Inquilino</th>
          <th>Precio Total (Bs)</th>
          <th>Rating</th>
          <th>Fecha inicio</th>
          <th>Fecha fin</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>
  </body>
</html>`;

    const { uri } = await Print.printToFileAsync({ html, base64: false });
    const canShare = await Sharing.isAvailableAsync();

    if (canShare) {
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: `Exportar reportes en PDF - ${fileName}`,
      });
    } else {
      Alert.alert("PDF generado", `El archivo PDF fue generado en: ${uri}`);
    }
  } catch (error) {
    console.error("Error exportando a PDF:", error);
    Alert.alert(
      "Error",
      "Ocurrió un error al exportar a PDF. Intenta de nuevo."
    );
  }
}

export function promptReportExport(reports: ReportItem[]): void {
  Alert.alert("Exportar Reportes", "¿Cómo deseas exportar los datos?", [
    { text: "Cancelar", style: "cancel" },
    { text: "Excel (CSV)", onPress: () => exportReportsToCsv(reports) },
    { text: "PDF", onPress: () => exportReportsToPdf(reports) },
  ]);
}
