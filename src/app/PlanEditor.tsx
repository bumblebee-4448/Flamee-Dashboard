import { useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog';
import type { MembershipPlan } from './membershipPlans';

export default function PlanEditor({ plan, onClose, onPrice }: { plan: MembershipPlan | null; onClose: () => void; onPrice: (plan: MembershipPlan, price: number) => void }) {
  const [price, setPrice] = useState(String(plan?.price ?? 0));
  return <Dialog open={!!plan} onOpenChange={(open) => { if (!open) onClose(); }}><DialogContent><DialogHeader><DialogTitle>Chỉnh giá {plan?.name}</DialogTitle><DialogDescription>Giá niêm yết mới không thay đổi số tiền trên các bill đã thanh toán.</DialogDescription></DialogHeader>{plan && <form onSubmit={(event) => { event.preventDefault(); onPrice(plan, Number(price)); }}><label className="price-input">Giá theo tháng (VND)<input autoFocus type="number" min="0" step="1000" required value={price} onChange={(event) => setPrice(event.target.value)} /></label><DialogFooter className="mt-6"><DialogClose asChild><Button type="button" variant="outline">Hủy</Button></DialogClose><Button type="submit"><Check size={16} />Lưu thay đổi</Button></DialogFooter></form>}</DialogContent></Dialog>;
}
