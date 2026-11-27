import { useMemo, useState, type ReactNode } from 'react';
import {
  ArrowDownRight, ArrowUpRight, Check, ChevronDown, ChevronLeft, ChevronRight,
  CircleHelp, CreditCard, Flame, Heart, LayoutDashboard, Menu, MoreHorizontal,
  Search, SlidersHorizontal, Users, X,
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { countByPlan, initialPlans, mockUsers, monthlyRevenue, userGrowth, type MockPlan, type MockUser, type PlanId } from './mockData';

type Page = 'overview' | 'users' | 'plans';
type UserFilter = 'all' | 'members' | 'basic';

const money = (value: number) => `${new Intl.NumberFormat('vi-VN').format(value)}đ`;
const date = (value: string) => new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(`${value}T12:00:00`));
const nameForPlan = (id: PlanId) => initialPlans.find((plan) => plan.id === id)?.name ?? 'Cơ bản';
const initials = (name: string) => name.split(' ').slice(-2).map((part) => part[0]).join('').toLocaleUpperCase('vi-VN');

function Mark() {
  return <span className="fa-mark"><Heart size={19} fill="currentColor" strokeWidth={2.4} /></span>;
}

function IconButton({ label, onClick, children, className = '' }: { label: string; onClick?: () => void; children: ReactNode; className?: string }) {
  return <button type="button" className={`fa-icon-button ${className}`} aria-label={label} onClick={onClick}>{children}</button>;
}

function PageTitle({ title, action }: { title: string; action?: ReactNode }) {
  return <div className="fa-page-title"><h1>{title}</h1>{action}</div>;
}

function Trend({ children }: { children: ReactNode }) {
  return <span className="fa-trend"><ArrowUpRight size={14} />{children}</span>;
}

function Avatar({ user }: { user: MockUser }) {
  const swatches = ['rose', 'sand', 'sage', 'mauve', 'blue', 'peach'];
  return <span className={`fa-avatar fa-avatar--${swatches[Number(user.id.slice(-2)) % swatches.length]}`}>{initials(user.name)}</span>;
}

function Status({ user }: { user: MockUser }) {
  return <span className={`fa-status ${user.status === 'Hoạt động' ? 'fa-status--active' : 'fa-status--paused'}`}><i />{user.status}</span>;
}

function GrowthChart() {
  const width = 720;
  const height = 224;
  const pad = { top: 12, right: 28, bottom: 34, left: 32 };
  const max = 32;
  const x = (index: number) => pad.left + index * ((width - pad.left - pad.right) / (userGrowth.length - 1));
  const y = (value: number) => height - pad.bottom - value * ((height - pad.top - pad.bottom) / max);
  const line = (field: 'users' | 'members') => userGrowth.map((point, index) => `${index ? 'L' : 'M'} ${x(index)} ${y(point[field])}`).join(' ');
  return <div className="fa-chart" role="img" aria-label="Tăng trưởng người dùng và hội viên trong sáu tháng">
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
      {[0, 10, 20, 30].map((tick) => <g key={tick}><line x1={pad.left} x2={width - pad.right} y1={y(tick)} y2={y(tick)} className="fa-chart-grid" /><text x={pad.left - 9} y={y(tick) + 4} textAnchor="end" className="fa-chart-axis">{tick}</text></g>)}
      <path d={line('users')} className="fa-line fa-line--users" />
      <path d={line('members')} className="fa-line fa-line--members" />
      {userGrowth.map((point, index) => <g key={point.month}>
        {index === userGrowth.length - 1 ? <><circle cx={x(index)} cy={y(point.users)} r="4" className="fa-dot fa-dot--users" /><circle cx={x(index)} cy={y(point.members)} r="4" className="fa-dot fa-dot--members" /></> : null}
        <text x={x(index)} y={height - 9} textAnchor="middle" className="fa-chart-axis">{point.month}</text>
      </g>)}
    </svg>
  </div>;
}

