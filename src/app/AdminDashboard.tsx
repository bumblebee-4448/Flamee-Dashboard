import { useEffect, useRef, useState, type ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays, ChevronRight, CreditCard, LayoutDashboard, Menu, Users, X } from 'lucide-react';
import { NumberTicker } from '../components/magicui/number-ticker';
import { BlurFade } from '../components/magicui/blur-fade';
import flameeWordmark from '../assets/flamee-wordmark.png';
import { Toaster, toast } from 'sonner';
import { initialPlans, type MockPlan } from './mockData';
import PaymentUsersPage from './PaymentUsersPage';
import PlanEditor from './PlanEditor';
import { paymentRecords, summarizePayments } from './paymentData';
import { analyticsFor, integer, money, monthLabel, type Month } from './analyticsData';

type Page = 'overview' | 'users' | 'plans';
type Report = ReturnType<typeof analyticsFor>;
const pageNames: Record<Page, string> = { overview: 'Tổng quan', users: 'Quản lý người dùng', plans: 'Gói thành viên' };
const paymentUserCount = summarizePayments(paymentRecords).people;

function BrandLogo() {
  return <img className="brand-image" src={flameeWordmark} alt="Flamee" />;
}

function Panel({ title, subtitle, action, children, className = '' }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}><div className="panel-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>{children}</section>;
}

function Delta({ value, previous, suffix = '%', absolute = false }: { value: number; previous: number; suffix?: string; absolute?: boolean }) {
  const delta = absolute ? value - previous : previous ? (value - previous) / previous * 100 : 0;
  const label = `${delta > 0 ? '+' : ''}${new Intl.NumberFormat('vi-VN', { maximumFractionDigits: absolute ? 0 : 1 }).format(delta)}${suffix}`;
  return <span className={`delta ${delta > 0 ? 'up' : delta < 0 ? 'down' : ''}`}>{delta >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{label}</span>;
}

function MonthPicker({ month, onChange }: { month: Month; onChange: (month: Month) => void }) {
  return <div className="month-picker" aria-label="Tháng thống kê"><CalendarDays size={16} /><div role="group" aria-label="Chọn tháng">{(['10', '11'] as const).map((value) => <button key={value} aria-pressed={month === value} className={month === value ? 'selected' : ''} onClick={() => onChange(value)}>Tháng {value}</button>)}</div><span>2026</span></div>;
}

function Kpis({ report, october }: { report: Report; october: Report }) {
  const cards = [
    { label: 'Doanh thu gói / tháng', value: report.revenue, previous: october.revenue, unit: 'đ', baseline: money(october.revenue), help: 'Tổng giá tháng của các hội viên trả phí.' },
    { label: 'Người dùng hoạt động', value: report.active, previous: october.active, unit: '', baseline: `${october.active} người`, help: 'Người có ít nhất một phiên sử dụng trong tháng.' },
    { label: 'Đăng ký mới', value: report.newAccounts, previous: october.newAccounts, unit: '', baseline: `${october.newAccounts} tài khoản`, help: 'Tài khoản được tạo trong tháng, không phải tổng tích lũy.' },
    { label: 'Lượt sử dụng app', value: report.sessions, previous: october.sessions, unit: '', baseline: `${october.sessions} phiên`, help: 'Tổng phiên mở app; một người có thể tạo nhiều phiên.' },
  ];
  return <div className="kpi-grid">{cards.map((card, index) => <div className="kpi" key={card.label} title={card.help}><div className="kpi-label">{card.label}<span className="kpi-index">0{index + 1}</span></div><div className="kpi-value"><NumberTicker key={`${report.month}-${card.value}`} value={card.value} delay={index * .04} />{card.unit && <span>{card.unit}</span>}</div><div className="kpi-comparison">{report.month === '11' ? <Delta value={card.value} previous={card.previous} /> : <span className="baseline-label">Mốc so sánh</span>}<span>Tháng 10: {card.baseline}</span></div></div>)}</div>;
}

function RevenueChart({ october, november }: { october: Report; november: Report }) {
  const [metric, setMetric] = useState<'revenue' | 'sessions'>('revenue');
  const [day, setDay] = useState<number | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(760);
  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(290, entry.contentRect.width)));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const height = 220, pad = { left: 42, right: 18, top: 16, bottom: 28 };
  const rows = [october, november];
  const max = metric === 'revenue' ? Math.ceil(Math.max(...rows.map((report) => report.revenue)) / 1_000_000) * 1_000_000 : 12;
  const x = (d: number) => pad.left + (d - 1) / 30 * (width - pad.left - pad.right);
  const y = (v: number) => pad.top + (1 - v / max) * (height - pad.top - pad.bottom);
  const valueAt = (report: Report, d: number) => report.daily[Math.min(d - 1, report.daily.length - 1)][metric];
  const path = (report: Report) => report.daily.map((point, index) => `${index ? 'L' : 'M'}${x(point.day)},${y(point[metric])}`).join(' ');
  return <Panel title={metric === 'revenue' ? 'Xu hướng doanh thu' : 'Nhịp sử dụng ứng dụng'} subtitle={metric === 'revenue' ? 'Lũy kế phí gói đăng ký · đơn vị triệu đồng' : 'Số phiên mở app theo ngày'} action={<div className="chart-toggle"><button aria-pressed={metric === 'revenue'} className={metric === 'revenue' ? 'selected' : ''} onClick={() => { setMetric('revenue'); setDay(null); }}>Doanh thu</button><button aria-pressed={metric === 'sessions'} className={metric === 'sessions' ? 'selected' : ''} onClick={() => { setMetric('sessions'); setDay(null); }}>Lượt dùng</button></div>} className="revenue-panel">
    <div className="chart-meta"><div className="chart-legend"><span><i className="october" />Tháng 10</span><span><i className="november" />Tháng 11</span></div><span>Ngày trong tháng</span></div>
    <div ref={container} className="line-chart" onMouseLeave={() => setDay(null)}><svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label={metric === 'revenue' ? 'So sánh doanh thu lũy kế tháng 10 và 11' : 'So sánh lượt dùng từng ngày tháng 10 và 11'} onMouseMove={(event) => { const rect = event.currentTarget.getBoundingClientRect(); setDay(Math.max(1, Math.min(31, Math.round(((event.clientX - rect.left) / rect.width * width - pad.left) / (width - pad.left - pad.right) * 30) + 1))); }}>
      {[0, .25, .5, .75, 1].map((ratio) => <g key={ratio}><line className="grid-line" x1={pad.left} x2={width - pad.right} y1={y(max * ratio)} y2={y(max * ratio)} /><text x={pad.left - 12} y={y(max * ratio) + 4} textAnchor="end">{metric === 'revenue' ? (max * ratio / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) : max * ratio}</text></g>)}
      {[1, 5, 10, 15, 20, 25, 30].map((d) => <text key={d} x={x(d)} y={height - 5} textAnchor="middle">{String(d).padStart(2, '0')}</text>)}
      <path d={path(october)} className="series series-october" /><path d={path(november)} className="series series-november" />
      {day && <g><line x1={x(day)} x2={x(day)} y1={pad.top} y2={height - pad.bottom} className="chart-crosshair" /><circle cx={x(day)} cy={y(valueAt(november, day))} r="4" className="chart-point" /></g>}
    </svg>{day && <div className="chart-tooltip"><b>Ngày {day}</b><span>Tháng 10 <strong>{metric === 'revenue' ? money(valueAt(october, day)) : `${valueAt(october, day)} phiên`}</strong></span><span>Tháng 11 <strong>{day === 31 ? 'Không có ngày 31' : metric === 'revenue' ? money(valueAt(november, day)) : `${valueAt(november, day)} phiên`}</strong></span></div>}</div>
    <div className="chart-takeaway"><span className="takeaway-dot" /><span>{metric === 'revenue' ? <>Tháng 11 tăng <b>{money(november.revenue - october.revenue)}</b> so với tháng 10.</> : <>Tháng 11 có <b>{november.sessions - october.sessions} phiên sử dụng thêm</b> so với tháng 10.</>}</span><ArrowUpRight size={16} /></div>
  </Panel>;
}

