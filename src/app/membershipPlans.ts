export type MembershipPlan = { id: 'basic' | 'connection' | 'complete'; name: string; description: string; price: number };

export const membershipPlans: MembershipPlan[] = [
  { id: 'basic', name: 'Cơ bản', description: 'Bắt đầu cùng nhau, hoàn toàn miễn phí.', price: 0 },
  { id: 'connection', name: 'Gắn kết', description: 'Thêm không gian cho những điều chung.', price: 79000 },
  { id: 'complete', name: 'Trọn vẹn', description: 'Cá nhân hóa trọn vẹn chuyện hai mình.', price: 129000 },
];