function PulseBanner({ counts, plans }: { counts: Record<PlanId, number>; plans: MockPlan[] }) {
  const total = mockUsers.length;
  const paid = counts.connection + counts.complete;
  const revenue = monthlyRevenue(counts, plans);
  return <section className="fa-pulse-banner" aria-label="Tóm tắt cộng đồng Flamee">
    <div className="fa-pulse-main">
      <span className="fa-pulse-kicker"><span />CỘNG ĐỒNG FLAMEE</span>
      <div className="fa-pulse-number">{total}<span>người dùng</span></div>
      <p>{paid} người đang đăng ký gói thành viên</p>
    </div>
    <div className="fa-pulse-divider" />
    <div className="fa-pulse-stat"><span>Hội viên trả phí</span><strong>{paid}<small> / {total}</small></strong><Trend>+3 so với tháng 10</Trend></div>
    <div className="fa-pulse-stat"><span>Tỷ lệ đăng ký</span><strong>{Math.round(paid / total * 100)}<small>%</small></strong><Trend>+2,2 điểm % so với tháng 10</Trend></div>
    <div className="fa-pulse-stat fa-pulse-stat--revenue"><span>Doanh thu hội viên / tháng</span><strong>{money(revenue)}</strong><Trend>+387.000đ so với tháng 10</Trend></div>
    <span className="fa-pulse-orbit fa-pulse-orbit--one" /><span className="fa-pulse-orbit fa-pulse-orbit--two" />
  </section>;
}

function ConnectionPanel() {
  const totals = mockUsers.reduce((result, user) => {
    result[user.connection] += 1;
    return result;
  }, { 'Đã ghép đôi': 0, 'Đang chờ': 0, 'Chưa ghép đôi': 0 });
  const total = mockUsers.length;
  const items = [
    { label: 'Đã ghép đôi', value: totals['Đã ghép đôi'], className: 'paired' },
    { label: 'Đang chờ', value: totals['Đang chờ'], className: 'waiting' },
    { label: 'Chưa ghép đôi', value: totals['Chưa ghép đôi'], className: 'unpaired' },
  ];
  return <section className="fa-panel fa-connection-panel">
    <div className="fa-section-heading"><div><h2>Tình trạng kết nối</h2><p>Trạng thái ghép đôi của người dùng</p></div><Users size={18} /></div>
    <div className="fa-connection-total"><strong>{totals['Đã ghép đôi']}</strong><span>đã ghép đôi</span><small>trên {total} tài khoản</small></div>
    <div className="fa-connection-bar" aria-label="Phân bổ tình trạng kết nối">
      {items.map((item) => <span key={item.label} className={`fa-connection-segment fa-connection-segment--${item.className}`} style={{ width: `${item.value / total * 100}%` }} />)}
    </div>
    <div className="fa-connection-list">{items.map((item) => <div className="fa-connection-row" key={item.label}><i className={`fa-connection-dot fa-connection-dot--${item.className}`} /><span>{item.label}</span><strong>{item.value}</strong><small>{Math.round(item.value / total * 100)}%</small></div>)}</div>
  </section>;
}

