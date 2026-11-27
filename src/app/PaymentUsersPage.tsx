import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Eye, Search } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { money } from './billingAnalytics';
import { filterPayments, paymentPlanNames, paymentRecords, summarizePayments, type PaymentMonth, type PaymentPlan, type PaymentRecord } from './paymentData';
import { receiptImage } from './receiptImages';
import { useContentTransition } from '../components/dashboard-motion';

const dateFormatter = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' });
const timeFormatter = new Intl.DateTimeFormat('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const date = (value: string) => dateFormatter.format(new Date(value));
const time = (value: string) => timeFormatter.format(new Date(value));
const initials = (name: string) => name.split(' ').slice(-2).map((part) => part[0]).join('');
const total = summarizePayments(paymentRecords);
const october = summarizePayments(paymentRecords.filter((record) => record.paidAt.slice(5, 7) === '10'));
const november = summarizePayments(paymentRecords.filter((record) => record.paidAt.slice(5, 7) === '11'));

function ReceiptPreview({ record }: { record: PaymentRecord }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return <div className="bill-media" aria-busy={!loaded && !failed} data-loaded={loaded}>
    {failed ? <div className="bill-image-error"><p>Chưa tải được ảnh bill.</p><Button variant="outline" onClick={() => { setFailed(false); setLoaded(false); }}>Thử lại</Button></div> : <>
      {!loaded && <div className="bill-image-skeleton" role="status" aria-label="Đang tải ảnh bill"><span /><span /><span /><span /></div>}
      <img src={receiptImage(record)} alt={`Bill thanh toán ${paymentPlanNames[record.planId]} của ${record.name}, ${date(record.paidAt)}, ${money(record.amount)}`} decoding="async" onLoad={() => setLoaded(true)} onError={() => setFailed(true)} />
    </>}
  </div>;
}

function PaymentDetails({ record, onClose }: { record: PaymentRecord | null; onClose: () => void }) {
  return <Dialog open={!!record} onOpenChange={(open) => { if (!open) onClose(); }}>
    <DialogContent className="bill-detail-dialog">
      <DialogHeader><DialogTitle>Chi tiết người dùng</DialogTitle><DialogDescription className="sr-only">Thông tin người thanh toán và ảnh bill tương ứng.</DialogDescription></DialogHeader>
      {record && <div className="bill-detail-grid">
        <div className="bill-user-info">
          <div className="dialog-user"><span className="user-avatar avatar-0" aria-hidden="true">{initials(record.name)}</span><div><h3>{record.name}</h3><p>{record.id}</p></div></div>
          <dl className="detail-list">
            <div><dt>Gói đã thanh toán</dt><dd>{paymentPlanNames[record.planId]}</dd></div>
            <div><dt>Ngày thanh toán</dt><dd>{date(record.paidAt)}</dd></div>
            <div><dt>Giờ thanh toán</dt><dd>{time(record.paidAt)}</dd></div>
            <div><dt>Số tiền</dt><dd><strong>{money(record.amount)}</strong></dd></div>
            <div><dt>Thanh toán</dt><dd>Thành công</dd></div>
            <div><dt>Nguồn họ tên</dt><dd>{record.nameSource === 'receipt' ? 'Hiển thị trên bill' : 'Tên file được cung cấp'}</dd></div>
          </dl>
          <div className="bill-detail-actions"><Button asChild variant="outline"><a href={receiptImage(record)} target="_blank" rel="noreferrer">Mở ảnh gốc</a></Button><DialogClose asChild><Button variant="secondary">Đóng</Button></DialogClose></div>
        </div>
        <div className="bill-image-panel"><h3>Bill thanh toán</h3><ReceiptPreview key={record.id} record={record} /></div>
      </div>}
    </DialogContent>
  </Dialog>;
}

export default function PaymentUsersPage() {
  const [search, setSearch] = useState('');
  const [month, setMonth] = useState<PaymentMonth | 'all'>('all');
  const [plan, setPlan] = useState<PaymentPlan | 'all'>('all');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<PaymentRecord | null>(null);
  const records = filterPayments(paymentRecords, search, month, plan);
  const scope = filterPayments(paymentRecords, search, month, 'all');
  const scopeSummary = summarizePayments(scope);
  const filteredSummary = summarizePayments(records);
  const pages = Math.max(1, Math.ceil(records.length / 10));
  const currentPage = Math.min(page, pages);
  const tableRef = useContentTransition(`${month}:${plan}:${currentPage}`);
  const visible = records.slice((currentPage - 1) * 10, currentPage * 10);
  const tabs = [
    { value: 'all', label: 'Tất cả', count: scopeSummary.bills },
    { value: 'connection', label: 'Gắn kết', count: scopeSummary.connection },
    { value: 'complete', label: 'Trọn vẹn', count: scopeSummary.complete },
  ] as const;

  return <>
    <div className="page-heading">
      <h1>Quản lý người dùng <span className="heading-count">{total.people}</span></h1>
      <span className="payment-source-label">Theo bill thanh toán · 10–11/2026</span>
    </div>
    <section className="payment-summary" aria-label="Tổng hợp chứng từ tháng 10 và 11">
      <div><span>Người có bill thanh toán</span><strong>{total.people}<small> người</small></strong><p>{total.bills} chứng từ đã đối chiếu</p></div>
      <div><span>Thanh toán tháng 10</span><strong>{money(october.amount)}</strong><p>{october.bills} bill · {october.people} người</p></div>
      <div><span>Thanh toán tháng 11</span><strong>{money(november.amount)}</strong><p>{november.bills} bill · {november.people} người</p></div>
      <div><span>Tổng thanh toán</span><strong>{money(total.amount)}</strong><p>{total.connection} Gắn kết · {total.complete} Trọn vẹn</p></div>
    </section>
    <section className="panel users-panel payment-users-panel">
      <div className="users-tabs" role="group" aria-label="Lọc theo gói đã thanh toán">
        {tabs.map((tab) => <button key={tab.value} aria-pressed={plan === tab.value} className={plan === tab.value ? 'selected' : ''} onClick={() => { setPlan(tab.value); setPage(1); }}>{tab.label}<span>{tab.count}</span></button>)}
      </div>
      <div className="users-toolbar payment-toolbar">
        <label className="search-input"><Search size={17} /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Tìm họ tên hoặc mã chứng từ" aria-label="Tìm người thanh toán" /></label>
        <div className="payment-toolbar-end">
          <span>{filteredSummary.people} người · {money(filteredSummary.amount)}</span>
          <Select value={month} onValueChange={(value) => { setMonth(value as PaymentMonth | 'all'); setPage(1); }}><SelectTrigger className="payment-month-trigger" aria-label="Lọc tháng thanh toán"><SelectValue /></SelectTrigger><SelectContent position="popper"><SelectItem value="all">Tháng 10 & 11</SelectItem><SelectItem value="10">Tháng 10/2026</SelectItem><SelectItem value="11">Tháng 11/2026</SelectItem></SelectContent></Select>
        </div>
      </div>
      <div className="table-viewport" ref={tableRef}>
        <table className="users-table payment-users-table">
          <thead><tr><th>Họ và tên</th><th>Gói đã thanh toán</th><th>Ngày thanh toán</th><th className="payment-amount">Số tiền</th><th>Thanh toán</th><th><span className="sr-only">Chi tiết</span></th></tr></thead>
          <tbody>{visible.map((record) => <tr key={record.id}>
            <td><button className="user-identity" onClick={() => setSelected(record)}><span className={`user-avatar avatar-${Number(record.id.slice(-1)) % 3}`} aria-hidden="true">{initials(record.name)}</span><span><b>{record.name}</b><small>{record.id}</small></span></button></td>
            <td><span className={`plan-label ${record.planId}`}>{paymentPlanNames[record.planId]}</span></td>
            <td><span className="payment-date">{date(record.paidAt)}<small>{time(record.paidAt)}</small></span></td>
            <td className="payment-amount"><strong>{money(record.amount)}</strong></td>
            <td><span className="status active"><Check size={12} />Đã thanh toán</span></td>
            <td><Button variant="outline" size="sm" className="view-payment-button" aria-label={`Xem chi tiết ${record.name}`} onClick={() => setSelected(record)}><Eye size={15} />Xem chi tiết</Button></td>
          </tr>)}</tbody>
        </table>
        {!records.length && <p className="empty-state">Không có bill khớp với bộ lọc này.</p>}
      </div>
      <div className="pagination"><span>{records.length ? (currentPage - 1) * 10 + 1 : 0}–{Math.min(currentPage * 10, records.length)} / {records.length} bill</span><div><button className="icon-button" aria-label="Trang trước" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={17} /></button><span>{currentPage} / {pages}</span><button className="icon-button" aria-label="Trang sau" disabled={currentPage >= pages} onClick={() => setPage(currentPage + 1)}><ChevronRight size={17} /></button></div></div>
    </section>
    <PaymentDetails record={selected} onClose={() => setSelected(null)} />
  </>;
}
