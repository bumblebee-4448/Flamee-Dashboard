import { filterPayments, paymentRecords, summarizePayments, type PaymentMonth, type PaymentRecord } from './paymentData';

export type Month = PaymentMonth;
export type BillingPeriod = Month | 'all';
export const periodLabel = (period: BillingPeriod) => period === 'all' ? 'Tháng 10–11/2026' : `Tháng ${period}/2026`;
export const periodDateRange = (period: BillingPeriod) => period === 'all' ? '01/10 – 30/11/2026' : period === '10' ? '01/10 – 31/10/2026' : '01/11 – 30/11/2026';
export const monthLabel = (month: Month) => `Tháng ${month}, 2026`;
export const money = (value: number) => new Intl.NumberFormat('vi-VN').format(value) + 'đ';
export const integer = (value: number) => new Intl.NumberFormat('vi-VN').format(value);

export function billingReport(month: Month, source: readonly PaymentRecord[] = paymentRecords) {
  const records = filterPayments(source, '', month, 'all');
  const summary = summarizePayments(records);
  const daily = Array.from({ length: month === '10' ? 31 : 30 }, (_, index) => {
    const day = index + 1;
    const today = records.filter((record) => Number(record.paidAt.slice(8, 10)) === day);
    const toDate = records.filter((record) => Number(record.paidAt.slice(8, 10)) <= day);
    return { day, revenue: toDate.reduce((sum, record) => sum + record.amount, 0), payments: today.length, dailyRevenue: today.reduce((sum, record) => sum + record.amount, 0) };
  });
  return {
    month, records, ...summary, revenue: summary.amount,
    counts: { basic: 0, connection: summary.connection, complete: summary.complete },
    planRevenue: {
      basic: 0,
      connection: records.filter((record) => record.planId === 'connection').reduce((sum, record) => sum + record.amount, 0),
      complete: records.filter((record) => record.planId === 'complete').reduce((sum, record) => sum + record.amount, 0),
    },
    paymentDays: daily.filter((point) => point.payments > 0).length,
    daily,
  };
}
export type BillingReport = ReturnType<typeof billingReport>;

export function billingPeriodReport(period: BillingPeriod, source: readonly PaymentRecord[] = paymentRecords) {
  const records = filterPayments(source, '', period, 'all');
  const summary = summarizePayments(records);
  return {
    period, label: periodLabel(period), dateRange: periodDateRange(period), records, ...summary, revenue: summary.amount,
    counts: { basic: 0, connection: summary.connection, complete: summary.complete },
    planRevenue: {
      basic: 0,
      connection: records.filter((record) => record.planId === 'connection').reduce((sum, record) => sum + record.amount, 0),
      complete: records.filter((record) => record.planId === 'complete').reduce((sum, record) => sum + record.amount, 0),
    },
  };
}
export type BillingPeriodReport = ReturnType<typeof billingPeriodReport>;
