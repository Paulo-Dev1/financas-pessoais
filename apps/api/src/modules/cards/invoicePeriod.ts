function isoDay(year: number, monthIndex: number, day: number): string {
  const monthEnd = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(Math.min(day, monthEnd)).padStart(2, '0')}`;
}

// O dia de fechamento é inclusivo; compras depois dele entram no ciclo seguinte.
export function invoicePeriodForPurchase(purchaseDate: string, closingDay: number): { periodStart: string; periodEnd: string } {
  const [year, month, day] = purchaseDate.split('-').map(Number) as [number, number, number];
  let endYear = year;
  let endMonth = month - 1;
  const closeThisMonth = isoDay(year, endMonth, closingDay);
  if (purchaseDate > closeThisMonth) {
    endMonth += 1;
    if (endMonth === 12) { endMonth = 0; endYear += 1; }
  }
  const end = isoDay(endYear, endMonth, closingDay);
  let previousMonth = endMonth - 1;
  let startYear = endYear;
  if (previousMonth < 0) { previousMonth = 11; startYear -= 1; }
  const previousClose = isoDay(startYear, previousMonth, closingDay);
  const previousDate = new Date(`${previousClose}T00:00:00Z`);
  previousDate.setUTCDate(previousDate.getUTCDate() + 1);
  return { periodStart: previousDate.toISOString().slice(0, 10), periodEnd: end };
}

export function invoiceDueDate(periodEnd: string, dueDay: number): string {
  const [year, month] = periodEnd.split('-').map(Number) as [number, number];
  let dueYear = year;
  let dueMonth = month;
  if (dueDay <= Number(periodEnd.slice(-2))) { dueMonth += 1; if (dueMonth === 13) { dueMonth = 1; dueYear += 1; } }
  return isoDay(dueYear, dueMonth - 1, dueDay);
}
