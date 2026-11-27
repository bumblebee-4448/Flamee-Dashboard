import { initialPlans, mockUsers, type PlanId } from './mockData';

export type Month = '10' | '11';
export const monthLabel = (month: Month) => `Tháng ${month}, 2026`;
export const money = (value: number) => new Intl.NumberFormat('vi-VN').format(value) + 'đ';
export const integer = (value: number) => new Intl.NumberFormat('vi-VN').format(value);

// Explicit illustrative analytics for the two complete calendar months.
// An active person has at least one session; a session is one app visit.
const sessionBuckets: Record<Month, number[]> = {
  '10': [5, 7, 4, 6, 8, 5, 6, 4, 7, 6, 8, 5, 7, 4, 6, 5, 7, 8, 6, 4, 7, 5, 6, 8, 5, 7, 4, 6, 7, 5, 6],
  '11': [6, 8, 7, 9, 6, 8, 7, 9, 10, 8, 7, 9, 6, 8, 10, 7, 9, 8, 11, 9, 8, 7, 10, 9, 8, 10, 9, 11, 8, 10],
};
export const featureCatalog = [
  { id: 'checkin', label: 'Check-in cảm xúc', short: 'Check-in', october: { people: 18, actions: 92 }, november: { people: 23, actions: 138 } },
  { id: 'memory', label: 'Kỷ niệm', short: 'Kỷ niệm', october: { people: 15, actions: 36 }, november: { people: 20, actions: 54 } },
  { id: 'nudge', label: 'Smart Nudge', short: 'Smart Nudge', october: { people: 13, actions: 28 }, november: { people: 19, actions: 45 } },
  { id: 'mission', label: 'Nhiệm vụ nhỏ', short: 'Nhiệm vụ', october: { people: 11, actions: 24 }, november: { people: 18, actions: 42 } },
] as const;

export function analyticsFor(month: Month, prices = initialPlans) {
  const cutoff = month === '10' ? '2026-10-31' : '2026-11-30';
  const accounts = mockUsers.filter((user) => user.joinedAt <= cutoff);
  // Two existing Gắn kết members upgrade to Trọn vẹn in November.
  const octConnection = new Set(['FL-1003', 'FL-1002']);
  const subscriptions = accounts.map((user, index) => {
    const planId: PlanId = month === '10' && octConnection.has(user.id) ? 'connection' : user.planId;
    const joinedThisMonth = user.joinedAt.startsWith(`2026-${month}`);
    const day = Math.max(index + 1, joinedThisMonth ? Number(user.joinedAt.slice(-2)) : 1);
    return { userId: user.id, planId, day, amount: prices.find((plan) => plan.id === planId)!.price };
  });
  const counts = { basic: 0, connection: 0, complete: 0 };
  subscriptions.forEach((subscription) => { counts[subscription.planId]++; });
  const newAccounts = accounts.filter((user) => user.joinedAt.startsWith(`2026-${month}`));
  const activeIds = accounts.filter((user) => user.status === 'Hoạt động').slice(0, month === '10' ? 22 : 27).map((user) => user.id);
  const daily = sessionBuckets[month].map((sessions, index) => ({
    day: index + 1,
    sessions,
    revenue: subscriptions.filter((subscription) => subscription.day <= index + 1).reduce((sum, subscription) => sum + subscription.amount, 0),
  }));
  const features = featureCatalog.map((feature) => ({ id: feature.id, label: feature.label, short: feature.short, ...(month === '10' ? feature.october : feature.november) }));
  return {
    month, counts, accounts: accounts.length, newAccounts: newAccounts.length,
    paid: counts.connection + counts.complete,
    revenue: subscriptions.reduce((sum, subscription) => sum + subscription.amount, 0),
    active: activeIds.length, sessions: daily.reduce((sum, day) => sum + day.sessions, 0),
    daily, features,
    engaged: month === '10' ? 19 : 25,
    returning: month === '10' ? 17 : 20,
    averageMinutes: month === '10' ? 5.8 : 7.2,
  };
}
