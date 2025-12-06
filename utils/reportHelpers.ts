import { ReportItem, ReportFilters } from "@/types/reports";

export function formatReportDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return "N/A";
  }
}

export function getOperationTypeName(
  operationType?: string | { id: string; name: string } | null
): string {
  if (typeof operationType === "object" && operationType !== null) {
    return operationType.name;
  }
  return (operationType as string) || "N/A";
}

export function getReportRowValues(item: ReportItem) {
  return {
    title: item.property?.title || "N/A",
    propertyTypeName: item.property?.propertyType?.name || "N/A",
    operationTypeName: getOperationTypeName(item.property?.operationType),
    provinceName:
      item.property?.province?.name || item.property?.city || "N/A",
    userName: item.user?.fullName || "N/A",
    totalPrice: Number(item.totalPrice || 0).toLocaleString("es-BO"),
    rating: item.property?.averageRating
      ? item.property.averageRating.toFixed(1)
      : "N/A",
    startDate: formatReportDate(item.startDate),
    finishDate: formatReportDate(item.finishDate),
  };
}

export function filterReports(
  reports: ReportItem[],
  filters: ReportFilters
): ReportItem[] {
  return reports.filter((report) => {
    if (filters.propertyType.length > 0) {
      const propertyTypeName = report.property?.propertyType?.name;
      if (
        !propertyTypeName ||
        !filters.propertyType.includes(propertyTypeName)
      ) {
        return false;
      }
    }

    if (filters.operationType.length > 0) {
      const operationTypeName = getOperationTypeName(
        report.property?.operationType
      );
      if (
        operationTypeName === "N/A" ||
        !filters.operationType.includes(operationTypeName)
      ) {
        return false;
      }
    }

    if (filters.province.length > 0) {
      const provinceName =
        report.property?.province?.name || report.property?.city;
      if (!provinceName || !filters.province.includes(provinceName)) {
        return false;
      }
    }

    return true;
  });
}