function MembershipMix({ report, plans, onOpen }: { report: Report; plans: MockPlan[]; onOpen: () => void }) {
  const paidRatio = report.paid / report.accounts;
  return <Panel title="Cơ cấu thành viên" action={<button className="icon-button" aria-label="Quản lý gói thành viên" onClick={onOpen}><ArrowRight size={18} /></button>} className="membership-panel">
    <div className="membership-main"><div className="membership-ring"><svg viewBox="0 0 112 112" aria-hidden="true"><circle cx="56" cy="56" r="46" className="ring-track" /><circle cx="56" cy="56" r="46" className="ring-value" pathLength="100" strokeDasharray={`${paidRatio * 100} 100`} /></svg><strong>{Math.round(paidRatio * 100)}<small>%</small></strong></div><div><strong>{report.paid}<small> / {report.accounts}</small></strong><span>hội viên trả phí</span><small>tại cuối tháng {report.month}</small></div></div>
    <div className="mix-rows">{plans.map((plan) => <div key={plan.id}><i className={`plan-dot ${plan.id}`} /><span>{plan.name}</span><strong>{report.counts[plan.id]}</strong><small>{Math.round(report.counts[plan.id] / report.accounts * 100)}%</small></div>)}</div>
    <button className="subtle-link" onClick={onOpen}>Quản lý gói thành viên <ArrowRight size={15} /></button>
  </Panel>;
}

