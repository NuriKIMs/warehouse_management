import { InventoryItem, TransactionLog, TransactionType, User } from '../types';

// Initial Mock Data
export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: 'PART-001',
    name: '고성능 열전환기 (Heat Exchanger)',
    description: '반도체 냉각용 고효율 열전환기',
    category: 'Cooling',
    totalQuantity: 150,
    location: 'A-01',
    barcode: '8801234567891',
    lastUpdated: new Date().toISOString(),
  },
  {
    id: 'PART-002',
    name: '정밀 차단기 (Circuit Breaker)',
    description: '산업용 3상 차단기',
    category: 'Electrical',
    totalQuantity: 42,
    location: 'B-12',
    barcode: '8801234567892',
    lastUpdated: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'PART-003',
    name: 'CO2 소화기 (Fire Extinguisher)',
    description: '전기 화재용 3.5kg',
    category: 'Safety',
    totalQuantity: 8,
    location: 'Z-00',
    barcode: '8801234567893',
    lastUpdated: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 'PART-004',
    name: '웨이퍼 이송 로봇암',
    description: '300mm 웨이퍼용 6축 로봇 팔',
    category: 'Robotics',
    totalQuantity: 2,
    location: 'S-05',
    barcode: '8801234567894',
    lastUpdated: new Date(Date.now() - 43200000).toISOString(),
  }
];

export const MOCK_USERS: User[] = [
  { id: 'u001', name: '김철수', role: 'STAFF' },
  { id: 'u002', name: '이영희', role: 'MANAGER' },
];

export const generateTransactionCode = () => {
  return `TRX-${Date.now().toString(36).toUpperCase()}`;
};