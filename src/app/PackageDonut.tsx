import { useEffect, useId, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/button';
import { ReportPanel } from './ReportPanel';
import { money, type BillingReport, type BillingPeriodReport } from './billingAnalytics';
import { paymentPlanNames, type PaymentPlan } from './paymentData';

export default function PackageDonut({ report, october, november, onOpen }: { report: BillingPeriodReport; october: BillingReport; november: BillingReport; onOpen: () => void }) {
  const [hoveredId, setHoveredId] = useState<PaymentPlan | null>(null);
  const [focusedId, setFocusedId] = useState<PaymentPlan | null>(null);
  const active = hoveredId ?? focusedId;
  useEffect(() => { setHoveredId(null); setFocusedId(null); }, [report.period]);
  const tooltipId = useId();
  const connectionRatio = report.bills ? report.connection / report.bills : 0;
  const segments = [
    { id: 'connection' as const, count: report.connection, ratio: connectionRatio, offset: 0 },
    { id: 'complete' as const, count: report.complete, ratio: report.bills ? report.complete / report.bills : 0, offset: connectionRatio * 100 },
  ];
  const hovered = segments.find((segment) => segment.id === active);
  return <ReportPanel title="Cơ cấu gói đã thanh toán" subtitle={`Tỷ trọng theo số bill · ${report.label.toLocaleLowerCase('vi-VN')}`} action={<Button variant="ghost" size="icon-sm" aria-label="Quản lý gói thành viên" onClick={onOpen}><ArrowRight size={18} /></Button>} className="membership-panel">
    <div className="membership-main package-membership-main">
      <div className="package-donut-wrap" onPointerLeave={() => setHoveredId(null)}>
        <div className="membership-ring package-donut">
          <svg viewBox="0 0 112 112" role="group" aria-label={`Cơ cấu ${report.bills} bill ${report.label}: Gắn kết ${report.connection}, Trọn vẹn ${report.complete}`}>
            <circle cx="56" cy="56" r="46" className="package-ring-track" />
            {segments.filter((segment) => segment.count > 0).map((segment) => <circle key={segment.id} cx="56" cy="56" r="46" pathLength="100" strokeDasharray={`${segment.ratio * 100} ${100 - segment.ratio * 100}`} strokeDashoffset={-segment.offset} className={`donut-segment ${segment.id} ${active === segment.id ? 'is-hovered' : ''}`} tabIndex={0} role="button" aria-label={`${paymentPlanNames[segment.id]}: ${segment.count} bill, ${Math.round(segment.ratio * 100)}%, ${money(report.planRevenue[segment.id])}`} aria-describedby={active === segment.id ? tooltipId : undefined} onPointerEnter={() => setHoveredId(segment.id)} onClick={() => setHoveredId(segment.id)} onFocus={() => { setHoveredId(null); setFocusedId(segment.id); }} onBlur={() => setFocusedId(null)} onKeyDown={(event) => { if (event.key === 'Escape') { setHoveredId(null); setFocusedId(null); event.stopPropagation(); } else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setFocusedId(segment.id); } }} />)}
          </svg>
          <strong>{report.bills}<small>bill thanh toán</small></strong>
        </div>
        {hovered && <div id={tooltipId} className="donut-floating-tooltip" role="tooltip"><b><i className={`plan-dot ${hovered.id}`} />{paymentPlanNames[hovered.id]}</b><div><span>Số bill</span><strong>{hovered.count} / {report.bills}</strong></div><div><span>Tỷ trọng</span><strong>{(hovered.ratio * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%</strong></div><div><span>Đã thanh toán</span><strong>{money(report.planRevenue[hovered.id])}</strong></div></div>}
      </div>
      <div><strong>{report.people}<small> người</small></strong><span>đã thanh toán trong kỳ</span><small>{report.label} · {money(report.revenue)}</small></div>
    </div>
    <div className="mix-rows package-legend" onPointerLeave={() => setHoveredId(null)}>{segments.map((segment) => <button key={segment.id} className={active === segment.id ? 'is-hovered' : ''} onPointerEnter={() => setHoveredId(segment.id)} onFocus={() => { setHoveredId(null); setFocusedId(segment.id); }} onBlur={() => setFocusedId(null)} onClick={() => setHoveredId(segment.id)} aria-label={`${paymentPlanNames[segment.id]}: ${segment.count} bill, ${Math.round(segment.ratio * 100)}%`}><i className={`plan-dot ${segment.id}`} /><span>{paymentPlanNames[segment.id]}</span><strong>{segment.count}<small> bill</small></strong><span className="package-share">{Math.round(segment.ratio * 100)}%</span></button>)}</div>
    <div className="package-comparison" aria-label="So sánh số bill theo gói giữa hai tháng"><div className="package-comparison-head"><span>Số bill theo gói</span><span>Tháng 10</span><span>Tháng 11</span></div>{(['connection', 'complete'] as const).map((id) => <div key={id}><span>{paymentPlanNames[id]}</span><strong>{october.counts[id]}</strong><strong>{november.counts[id]}</strong></div>)}</div>
    <Button className="billing-manage-link" variant="ghost" onClick={onOpen}>Quản lý gói thành viên <ArrowRight size={15} /></Button>
  </ReportPanel>;
}
