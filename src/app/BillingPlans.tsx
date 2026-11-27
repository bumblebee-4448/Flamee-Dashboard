import { ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/button';
import { billingPeriodReport, money, type BillingPeriod } from './billingAnalytics';
import { BillingMonthPicker, ReportPanel } from './BillingOverview';
import type { MembershipPlan } from './membershipPlans';

export default function BillingPlans({ plans, month, onMonth, onEdit }: { plans: MembershipPlan[]; month: BillingPeriod; onMonth: (month: BillingPeriod) => void; onEdit: (plan: MembershipPlan) => void }) {
  const report = billingPeriodReport(month);
  return <>
    <div className="page-heading"><h1>Gói thành viên</h1><BillingMonthPicker month={month} onChange={onMonth} /></div>
    <div className="plans-summary"><div><span>Người thanh toán trong kỳ</span><b>{report.people}<small> người</small></b></div><div><span>Doanh thu đã thanh toán</span><b>{money(report.revenue)}</b></div><div><span>Bill thanh toán</span><b>{report.bills}<small> · {report.label}</small></b></div></div>
    <div className="plan-cards">{plans.map((plan) => <article key={plan.id} className={`plan-card ${plan.id}`}><div className="plan-card-top"><span className={`plan-label ${plan.id}`}>{plan.id === 'basic' ? 'Miễn phí' : 'Gói trả phí'}</span><span>{report.counts[plan.id]} bill trong kỳ</span></div><h2>{plan.name}</h2><p>{plan.description}</p><div className="catalog-price-label">Giá niêm yết</div><div className="plan-price">{money(plan.price)}<small>{plan.price ? '/ tháng' : 'miễn phí'}</small></div><div className="plan-divider" /><dl><div><dt>Bill trong kỳ</dt><dd>{report.counts[plan.id]}</dd></div><div><dt>Đã thanh toán</dt><dd>{money(report.planRevenue[plan.id])}</dd></div></dl><Button variant={plan.id === 'complete' ? 'default' : 'outline'} className="plan-edit-button" onClick={() => onEdit(plan)}>Chỉnh sửa giá <ArrowRight size={16} /></Button></article>)}</div>
    <ReportPanel title="Đóng góp doanh thu" subtitle={`${report.label} · tổng tiền trên bill`} className="revenue-contribution">{plans.filter((plan) => plan.id !== 'basic').map((plan) => { const amount = report.planRevenue[plan.id]; const share = report.revenue ? amount / report.revenue * 100 : 0; return <div key={plan.id} className="contribution-row"><span><i className={`plan-dot ${plan.id}`} />{plan.name}</span><div className="progress-track"><span style={{ width: `${share}%` }} /></div><b>{money(amount)}</b><small>{share.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%</small></div>; })}<div className="billing-total-row"><span>Tổng thanh toán · {report.label}</span><strong>{money(report.revenue)}</strong></div></ReportPanel>
  </>;
}
