import { useEffect, useId, useState } from 'react';
import { LayoutGroup, motion } from 'motion/react';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { NumberTicker } from '../components/magicui/number-ticker';
import { Button } from '../components/ui/button';
import { billingPeriodReport, billingReport, integer, money, type BillingReport, type BillingPeriod, type BillingPeriodReport } from './billingAnalytics';
import { useContentTransition } from '../components/dashboard-motion';
import { paymentPlanNames } from './paymentData';
import { ReportPanel } from './ReportPanel';
import RevenueAreaChart from './RevenueAreaChart';
import PackageDonut from './PackageDonut';
export { ReportPanel } from './ReportPanel';

let overviewHasMounted = false;

export function BillingMonthPicker({ month, onChange }: { month: BillingPeriod; onChange: (month: BillingPeriod) => void }) {
  const id = useId();
  return <div className="month-picker" aria-label="Kỳ thống kê"><CalendarDays size={16} /><LayoutGroup id={id}><div role="group" aria-label="Chọn kỳ thống kê">{(['10', '11', 'all'] as const).map((value) => <motion.button key={value} data-period={value} aria-pressed={month === value} aria-label={value === 'all' ? 'Tổng hai tháng 10 và 11' : `Tháng ${value}`} className={month === value ? 'selected' : ''} whileTap={{ scale: .97 }} onClick={() => onChange(value)}>{month === value && <motion.span className="period-indicator" layoutId="period-selection" transition={{ type: 'spring', stiffness: 460, damping: 36 }} aria-hidden="true" />}<span className="period-text">{value === 'all' ? 'Tổng' : `Tháng ${value}`}</span></motion.button>)}</div></LayoutGroup><span>2026</span></div>;
}

function Kpis({ report, october, animate }: { report: BillingPeriodReport; october: BillingReport; animate: boolean }) {
  const ref = useContentTransition(report.period);
  const cards = [
    { label: 'Doanh thu đã thanh toán', value: report.revenue, previous: october.revenue, unit: 'đ', caption: `${report.bills} bill đã thanh toán` },
    { label: 'Người thanh toán', value: report.people, previous: october.people, unit: '', caption: `${report.people} người có bill` },
    { label: 'Gắn kết đã thanh toán', value: report.connection, previous: october.connection, unit: '', caption: `${money(report.planRevenue.connection)} từ gói Gắn kết` },
    { label: 'Trọn vẹn đã thanh toán', value: report.complete, previous: october.complete, unit: '', caption: `${money(report.planRevenue.complete)} từ gói Trọn vẹn` },
  ];
  return <div className="kpi-grid" ref={ref} data-period={report.period}>{cards.map((card, index) => {
    const diff = card.value - card.previous;
    return <div className="kpi" key={card.label}><div className="kpi-label">{card.label}</div><div className="kpi-value"><NumberTicker value={card.value} animate={animate} delay={index * .04} />{card.unit && <span>{card.unit}</span>}</div><p className="kpi-current-caption">{report.label} · {card.caption}</p><div className="kpi-comparison">{report.period === '11' ? diff > 0 ? <><span className="delta up"><ArrowUpRight size={14} />{card.previous ? `+${((diff / card.previous) * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%` : `+${integer(diff)} gói`}</span><span>so với tháng 10</span></> : <span>Không đổi so với tháng 10</span> : <span>{report.dateRange}</span>}</div></div>;
  })}</div>;
}

export default function BillingOverview({ month, onMonth, onUsers, onPlans }: { month: BillingPeriod; onMonth: (month: BillingPeriod) => void; onUsers: () => void; onPlans: () => void }) {
  const [animateIntro] = useState(() => !overviewHasMounted);
  useEffect(() => { overviewHasMounted = true; }, []);
  const october = billingReport('10'), november = billingReport('11');
  const report = billingPeriodReport(month);
  const latest = report.records.slice(0, 5);
  return <>
    <div className="page-heading"><h1>Tổng quan quản trị</h1><BillingMonthPicker month={month} onChange={onMonth} /></div>
    <Kpis report={report} october={october} animate={animateIntro} />
    <div className="overview-grid">
      <RevenueAreaChart october={october} november={november} month={month} />
      <PackageDonut report={report} october={october} november={november} onOpen={onPlans} />
      <ReportPanel title="Doanh thu theo gói" subtitle={`${report.label} · ${report.bills} bill`} className="billing-plan-revenue">{(['connection', 'complete'] as const).map((id) => { const share = report.revenue ? report.planRevenue[id] / report.revenue * 100 : 0; return <div className="contribution-row" key={id}><span><i className={`plan-dot ${id}`} />{paymentPlanNames[id]}</span><div className="progress-track"><span style={{ width: `${share}%` }} /></div><b>{money(report.planRevenue[id])}</b><small>{share.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%</small></div>; })}<div className="billing-total-row"><span>Tổng thanh toán</span><strong>{money(report.revenue)}</strong></div></ReportPanel>
      <ReportPanel title="Thanh toán gần đây" subtitle={report.label} action={<Button variant="ghost" size="sm" onClick={onUsers}>Xem tất cả</Button>}><div className="recent-payments">{latest.map((record) => <div key={record.id}><span><b>{record.name}</b><small>{new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit' }).format(new Date(record.paidAt))} · {paymentPlanNames[record.planId]}</small></span><strong>{money(record.amount)}</strong></div>)}</div></ReportPanel>
    </div>
    <ReportPanel title="Đối chiếu tháng 10 & 11" className="comparison-panel"><div className="table-viewport"><table className="comparison-table"><thead><tr><th>Chỉ số</th><th>Tháng 10</th><th>Tháng 11</th><th>Chênh lệch</th></tr></thead><tbody>{[
      ['Doanh thu đã thanh toán', money(october.revenue), money(november.revenue), `+${money(november.revenue - october.revenue)}`],
      ['Người thanh toán', integer(october.people), integer(november.people), `+${november.people - october.people} người`],
      ['Bill thanh toán', integer(october.bills), integer(november.bills), `+${november.bills - october.bills} bill`],
      ['Gói Gắn kết', integer(october.connection), integer(november.connection), 'Không đổi'],
      ['Gói Trọn vẹn', integer(october.complete), integer(november.complete), `+${november.complete - october.complete} gói`],
    ].map(([label, a, b, difference]) => <tr key={label}><td>{label}</td><td>{a}</td><td>{b}</td><td className={difference.startsWith('+') ? 'up' : ''}>{difference}</td></tr>)}</tbody></table></div></ReportPanel>
  </>;
}