function PlanCards({ plans, counts, onEdit, management = false }: { plans: MockPlan[]; counts: Record<PlanId, number>; onEdit: (plan: MockPlan) => void; management?: boolean }) {
  const paid = counts.connection + counts.complete;
  const revenue = monthlyRevenue(counts, plans);
  return <section className={`fa-plan-section ${management ? 'fa-plan-section--manage' : ''}`}>
    {!management ? <div className="fa-section-heading fa-section-heading--outside"><div><h2>Ba gói thành viên</h2><p>{paid} hội viên trả phí · {money(revenue)} mỗi tháng</p></div></div> : null}
    <div className={management ? 'fa-plan-grid fa-plan-grid--manage' : 'fa-plan-grid'}>
      {plans.map((plan) => <article key={plan.id} className={`fa-plan-card fa-plan-card--${plan.id}`}>
        <div className="fa-plan-card-top"><span className="fa-plan-icon"><Flame size={20} fill="currentColor" /></span><span className="fa-plan-count">{counts[plan.id]} người</span></div>
        {management ? <div className={`fa-plan-illustration fa-plan-illustration--${plan.id}`}>
          {plan.id === 'basic' ? <Flame size={48} strokeWidth={1.4} /> : plan.id === 'connection' ? <Users size={50} strokeWidth={1.35} /> : <Heart size={50} strokeWidth={1.35} />}
          <span /><i />
        </div> : null}
        <h3>{plan.name}</h3>
        <p className="fa-plan-description">{plan.description}</p>
        <div className="fa-plan-price">{plan.price === 0 ? '0đ' : money(plan.price)}<small>{plan.price === 0 ? 'miễn phí' : '/ tháng'}</small></div>
        <div className="fa-plan-card-bottom"><span>{management ? 'Đang sử dụng' : 'Doanh thu gói'}</span><strong>{management ? <>{counts[plan.id]}<small> người</small></> : <>{money(plan.price * counts[plan.id])}<small> / tháng</small></>}</strong><button type="button" onClick={() => onEdit(plan)}>Chỉnh giá <ChevronRight size={14} /></button></div>
      </article>)}
    </div>
  </section>;
}

function PlanRevenuePanel({ plans, counts }: { plans: MockPlan[]; counts: Record<PlanId, number> }) {
  const total = monthlyRevenue(counts, plans);
  return <section className="fa-panel fa-revenue-breakdown">
    <div className="fa-section-heading"><div><h2>Cơ cấu doanh thu tháng</h2><p>24 hội viên trả phí · {money(total)} tổng</p></div></div>
    <div className="fa-revenue-track" aria-label="Tỷ trọng doanh thu theo gói">
      {plans.map((plan) => <span key={plan.id} className={`fa-revenue-segment fa-revenue-segment--${plan.id}`} style={{ width: total ? `${plan.price * counts[plan.id] / total * 100}%` : '0%' }} />)}
    </div>
    <div className="fa-revenue-rows">{plans.map((plan) => {
      const value = plan.price * counts[plan.id];
      return <div className="fa-revenue-row" key={plan.id}>
        <i className={`fa-revenue-dot fa-revenue-dot--${plan.id}`} /><span>{plan.name}<small>{counts[plan.id]} người</small></span>
        <div className="fa-revenue-meter"><i style={{ width: total ? `${value / total * 100}%` : '0%' }} /></div>
        <strong>{money(value)}</strong><small>{total ? `${(value / total * 100).toFixed(1).replace('.', ',')}%` : '0%'}</small>
      </div>;
    })}</div>
  </section>;
}

function UserTable({ users, onSelect, compact = false }: { users: MockUser[]; onSelect: (user: MockUser) => void; compact?: boolean }) {
  return <div className={`fa-table-scroll ${compact ? 'fa-table-scroll--compact' : ''}`}><table className="fa-table">
    <thead><tr><th>Người dùng</th><th>Gói thành viên</th><th>Kết nối</th><th>Ngày tham gia</th><th>Tài khoản</th><th><span className="fa-sr-only">Thao tác</span></th></tr></thead>
    <tbody>{users.map((user) => <tr key={user.id} onClick={() => onSelect(user)}>
      <td><div className="fa-user-cell"><Avatar user={user} /><span><strong>{user.name}</strong><small>{user.email}</small></span></div></td>
      <td><span className={`fa-plan-text fa-plan-text--${user.planId}`}>{nameForPlan(user.planId)}</span></td>
      <td className="fa-muted-cell">{user.connection}</td><td className="fa-muted-cell">{date(user.joinedAt)}</td>
      <td><span className={`fa-status ${user.status === 'Hoạt động' ? 'fa-status--active' : 'fa-status--paused'}`}><i />{user.status}</span></td>
      <td className="fa-row-menu"><button type="button" aria-label={`Xem ${user.name}`} onClick={(event) => { event.stopPropagation(); onSelect(user); }}><MoreHorizontal size={18} /></button></td>
    </tr>)}</tbody>
  </table>{users.length === 0 ? <div className="fa-empty">Không tìm thấy người dùng phù hợp.</div> : null}</div>;
}

