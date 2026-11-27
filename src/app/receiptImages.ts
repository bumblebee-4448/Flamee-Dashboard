import type { PaymentRecord } from './paymentData';

const images = import.meta.glob<string>('../assets/receipts/*.jpg', {
  eager: true,
  query: '?url',
  import: 'default',
});

export function receiptImage(record: PaymentRecord) {
  return images[`../assets/receipts/${record.id}.jpg`];
}
