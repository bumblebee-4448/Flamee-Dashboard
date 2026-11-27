import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ReportPanel } from './ReportPanel';
import { money, type BillingReport, type BillingPeriod } from './billingAnalytics';
import { chartDayAt, tooltipPosition } from './chartMath';
import { useContentTransition } from '../components/dashboard-motion';

type Hover = { day: number; x: number; y: number; input: 'pointer' | 'keyboard' };
type Metric = 'revenue' | 'payments';

export default function RevenueAreaChart({ october, november, month }: { october: BillingReport; november: BillingReport; month: BillingPeriod }) {
  const [metric, setMetric] = useState<Metric>('revenue');
  const [hover, setHover] = useState<Hover | null>(null);
  const [size, setSize] = useState({ width: 760, height: 245 });
  const [tooltipSize, setTooltipSize] = useState({ width: 252, height: 200 });
  const container = useRef<HTMLDivElement>(null);
  useContentTransition(metric, container);
  const tooltip = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);
  const pending = useRef<Hover | null>(null);
  const focusFromPointer = useRef(false);
  const tooltipId = useId();
  const selected = month === '10' ? october : november;
  const height = 245;
  const pad = { left: 45, right: 20, top: 14, bottom: 31 };
  const x = (day: number) => pad.left + (day - 1) / 30 * (size.width - pad.left - pad.right);
  const maximum = metric === 'revenue' ? Math.max(1, Math.ceil(Math.max(october.revenue, november.revenue) / 1e6)) * 1e6 : Math.max(4, ...october.daily.map((point) => point.payments), ...november.daily.map((point) => point.payments));
  const y = (value: number) => pad.top + (1 - value / maximum) * (height - pad.top - pad.bottom);
  const clearHover = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    pending.current = null;
    setHover(null);
  }, []);

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setSize({ width: Math.max(1, entry.contentRect.width), height: entry.contentRect.height }));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const node = tooltip.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setTooltipSize({ width: entry.borderBoxSize[0]?.inlineSize ?? entry.contentRect.width, height: entry.borderBoxSize[0]?.blockSize ?? entry.contentRect.height }));
    observer.observe(node);
    return () => observer.disconnect();
  }, [hover !== null]);
  useEffect(() => () => { if (frame.current !== null) cancelAnimationFrame(frame.current); }, []);
  useEffect(() => {
    if (!hover) return;
    const closeOutside = (event: globalThis.PointerEvent) => { if (!container.current?.contains(event.target as Node)) clearHover(); };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [hover !== null, clearHover]);

  const paths = useMemo(() => {
    const xAt = (day: number) => pad.left + (day - 1) / 30 * (size.width - pad.left - pad.right);
    const yAt = (value: number) => pad.top + (1 - value / maximum) * (height - pad.top - pad.bottom);
    return [november, october].map((report) => {
      const line = report.daily.map((point, index) => `${index ? 'L' : 'M'}${xAt(point.day)},${yAt(point[metric])}`).join(' ');
      const lastDay = report.daily.length;
      return { month: report.month, line, area: `${line} L${xAt(lastDay)},${yAt(0)} L${xAt(1)},${yAt(0)} Z` };
    });
  }, [october, november, metric, size.width, maximum]);

  const queuePointer = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const localX = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
    const localY = Math.max(0, Math.min(rect.height, event.clientY - rect.top));
    pending.current = { day: chartDayAt(localX, rect.width, pad.left, pad.right), x: Math.round(localX), y: Math.round(localY), input: 'pointer' };
    if (frame.current !== null) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      const next = pending.current;
      if (next) setHover((previous) => previous?.day === next.day && previous.x === next.x && previous.y === next.y && previous.input === next.input ? previous : next);
    });
  };
  const showKeyboardDay = (day: number) => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    setHover({ day, x: x(day), y: y(selected.daily[day - 1]?.[metric] ?? 0) / height * size.height, input: 'keyboard' });
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') { event.preventDefault(); clearHover(); return; }
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const currentDay = hover?.day ?? selected.daily.length;
    showKeyboardDay(event.key === 'Home' ? 1 : event.key === 'End' ? 31 : Math.max(1, Math.min(31, currentDay + (event.key === 'ArrowRight' ? 1 : -1))));
  };
  const changeMetric = (value: Metric) => { clearHover(); setMetric(value); };
  const position = hover ? tooltipPosition(hover.x, hover.y, size.width, size.height, Math.min(tooltipSize.width, size.width - 16), tooltipSize.height) : { left: 0, top: 0 };
  const dayValues = hover ? [october, november].map((report) => ({ report, point: report.daily[hover.day - 1] })) : [];
  const difference = dayValues.length === 2 && dayValues[0].point && dayValues[1].point ? dayValues[1].point[metric] - dayValues[0].point[metric] : null;

  return <ReportPanel title={metric === 'revenue' ? 'Xu hướng doanh thu' : 'Lượt thanh toán theo ngày'} subtitle={metric === 'revenue' ? 'Doanh thu lũy kế theo ngày · so sánh tháng 10 và 11/2026' : 'Số bill thành công theo ngày · so sánh hai tháng'} action={<div className="chart-toggle"><button aria-pressed={metric === 'revenue'} className={metric === 'revenue' ? 'selected' : ''} onClick={() => changeMetric('revenue')}>Doanh thu</button><button aria-pressed={metric === 'payments'} className={metric === 'payments' ? 'selected' : ''} onClick={() => changeMetric('payments')}>Thanh toán</button></div>} className="revenue-panel">
    <div className="area-month-totals">{[october, november].map((report) => <div key={report.month} className={report.month === month || month === 'all' ? 'active' : ''}><span><i className={`month-swatch month-${report.month}`} />Tháng {report.month}/2026</span><strong>{metric === 'revenue' ? money(report.revenue) : `${report.bills} bill`}</strong><small>{metric === 'revenue' ? `${report.bills} bill thanh toán` : money(report.revenue)}</small></div>)}</div>
    <div className="area-axis-label"><span>{metric === 'revenue' ? 'Triệu đồng · lũy kế' : 'Bill / ngày'}</span><span>Ngày trong tháng</span></div>
    <div className="line-chart revenue-area-chart" ref={container} tabIndex={0} role="group" aria-label="Biểu đồ tương tác. Dùng phím trái, phải để xem từng ngày; Escape để đóng thông tin." aria-describedby={hover ? tooltipId : undefined} onPointerMove={queuePointer} onPointerDown={(event) => { focusFromPointer.current = true; queuePointer(event); }} onPointerLeave={(event) => { if (event.pointerType !== 'touch') clearHover(); }} onPointerCancel={clearHover} onFocus={() => { if (!focusFromPointer.current) showKeyboardDay(selected.daily.length); }} onBlur={() => { focusFromPointer.current = false; clearHover(); }} onKeyDown={onKeyDown}>
      <svg viewBox={`0 0 ${size.width} ${height}`} preserveAspectRatio="none" role="img" aria-label={metric === 'revenue' ? `Biểu đồ miền lũy kế: tháng 10 ${money(october.revenue)}, tháng 11 ${money(november.revenue)}` : `Tháng 10 ${october.bills} bill, tháng 11 ${november.bills} bill`}>
        {[0, .25, .5, .75, 1].map((ratio) => <g key={ratio}><line className="grid-line" x1={pad.left} x2={size.width - pad.right} y1={y(maximum * ratio)} y2={y(maximum * ratio)} /><text x={pad.left - 12} y={y(maximum * ratio) + 4} textAnchor="end">{metric === 'revenue' ? (maximum * ratio / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) : maximum * ratio}</text></g>)}
        {paths.map((path) => <path key={`area-${path.month}`} d={path.area} className={`revenue-area area-month-${path.month}`} />)}
        {hover && <rect x={x(hover.day) - (size.width - pad.left - pad.right) / 60} y={pad.top} width={(size.width - pad.left - pad.right) / 30} height={height - pad.top - pad.bottom} className="area-hover-band" />}
        {paths.map((path) => <path key={`line-${path.month}`} d={path.line} className={`series series-month-${path.month}`} />)}
        {[1, 5, 10, 15, 20, 25, 30].map((day) => <text key={day} x={x(day)} y={height - 5} textAnchor="middle">{String(day).padStart(2, '0')}</text>)}
        {hover && <g><line x1={x(hover.day)} x2={x(hover.day)} y1={pad.top} y2={height - pad.bottom} className="area-crosshair" />{dayValues.map(({ report, point }) => point ? <circle key={report.month} cx={x(hover.day)} cy={y(point[metric])} r="4" className={`area-point month-${report.month}`} /> : null)}</g>}
      </svg>
      {hover && <div id={tooltipId} role="tooltip" ref={tooltip} className="area-floating-tooltip" style={{ left: position.left, top: position.top, maxWidth: size.width - 16 }}><div className="tooltip-heading"><b>Ngày {String(hover.day).padStart(2, '0')}</b><small>{metric === 'revenue' ? 'Doanh thu lũy kế' : 'Bill trong ngày'}</small></div>{dayValues.map(({ report, point }) => <div key={report.month} className="tooltip-month"><span><i className={`month-swatch month-${report.month}`} />Tháng {report.month}</span><strong>{point ? metric === 'revenue' ? money(point.revenue) : `${point.payments} bill` : 'Không có ngày 31'}</strong>{point && <small>{metric === 'revenue' ? `Trong ngày: ${money(point.dailyRevenue)} · ${point.payments} bill` : `Giá trị trong ngày: ${money(point.dailyRevenue)}`}</small>}</div>)}{difference !== null && <div className="tooltip-difference"><span>Tháng 11 − tháng 10</span><b>{difference > 0 ? '+' : ''}{metric === 'revenue' ? money(difference) : `${difference} bill`}</b></div>}</div>}
    </div>
    <div className="area-comparison-note"><span>Tháng 11 tăng <b>{money(november.revenue - october.revenue)}</b> <small>(+{((november.revenue - october.revenue) / october.revenue * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%)</small> so với tháng 10.</span><span>Hai miền không cộng dồn</span></div>
  </ReportPanel>;
}