function OverviewPage({ plans, counts, onUsers, onSelectUser, onEditPlan }: { plans: MockPlan[]; counts: Record<PlanId, number>; onUsers: () => void; onSelectUser: (user: MockUser) => void; onEditPlan: (plan: MockPlan) => void }) {
  const latest = [...mockUsers].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt)).slice(0, 5);
  return <>
    <PageTitle title="Tổng quan quản trị" />
    <PulseBanner counts={counts} plans={plans} />
    <div className="fa-overview-grid">
      <section className="fa-panel fa-growth-panel">
        <div className="fa-section-heading"><div><h2>Nhịp tăng trưởng</h2><p>Số người dùng và hội viên trong sáu tháng</p></div><div className="fa-legend"><span><i className="fa-legend-users" />Người dùng</span><span><i className="fa-legend-members" />Hội viên</span></div></div>
        <GrowthChart />
        <div className="fa-chart-note"><span />Tháng 11 có <strong>3 người dùng mới</strong>; cả 3 chọn gói trả phí.</div>
      </section>
      <ConnectionPanel />
    </div>
    <PlanCards plans={plans} counts={counts} onEdit={onEditPlan} />
    <section className="fa-panel fa-recent-panel">
      <div className="fa-section-heading"><div><h2>Người dùng mới</h2></div><button type="button" className="fa-text-action" onClick={onUsers}>Xem tất cả 30 <ChevronRight size={15} /></button></div>
      <UserTable users={latest} onSelect={onSelectUser} compact />
    </section>
  </>;
}

function UsersPage({ users, onSelect }: { users: MockUser[]; onSelect: (user: MockUser) => void }) {
  const [filter, setFilter] = useState<UserFilter>('all');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const counts = useMemo(() => countByPlan(users), [users]);
  const filtered = useMemo(() => users.filter((user) => {
    const inPlan = filter === 'all' || (filter === 'members' ? user.planId !== 'basic' : user.planId === 'basic');
    const term = query.trim().toLocaleLowerCase('vi-VN');
    const matchesText = !term || `${user.name} ${user.email} ${user.id}`.toLocaleLowerCase('vi-VN').includes(term);
    return inPlan && matchesText && (status === 'all' || user.status === status);
  }), [users, filter, query, status]);
  const pages = Math.max(1, Math.ceil(filtered.length / 10));
  const rows = filtered.slice((page - 1) * 10, page * 10);
  const choose = (next: UserFilter) => { setFilter(next); setPage(1); };
  return <>
    <PageTitle title="Quản lý người dùng" />
    <section className="fa-panel fa-users-panel">
      <div className="fa-tabs" role="tablist" aria-label="Lọc người dùng theo gói">
        {([['all', 'Tất cả', users.length], ['members', 'Có gói trả phí', counts.connection + counts.complete], ['basic', 'Cơ bản', counts.basic]] as const).map(([key, label, count]) => <button key={key} type="button" role="tab" aria-selected={filter === key} className={filter === key ? 'fa-tab fa-tab--active' : 'fa-tab'} onClick={() => choose(key)}>{label}<span>{count}</span></button>)}
      </div>
      <div className="fa-toolbar">
        <label className="fa-search"><Search size={16} /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Tìm tên, email hoặc mã người dùng" /></label>
        <div className="fa-toolbar-end"><span>{filtered.length} người dùng</span><label className="fa-filter"><SlidersHorizontal size={15} /><select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} aria-label="Lọc trạng thái"><option value="all">Mọi trạng thái</option><option value="Hoạt động">Hoạt động</option><option value="Tạm khóa">Tạm khóa</option></select><ChevronDown size={14} /></label></div>
      </div>
      <UserTable users={rows} onSelect={onSelect} />
      <div className="fa-table-footer"><span>Hiển thị {filtered.length ? (page - 1) * 10 + 1 : 0}–{Math.min(page * 10, filtered.length)} trong {filtered.length}</span><div><button disabled={page <= 1} aria-label="Trang trước" onClick={() => setPage(page - 1)}><ChevronLeft size={16} /></button><span>{page} / {pages}</span><button disabled={page >= pages} aria-label="Trang sau" onClick={() => setPage(page + 1)}><ChevronRight size={16} /></button></div></div>
    </section>
  </>;
}