function FeatureUsage({ report, october }: { report: Report; october: Report }) {
  return <Panel title="Người dùng trải nghiệm tính năng" subtitle={`Người dùng duy nhất · trên ${report.active} người hoạt động`} action={<span className="plain-tag">Tháng {report.month}</span>} className="feature-panel">
    <div className="feature-head"><span>Tính năng</span><span>Người sử dụng</span><span>Thao tác</span></div>{report.features.map((feature, index) => <div className="feature-row" key={feature.id}><span className="feature-name"><i className={`feature-dot feature-${index}`} />{feature.label}</span><div className="feature-people"><div className="progress-track"><span className={`feature-${index}`} style={{ width: `${feature.people / report.active * 100}%` }} /></div><strong>{feature.people}<small> / {report.active}</small></strong></div><span className="feature-actions">{feature.actions}<small>{report.month === '11' ? `+${feature.actions - october.features[index].actions}` : '—'}</small></span></div>)}
    <p className="panel-footnote">Một người có thể sử dụng nhiều tính năng. Mỗi thao tác đã hoàn tất được tính một lần.</p>
  </Panel>;
}

function Experience({ report }: { report: Report }) {
  return <Panel title="Chất lượng trải nghiệm" subtitle={`Hành vi sử dụng trong tháng ${report.month}`} className="experience-panel"><div className="experience-lead"><span>Người có thao tác thực tế</span><strong>{report.engaged}<small> / {report.active}</small></strong><div className="progress-track"><span style={{ width: `${report.engaged / report.active * 100}%` }} /></div><p>{Math.round(report.engaged / report.active * 100)}% người hoạt động đã check-in, đăng bài hoặc hoàn thành nhiệm vụ.</p></div><div className="experience-stats"><div><span>Thời gian / phiên</span><strong>{report.averageMinutes.toLocaleString('vi-VN')} <small>phút</small></strong></div><div><span>Quay lại từ tháng trước</span><strong>{report.returning} <small>người</small></strong></div></div></Panel>;
}

function Overview({ month, onMonth, plans, onPlans }: { month: Month; onMonth: (month: Month) => void; plans: MockPlan[]; onPlans: () => void }) {
  const october = analyticsFor('10', plans), november = analyticsFor('11', plans);
  const report = month === '10' ? october : november;
  return <><div className="page-heading"><h1>Tổng quan quản trị</h1><MonthPicker month={month} onChange={onMonth} /></div><BlurFade blur="0px" duration={.3}><Kpis report={report} october={october} /></BlurFade><div className="overview-grid"><RevenueChart october={october} november={november} /><MembershipMix report={report} plans={plans} onOpen={onPlans} /><FeatureUsage report={report} october={october} /><Experience report={report} /></div><Panel title="Đối chiếu tháng 10 & 11" className="comparison-panel"><div className="table-viewport"><table className="comparison-table"><thead><tr><th>Chỉ số</th><th>Tháng 10</th><th>Tháng 11</th><th>Chênh lệch</th></tr></thead><tbody>{[
    ['Tổng người dùng', integer(october.accounts), integer(november.accounts), '+3 người'],
    ['Doanh thu gói / tháng', money(october.revenue), money(november.revenue), `+${money(november.revenue - october.revenue)}`],
    ['Người dùng hoạt động', integer(october.active), integer(november.active), '+5 người'],
    ['Đăng ký mới', integer(october.newAccounts), integer(november.newAccounts), '−1 tài khoản'],
    ['Lượt sử dụng app', integer(october.sessions), integer(november.sessions), `+${november.sessions - october.sessions} phiên`],
  ].map(([label, a, b, change]) => <tr key={label}><td>{label}</td><td>{a}</td><td>{b}</td><td className={change.startsWith('−') ? 'down' : 'up'}>{change}</td></tr>)}</tbody></table></div></Panel></>;
}

