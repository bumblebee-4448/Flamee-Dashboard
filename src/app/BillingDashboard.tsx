import { useState } from 'react';
import { LayoutGroup, MotionConfig, motion, useReducedMotion } from 'motion/react';
import * as NavigationDialog from '@radix-ui/react-dialog';
import { ArrowRight, ChevronRight, CreditCard, LayoutDashboard, Menu, Users, X } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import flameeWordmark from '../assets/flamee-wordmark.png';
import { membershipPlans, type MembershipPlan } from './membershipPlans';
import { paymentRecords, summarizePayments } from './paymentData';
import type { BillingPeriod } from './billingAnalytics';
import BillingOverview from './BillingOverview';
import BillingPlans from './BillingPlans';
import PaymentUsersPage from './PaymentUsersPage';
import PlanEditor from './PlanEditor';

type Page = 'overview' | 'users' | 'plans';
const pageNames: Record<Page, string> = { overview: 'Tổng quan', users: 'Quản lý người dùng', plans: 'Gói thành viên' };
const userCount = summarizePayments(paymentRecords).people;
function Logo() { return <img className="brand-image" src={flameeWordmark} alt="Flamee" />; }

export default function BillingDashboard() {
  const [page, setPage] = useState<Page>('overview');
  const [month, setMonth] = useState<BillingPeriod>('11');
  const reducedMotion = useReducedMotion();
  const [menu, setMenu] = useState(false);
  const [plans, setPlans] = useState(membershipPlans);
  const [editing, setEditing] = useState<MembershipPlan | null>(null);
  const navigate = (next: Page) => { setPage(next); setMenu(false); window.scrollTo({ top: 0, behavior: 'instant' }); };
  const updatePrice = (target: MembershipPlan, price: number) => {
    if (!Number.isFinite(price) || price < 0) { toast.error('Giá gói không hợp lệ.'); return; }
    setPlans((previous) => previous.map((plan) => plan.id === target.id ? { ...plan, price } : plan));
    setEditing(null);
    toast.success('Đã cập nhật giá niêm yết trong phiên này.');
  };
  return <MotionConfig reducedMotion="user"><div className="admin-shell">
    <aside className="desktop-sidebar"><div className="brand"><Logo /></div><span className="nav-caption">Không gian làm việc</span><LayoutGroup id="dashboard-navigation"><nav>{([
      { id: 'overview', icon: LayoutDashboard, label: 'Tổng quan' },
      { id: 'users', icon: Users, label: 'Người dùng' },
      { id: 'plans', icon: CreditCard, label: 'Gói thành viên' },
    ] as const).map(({ id, icon: Icon, label }) => <motion.button key={id} className={page === id ? 'nav-item selected' : 'nav-item'} aria-current={page === id ? 'page' : undefined} onClick={() => navigate(id)} whileTap={{ scale: .98 }}>{page === id && <motion.span className="nav-selection-indicator" layoutId="active-navigation" transition={{ type: 'spring', stiffness: 420, damping: 34 }} aria-hidden="true" />}<Icon size={18} /><span>{label}</span>{id === 'users' && <small>{userCount}</small>}</motion.button>)}</nav></LayoutGroup><div className="sidebar-bottom"><div className="admin-profile"><span>AD</span><div><b>Quản trị viên</b><small>admin@flamee.app</small></div></div></div></aside>
    <main className="admin-main"><header className="topbar"><button className="icon-button mobile-menu" aria-label="Mở điều hướng" onClick={() => setMenu(true)}><Menu size={20} /></button><div className="breadcrumb">Không gian quản trị <ChevronRight size={14} /><strong>{pageNames[page]}</strong></div></header><motion.div className="page-content" key={page} data-page={page} initial={reducedMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .26, ease: [.2, .7, .2, 1] }}>{page === 'overview' ? <BillingOverview month={month} onMonth={setMonth} onUsers={() => navigate('users')} onPlans={() => navigate('plans')} /> : page === 'users' ? <PaymentUsersPage /> : <BillingPlans plans={plans} month={month} onMonth={setMonth} onEdit={setEditing} />}</motion.div></main>
    <NavigationDialog.Root open={menu} onOpenChange={setMenu}><NavigationDialog.Portal><NavigationDialog.Overlay className="dialog-overlay" /><NavigationDialog.Content className="mobile-navigation"><div><NavigationDialog.Title><Logo /></NavigationDialog.Title><NavigationDialog.Close className="icon-button" aria-label="Đóng điều hướng"><X size={22} /></NavigationDialog.Close></div><NavigationDialog.Description className="sr-only">Điều hướng dashboard</NavigationDialog.Description>{(['overview', 'users', 'plans'] as const).map((id) => <button key={id} aria-current={page === id ? 'page' : undefined} onClick={() => navigate(id)}>{pageNames[id]}<ArrowRight size={18} /></button>)}</NavigationDialog.Content></NavigationDialog.Portal></NavigationDialog.Root>
    <PlanEditor key={editing?.id ?? 'none'} plan={editing} onClose={() => setEditing(null)} onPrice={updatePrice} />
    <Toaster position="top-right" richColors closeButton />
  </div></MotionConfig>;
}