function PlansPage({ plans, counts, onEdit }: { plans: MockPlan[]; counts: Record<PlanId, number>; onEdit: (plan: MockPlan) => void }) {
  return <>
    <PageTitle title="Gói thành viên" />
    <PlanCards plans={plans} counts={counts} onEdit={onEdit} management />
    <PlanRevenuePanel plans={plans} counts={counts} />
  </>;
}

function UserDialog({ user, onClose, onStatus }: { user: MockUser; onClose: () => void; onStatus: (user: MockUser) => void }) {
  return <div className="fa-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="fa-dialog" role="dialog" aria-modal="true" aria-labelledby="fa-user-title">
      <div className="fa-dialog-head"><span>Thông tin tài khoản</span><IconButton label="Đóng" onClick={onClose}><X size={18} /></IconButton></div>
      <div className="fa-dialog-user"><Avatar user={user} /><div><h2 id="fa-user-title">{user.name}</h2><p>{user.email}</p></div><Status user={user} /></div>
      <div className="fa-detail-list"><span>Mã người dùng</span><strong>{user.id}</strong><span>Ngày tham gia</span><strong>{date(user.joinedAt)}</strong><span>Gói thành viên</span><strong>{nameForPlan(user.planId)}</strong><span>Tình trạng kết nối</span><strong>{user.connection}</strong></div>
      <div className="fa-dialog-actions"><button type="button" className="fa-secondary-button" onClick={onClose}>Đóng</button><button type="button" className={user.status === 'Hoạt động' ? 'fa-danger-button' : 'fa-primary-button'} onClick={() => { onStatus(user); onClose(); }}>{user.status === 'Hoạt động' ? 'Tạm khóa tài khoản' : 'Mở khóa tài khoản'}</button></div>
      <p className="fa-dialog-note">Trạng thái chỉ thay đổi trong phiên quản trị hiện tại.</p>
    </section>
  </div>;
}

function PlanDialog({ plan, onClose, onSave }: { plan: MockPlan; onClose: () => void; onSave: (plan: MockPlan, price: number) => void }) {
  const [price, setPrice] = useState(String(plan.price));
  return <div className="fa-dialog-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <form className="fa-dialog" role="dialog" aria-modal="true" aria-labelledby="fa-plan-title" onSubmit={(event) => { event.preventDefault(); onSave(plan, Math.max(0, Number(price) || 0)); }}>
      <div className="fa-dialog-head"><span>Chỉnh sửa gói</span><IconButton label="Đóng" onClick={onClose}><X size={18} /></IconButton></div>
      <div className="fa-dialog-plan"><span className={`fa-plan-icon fa-plan-icon--${plan.id}`}><Flame size={20} fill="currentColor" /></span><div><h2 id="fa-plan-title">{plan.name}</h2><p>{plan.description}</p></div></div>
      <label className="fa-price-field"><span>Giá theo tháng (VND)</span><div><input autoFocus min="0" step="1000" type="number" value={price} onChange={(event) => setPrice(event.target.value)} /><span>đ / tháng</span></div></label>
      <p className="fa-dialog-note">Giá chỉ thay đổi trong phiên quản trị hiện tại.</p>
      <div className="fa-dialog-actions"><button type="button" className="fa-secondary-button" onClick={onClose}>Hủy</button><button type="submit" className="fa-primary-button"><Check size={16} />Lưu thay đổi</button></div>
    </form>
  </div>;
}