function Plans({ plans, month, onMonth, onEdit }: { plans: MockPlan[]; month: Month; onMonth: (month: Month) => void; onEdit: (plan: MockPlan) => void }) {
  const report = analyticsFor(month, plans);
  return <><div className="page-heading"><h1>Gói thành viên</h1><MonthPicker month={month} onChange={onMonth} /></div><div className="plans-summary"><div><span>Hội viên trả phí</span><b>{report.paid}<small> / {report.accounts} người dùng</small></b></div><div><span>Doanh thu gói / tháng</span><b>{money(report.revenue)}</b></div><div><span>Tỷ lệ đăng ký</span><b>{Math.round(report.paid / report.accounts * 100)}%</b></div></div><div className="plan-cards">{plans.map((plan) => <BlurFade blur="0px" key={plan.id}><article className={`plan-card ${plan.id}`}><div className="plan-card-top"><span className={`plan-label ${plan.id}`}>{plan.id === 'basic' ? 'Miễn phí' : 'Hội viên'}</span><span>{report.counts[plan.id]} người đăng ký</span></div><h2>{plan.name}</h2><p>{plan.description}</p><div className="plan-price">{money(plan.price)}<small>{plan.price ? '/ tháng' : 'miễn phí'}</small></div><div className="plan-divider" /><dl><div><dt>Tỷ trọng người dùng</dt><dd>{Math.round(report.counts[plan.id] / report.accounts * 100)}%</dd></div><div><dt>Doanh thu / tháng</dt><dd>{money(report.counts[plan.id] * plan.price)}</dd></div></dl><button className="edit-plan-button" onClick={() => onEdit(plan)}>Chỉnh sửa giá <ArrowRight size={16} /></button></article></BlurFade>)}</div><Panel title="Đóng góp doanh thu" subtitle={`${monthLabel(month)} · tính từ các gói đăng ký`} className="revenue-contribution">{plans.map((plan) => { const amount = report.counts[plan.id] * plan.price; const percent = report.revenue ? amount / report.revenue * 100 : 0; return <div className="contribution-row" key={plan.id}><span><i className={`plan-dot ${plan.id}`} />{plan.name}</span><div className="progress-track"><span style={{ width: `${percent}%` }} /></div><b>{money(amount)}</b><small>{percent.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%</small></div>; })}</Panel></>;
}

export default function AdminDashboard() {
  const [page, setPage] = useState<Page>('overview'), [month, setMonth] = useState<Month>('11'), [menu, setMenu] = useState(false);
  const [plans, setPlans] = useState(initialPlans);
  const [plan, setPlan] = useState<MockPlan | null>(null);
  const navigate = (next: Page) => { setPage(next); setMenu(false); window.scrollTo({ top: 0, behavior: 'instant' }); };
  const updatePrice = (target: MockPlan, price: number) => {
    if (!Number.isFinite(price) || price < 0) { toast.error('Giá gói không hợp lệ.'); return; }
    setPlans((previous) => previous.map((item) => item.id === target.id ? { ...item, price } : item));
    setPlan(null);
    toast.success('Đã cập nhật giá gói trong phiên này.');
  };
  return <div className="admin-shell"><aside className="desktop-sidebar"><div className="brand"><BrandLogo /></div><span className="nav-caption">Không gian làm việc</span><nav>{([{ id: 'overview', icon: LayoutDashboard, name: 'Tổng quan' }, { id: 'users', icon: Users, name: 'Người dùng' }, { id: 'plans', icon: CreditCard, name: 'Gói thành viên' }] as const).map(({ id, icon: Icon, name }) => <button key={id} className={page === id ? 'nav-item selected' : 'nav-item'} aria-current={page === id ? 'page' : undefined} onClick={() => navigate(id)}><Icon size={18} /><span>{name}</span>{id === 'users' && <small>{paymentUserCount}</small>}</button>)}</nav><div className="sidebar-bottom"><div className="admin-profile"><span>AD</span><div><b>Quản trị viên</b><small>admin@flamee.app</small></div></div></div></aside><main className="admin-main"><header className="topbar"><button className="icon-button mobile-menu" aria-label="Mở điều hướng" onClick={() => setMenu(true)}><Menu size={20} /></button><div className="breadcrumb">Không gian quản trị <ChevronRight size={14} /><strong>{pageNames[page]}</strong></div><div className="report-context"><i />Báo cáo tháng 10–11, 2026</div></header><div className="page-content">{page === 'overview' ? <Overview month={month} onMonth={setMonth} plans={plans} onPlans={() => navigate('plans')} /> : page === 'users' ? <PaymentUsersPage /> : <Plans plans={plans} month={month} onMonth={setMonth} onEdit={setPlan} />}</div></main><Dialog.Root open={menu} onOpenChange={setMenu}><Dialog.Portal><Dialog.Overlay className="dialog-overlay" /><Dialog.Content className="mobile-navigation"><div><Dialog.Title><BrandLogo /></Dialog.Title><Dialog.Close className="icon-button" aria-label="Đóng điều hướng"><X size={22} /></Dialog.Close></div><Dialog.Description className="sr-only">Điều hướng dashboard</Dialog.Description>{(['overview', 'users', 'plans'] as const).map((id) => <button key={id} aria-current={page === id ? 'page' : undefined} onClick={() => navigate(id)}>{pageNames[id]}<ArrowRight size={18} /></button>)}</Dialog.Content></Dialog.Portal></Dialog.Root><PlanEditor key={plan?.id ?? "none"} plan={plan} onClose={() => setPlan(null)} onPrice={updatePrice} /><Toaster position="top-right" richColors closeButton /></div>;
}
