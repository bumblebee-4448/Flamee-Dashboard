export type PlanId = "basic" | "connection" | "complete";

export type MockPlan = {
  id: PlanId;
  name: string;
  description: string;
  price: number;
};

export type MockUser = {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
  planId: PlanId;
  connection: "Đã ghép đôi" | "Đang chờ" | "Chưa ghép đôi";
  status: "Hoạt động" | "Tạm khóa";
};

export const initialPlans: MockPlan[] = [
  { id: "basic", name: "Cơ bản", description: "Bắt đầu cùng nhau, hoàn toàn miễn phí.", price: 0 },
  { id: "connection", name: "Gắn kết", description: "Thêm không gian cho những điều chung.", price: 79_000 },
  { id: "complete", name: "Trọn vẹn", description: "Cá nhân hóa trọn vẹn chuyện hai mình.", price: 129_000 },
];

const people: Array<[string, string, PlanId, MockUser["connection"], MockUser["status"]]> = [
  ["Minh Anh", "minh.anh", "complete", "Đã ghép đôi", "Hoạt động"],
  ["Quốc Bảo", "quoc.bao", "connection", "Đã ghép đôi", "Hoạt động"],
  ["Ngọc Hà", "ngoc.ha", "connection", "Đã ghép đôi", "Hoạt động"],
  ["Tuấn Kiệt", "tuan.kiet", "basic", "Chưa ghép đôi", "Hoạt động"],
  ["Thảo Vy", "thao.vy", "complete", "Đã ghép đôi", "Hoạt động"],
  ["Đức Minh", "duc.minh", "connection", "Đang chờ", "Hoạt động"],
  ["Khánh Linh", "khanh.linh", "connection", "Đã ghép đôi", "Hoạt động"],
  ["Gia Huy", "gia.huy", "basic", "Chưa ghép đôi", "Hoạt động"],
  ["Phương Nhi", "phuong.nhi", "complete", "Đã ghép đôi", "Hoạt động"],
  ["Hoàng Nam", "hoang.nam", "connection", "Đã ghép đôi", "Hoạt động"],
  ["Mai Chi", "mai.chi", "connection", "Đã ghép đôi", "Hoạt động"],
  ["Anh Khoa", "anh.khoa", "basic", "Đang chờ", "Hoạt động"],
  ["Bảo Trân", "bao.tran", "complete", "Đã ghép đôi", "Hoạt động"],
  ["Hải Đăng", "hai.dang", "connection", "Đã ghép đôi", "Hoạt động"],
  ["Yến Nhi", "yen.nhi", "connection", "Đã ghép đôi", "Hoạt động"],
  ["Thanh Tùng", "thanh.tung", "basic", "Chưa ghép đôi", "Hoạt động"],
  ["Mỹ Duyên", "my.duyen", "complete", "Đã ghép đôi", "Hoạt động"],
  ["Đình Phúc", "dinh.phuc", "connection", "Đã ghép đôi", "Hoạt động"],
  ["Lan Anh", "lan.anh", "connection", "Đã ghép đôi", "Hoạt động"],
  ["Trọng Nghĩa", "trong.nghia", "basic", "Chưa ghép đôi", "Tạm khóa"],
  ["Hồng Nhung", "hong.nhung", "complete", "Đã ghép đôi", "Hoạt động"],
  ["Nhật Long", "nhat.long", "connection", "Đã ghép đôi", "Hoạt động"],
  ["Diệu Linh", "dieu.linh", "connection", "Đã ghép đôi", "Hoạt động"],
  ["Minh Quân", "minh.quan", "basic", "Đang chờ", "Hoạt động"],
  ["Uyên Phương", "uyen.phuong", "complete", "Đã ghép đôi", "Hoạt động"],
  ["Thanh Bình", "thanh.binh", "connection", "Đã ghép đôi", "Hoạt động"],
  ["Hoài An", "hoai.an", "connection", "Đã ghép đôi", "Hoạt động"],
  ["Đăng Khôi", "dang.khoi", "complete", "Chưa ghép đôi", "Hoạt động"],
  ["Tú Anh", "tu.anh", "complete", "Đã ghép đôi", "Hoạt động"],
  ["Phúc An", "phuc.an", "connection", "Đã ghép đôi", "Tạm khóa"],
];

const joinedDates = [
  "2026-11-25", "2026-11-24", "2026-11-23", "2026-10-30", "2026-10-26",
  "2026-10-24", "2026-10-20", "2026-09-30", "2026-09-25", "2026-09-20",
  "2026-09-15", "2026-08-29", "2026-08-20", "2026-08-10", "2026-07-27",
  "2026-07-20", "2026-07-12", "2026-07-04", "2026-06-28", "2026-06-23",
  "2026-06-18", "2026-06-14", "2026-06-10", "2026-06-08", "2026-06-05",
  "2026-06-03", "2026-06-02", "2026-06-01", "2026-06-01", "2026-06-01",
];

export const mockUsers: MockUser[] = people.map(([name, handle, planId, connection, status], index) => ({
  id: `FL-${String(1030 - index).padStart(4, "0")}`,
  name,
  email: `${handle}@example.test`,
  joinedAt: joinedDates[index],
  planId,
  connection,
  status,
}));

export const userGrowth = [
  { month: "Thg 6", users: 12, members: 6 },
  { month: "Thg 7", users: 16, members: 10 },
  { month: "Thg 8", users: 19, members: 14 },
  { month: "Thg 9", users: 23, members: 18 },
  { month: "Thg 10", users: 27, members: 21 },
  { month: "Thg 11", users: 30, members: 24 },
];

export const previousMonthPlanCounts: Record<PlanId, number> = {
  basic: 6,
  connection: 15,
  complete: 6,
};

export function countByPlan(users: MockUser[]) {
  return users.reduce<Record<PlanId, number>>((counts, user) => {
    counts[user.planId] += 1;
    return counts;
  }, { basic: 0, connection: 0, complete: 0 });
}

export function monthlyRevenue(counts: Record<PlanId, number>, plans: MockPlan[]) {
  const priceById = Object.fromEntries(plans.map((plan) => [plan.id, plan.price])) as Record<PlanId, number>;
  return (Object.keys(counts) as PlanId[]).reduce((total, id) => total + counts[id] * priceById[id], 0);
}

const initialCounts = countByPlan(mockUsers);
console.assert(mockUsers.length === 30, "Mock dashboard dataset must contain 30 users.");
console.assert(initialCounts.basic === 6 && initialCounts.connection === 15 && initialCounts.complete === 9, "Mock plan distribution must match the dashboard totals.");
console.assert(initialCounts.connection + initialCounts.complete === 24, "Mock paid-member count must be 24.");
console.assert(monthlyRevenue(initialCounts, initialPlans) === 2_346_000, "Mock monthly recurring revenue must reconcile to the plan counts.");
console.assert(userGrowth.at(-1)?.users === mockUsers.length && userGrowth.at(-1)?.members === 24, "Growth chart must end at the current totals.");
