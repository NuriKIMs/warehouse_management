export enum TransactionType {
  IN = 'IN',
  OUT = 'OUT'
}

export interface TransactionLog {
  id: string;
  itemId: string;
  type: TransactionType;
  quantity: number;
  timestamp: string; // ISO String
  userId: string;
  userName: string;
  location: string;
  transactionCode: string; // 거래명세서 코드
}

export interface InventoryItem {
  id: string; // 품번
  name: string; // 제품명 (소화기, 차치기 등)
  description: string;
  category: string;
  totalQuantity: number;
  location: string; // 구역 (A-01, etc)
  barcode: string;
  lastUpdated: string;
}

export interface User {
  id: string;
  name: string;
  role: 'STAFF' | 'MANAGER';
}