export default function App() {
  const [active, setActive] = useState<Page>('overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [plans, setPlans] = useState(initialPlans);
  const [users, setUsers] = useState(mockUsers);
  const [selectedUser, setSelectedUser] = useState<MockUser | null>(null);
  const [editingPlan, setEditingPlan] = useState<MockPlan | null>(null);
  const counts = useMemo(() => countByPlan(users), [users]);
  const navigate = (page: Page) => { setActive(page); setMobileOpen(false); };
  const changeStatus = (target: MockUser) => setUsers((current) => current.map((user) => user.id === target.id ? { ...user, status: user.status === 'Hoạt động' ? 'Tạm khóa' : 'Hoạt động' } : user));
  const savePlan = (target: MockPlan, price: number) => { setPlans((current) => current.map((plan) => plan.id === target.id ? { ...plan, price } : plan)); setEditingPlan(null); };
  return <div className="flamee-admin">
    <div className={`fa-backdrop ${mobileOpen ? 'fa-backdrop--open' : ''}`} onClick={() => setMobileOpen(false)} />
    <aside className={`fa-sidebar ${mobileOpen ? 'fa-sidebar--open' : ''}`}>
      <div className="fa-brand"><Mark /><span><strong>Flamee</strong><small>Quản trị nội bộ</small></span><IconButton className="fa-mobile-close" label="Đóng menu" onClick={() => setMobileOpen(false)}><X size={18} /></IconButton></div>
      <div className="fa-workspace"><span className="fa-workspace-mark">F</span><span><strong>Flamee Mobile</strong><small>Không gian quản trị</small></span><ChevronDown size={15} /></div>
      <nav className="fa-nav" aria-label="Điều hướng quản trị">
        <span className="fa-nav-label">Quản trị</span>
        <button type="button" className={active === 'overview' ? 'fa-nav-link fa-nav-link--active' : 'fa-nav-link'} aria-current={active === 'overview' ? 'page' : undefined} onClick={() => navigate('overview')}><LayoutDashboard size={18} /><span>Tổng quan</span></button>
        <button type="button" className={active === 'users' ? 'fa-nav-link fa-nav-link--active' : 'fa-nav-link'} aria-current={active === 'users' ? 'page' : undefined} onClick={() => navigate('users')}><Users size={18} /><span>Người dùng</span><small>{users.length}</small></button>
        <span className="fa-nav-label fa-nav-label--lower">Doanh thu</span>
        <button type="button" className={active === 'plans' ? 'fa-nav-link fa-nav-link--active' : 'fa-nav-link'} aria-current={active === 'plans' ? 'page' : undefined} onClick={() => navigate('plans')}><CreditCard size={18} /><span>Gói thành viên</span></button>
      </nav>
      <div className="fa-sidebar-bottom"><button type="button" className="fa-nav-link"><CircleHelp size={18} /><span>Trợ giúp</span></button><div className="fa-admin-profile"><span>AD</span><div><strong>Quản trị viên</strong><small>admin@flamee.app</small></div><MoreHorizontal size={18} /></div></div>
    </aside>
    <main className="fa-main">
      <header className="fa-topbar"><IconButton className="fa-mobile-menu" label="Mở menu" onClick={() => setMobileOpen(true)}><Menu size={20} /></IconButton><div className="fa-topbar-spacer" /><span className="fa-today">25 tháng 11, 2026</span><span className="fa-topbar-rule" /><ThemeToggle /><span className="fa-top-avatar">AD</span></header>
      <div className="fa-canvas">
        {active === 'overview' ? <OverviewPage plans={plans} counts={counts} onUsers={() => navigate('users')} onSelectUser={setSelectedUser} onEditPlan={setEditingPlan} /> : null}
        {active === 'users' ? <UsersPage users={users} onSelect={setSelectedUser} /> : null}
        {active === 'plans' ? <PlansPage plans={plans} counts={counts} onEdit={setEditingPlan} /> : null}
      </div>
    </main>
    {selectedUser ? <UserDialog user={users.find((user) => user.id === selectedUser.id) ?? selectedUser} onClose={() => setSelectedUser(null)} onStatus={changeStatus} /> : null}
    {editingPlan ? <PlanDialog key={`${editingPlan.id}:${editingPlan.price}`} plan={plans.find((plan) => plan.id === editingPlan.id) ?? editingPlan} onClose={() => setEditingPlan(null)} onSave={savePlan} /> : null}
  </div>;
}
