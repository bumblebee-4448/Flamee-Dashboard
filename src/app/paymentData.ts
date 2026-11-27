/** Transcribed from the 24 supplied local receipts, October–November 2026.
 * Only customer name, purchase, date, amount and evidence filename are retained.
 * The team-member suffix in filenames is provenance only, never a customer field.
 * Receipt files are deliberately kept outside the public application bundle.
 */
export type PaymentMonth = '10' | '11';
export type PaymentPlan = 'connection' | 'complete';
export type PaymentRecord = {
  id: string;
  name: string;
  paidAt: string;
  amount: number;
  planId: PaymentPlan;
  nameSource: 'receipt' | 'filename';
  sourceFile: string;
};

export const paymentRecords: readonly PaymentRecord[] = [
  { id: 'BILL-001', name: 'Huỳnh Đạt Thịnh', paidAt: '2026-10-02T14:15:00+07:00', amount: 79000, planId: 'connection', nameSource: 'receipt', sourceFile: 'Bill_Thang_10/Huỳnh_Đạt_Thịnh__Hồng__2_10.jpg' },
  { id: 'BILL-002', name: 'Huỳnh Nhật Trung', paidAt: '2026-10-02T14:24:00+07:00', amount: 79000, planId: 'connection', nameSource: 'receipt', sourceFile: 'Bill_Thang_10/Huỳnh_Nhật_Trung__Nhân__2_10.jpg' },
  { id: 'BILL-003', name: 'Phạm Đình Hải', paidAt: '2026-10-15T12:38:12+07:00', amount: 79000, planId: 'connection', nameSource: 'filename', sourceFile: 'Bill_Thang_10/Phạm_Đình_Hải__Trường__15_10.jpg' },
  { id: 'BILL-004', name: 'Huỳnh Nhật Thảo Vy', paidAt: '2026-10-15T13:28:00+07:00', amount: 79000, planId: 'connection', nameSource: 'filename', sourceFile: 'Bill_Thang_10/Huỳnh_Nhật_Thảo_Vy__Nghi__15_10.jpg' },
  { id: 'BILL-005', name: 'Nguyễn Trần Thanh Vy', paidAt: '2026-10-20T15:19:00+07:00', amount: 79000, planId: 'connection', nameSource: 'filename', sourceFile: 'Bill_Thang_10/Nguyễn_Trần_Thanh_Vy__Nghi__20_10.jpg' },
  { id: 'BILL-006', name: 'Phạm Nguyễn Hải Trí', paidAt: '2026-10-21T13:46:00+07:00', amount: 79000, planId: 'connection', nameSource: 'receipt', sourceFile: 'Bill_Thang_10/Phạm_Nguyễn_Hải_Trí__Nhân__21_10.jpg' },
  { id: 'BILL-007', name: 'Nguyễn Bảo Trân', paidAt: '2026-10-30T13:00:00+07:00', amount: 79000, planId: 'connection', nameSource: 'receipt', sourceFile: 'Bill_Thang_10/Nguyễn_Bảo_Trân__Trường__30_10.jpg' },
  { id: 'BILL-008', name: 'Ngô Quang Nhật', paidAt: '2026-10-30T14:09:00+07:00', amount: 79000, planId: 'connection', nameSource: 'filename', sourceFile: 'Bill_Thang_10/Ngô_Quang_Nhật__Huy__30_10.jpg' },
  { id: 'BILL-009', name: 'Nguyễn Tiến Đạt', paidAt: '2026-11-03T10:30:35+07:00', amount: 129000, planId: 'complete', nameSource: 'receipt', sourceFile: 'Bill_Thang_11/Nguyễn_Tiến_Đạt__Minh__3_11.jpg' },
  { id: 'BILL-010', name: 'Nguyễn Hoàng Thiên Phúc', paidAt: '2026-11-03T20:53:00+07:00', amount: 129000, planId: 'complete', nameSource: 'filename', sourceFile: 'Bill_Thang_11/Nguyễn_Hoàng_Thiên_Phúc__Minh__3_11.jpg' },
  { id: 'BILL-011', name: 'Huỳnh Quang Huy', paidAt: '2026-11-07T10:38:00+07:00', amount: 129000, planId: 'complete', nameSource: 'filename', sourceFile: 'Bill_Thang_11/Huỳnh_Quang_Huy__Hồng__7_11.jpg' },
  { id: 'BILL-012', name: 'Mai Xuân Đức', paidAt: '2026-11-07T12:53:00+07:00', amount: 129000, planId: 'complete', nameSource: 'filename', sourceFile: 'Bill_Thang_11/Mai_Xuân_Đức__Trường__7_11.jpg' },
  { id: 'BILL-013', name: 'Nguyễn Ngọc Quỳnh Anh', paidAt: '2026-11-10T10:57:00+07:00', amount: 79000, planId: 'connection', nameSource: 'receipt', sourceFile: 'Bill_Thang_11/Nguyễn_Ngọc_Quỳnh_Anh__Hồng__10_11.jpg' },
  { id: 'BILL-014', name: 'Phan Nguyễn Ngọc Quý', paidAt: '2026-11-11T10:58:00+07:00', amount: 79000, planId: 'connection', nameSource: 'filename', sourceFile: 'Bill_Thang_11/Phan_Nguyễn_Ngọc_Quý__Nhân__11_11.jpg' },
  { id: 'BILL-015', name: 'Nguyễn Hoàng Anh Vũ', paidAt: '2026-11-13T13:36:00+07:00', amount: 129000, planId: 'complete', nameSource: 'receipt', sourceFile: 'Bill_Thang_11/Nguyễn_Hoàng_Anh_Vũ__Huy__13_11.jpg' },
  { id: 'BILL-016', name: 'Nguyễn Anh Tuấn', paidAt: '2026-11-13T13:52:00+07:00', amount: 129000, planId: 'complete', nameSource: 'filename', sourceFile: 'Bill_Thang_11/Nguyễn_Anh_Tuấn__Huy__13_11.jpg' },
  { id: 'BILL-017', name: 'Nguyễn Thị Thu Vân', paidAt: '2026-11-15T13:00:00+07:00', amount: 79000, planId: 'connection', nameSource: 'filename', sourceFile: 'Bill_Thang_11/Nguyễn_Thị_Thu_Vân__Trường__15_11.jpg' },
  { id: 'BILL-018', name: 'Nguyễn Thanh Toàn Thịnh', paidAt: '2026-11-15T14:04:00+07:00', amount: 79000, planId: 'connection', nameSource: 'filename', sourceFile: 'Bill_Thang_11/Nguyễn_Thanh_Toàn_Thịnh__Huy__15_11.jpg' },
  { id: 'BILL-019', name: 'Nguyễn Hoàng Tiến Đạt', paidAt: '2026-11-21T11:04:00+07:00', amount: 129000, planId: 'complete', nameSource: 'filename', sourceFile: 'Bill_Thang_11/Nguyễn_Hoàng_Tiến_Đạt__Nhân__21_11.jpg' },
  { id: 'BILL-020', name: 'Bùi Thị Yến Trang', paidAt: '2026-11-21T13:14:00+07:00', amount: 129000, planId: 'complete', nameSource: 'receipt', sourceFile: 'Bill_Thang_11/Bùi_Thị_Yến_Trang__Hồng__21_11.jpg' },
  { id: 'BILL-021', name: 'Nguyễn Vũ Nhật Quang', paidAt: '2026-11-21T13:18:00+07:00', amount: 79000, planId: 'connection', nameSource: 'filename', sourceFile: 'Bill_Thang_11/Nguyễn_Vũ_Nhật_Quang__Trường__21_11.jpg' },
  { id: 'BILL-022', name: 'Nguyễn Hoàng Nhi', paidAt: '2026-11-22T17:21:00+07:00', amount: 79000, planId: 'connection', nameSource: 'receipt', sourceFile: 'Bill_Thang_11/Nguyễn_Hoàng_Nhi__Nghi__22_11.jpg' },
  { id: 'BILL-023', name: 'Đỗ Thanh Ngân', paidAt: '2026-11-23T13:06:00+07:00', amount: 79000, planId: 'connection', nameSource: 'filename', sourceFile: 'Bill_Thang_11/Đỗ_Thanh_Ngân__Nghi__23_11.jpg' },
  { id: 'BILL-024', name: 'Đỗ Hoàng Hồng Phúc', paidAt: '2026-11-24T13:16:00+07:00', amount: 79000, planId: 'connection', nameSource: 'filename', sourceFile: 'Bill_Thang_11/Đỗ_Hoàng_Hồng_Phúc__Trường__24_11.jpg' },
];

export const paymentPlanNames: Record<PaymentPlan, string> = { connection: 'Gắn kết', complete: 'Trọn vẹn' };
export function summarizePayments(records: readonly PaymentRecord[]) {
  return {
    people: new Set(records.map((record) => record.name.normalize('NFC').toLocaleLowerCase('vi-VN'))).size,
    bills: records.length,
    amount: records.reduce((sum, record) => sum + record.amount, 0),
    connection: records.filter((record) => record.planId === 'connection').length,
    complete: records.filter((record) => record.planId === 'complete').length,
  };
}
export function filterPayments(records: readonly PaymentRecord[], query: string, month: PaymentMonth | 'all', plan: PaymentPlan | 'all') {
  const normalize = (value: string) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/gi, 'd').toLocaleLowerCase('vi-VN');
  const term = normalize(query.trim());
  return records.filter((record) => (month === 'all' || record.paidAt.slice(5, 7) === month)
    && (plan === 'all' || record.planId === plan)
    && (!term || normalize(`${record.name} ${record.id}`).includes(term)))
    .sort((a, b) => b.paidAt.localeCompare(a.paidAt) || a.id.localeCompare(b.id));
}
