import React, { useState, useMemo, useEffect } from 'react';
import { 
  Scan, 
  Search, 
  PackagePlus, 
  PackageMinus, 
  History, 
  MapPin, 
  LogOut, 
  ChevronLeft,
  Package,
  User as UserIcon,
  ArrowUpDown
} from 'lucide-react';

import { InventoryItem, TransactionLog, TransactionType, User } from './types';
import { INITIAL_INVENTORY, MOCK_USERS, generateTransactionCode } from './services/inventoryData';
import { BigButton } from './components/BigButton';
import { Scanner } from './components/Scanner';
import { NumericKeypad } from './components/NumericKeypad';

// --- Types for App State ---
type View = 'LOGIN' | 'HOME' | 'DETAIL' | 'TRANSACTION';

// --- Main Component ---
const App: React.FC = () => {
  // Global State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>('LOGIN');
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [logs, setLogs] = useState<TransactionLog[]>([]);
  
  // View State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [transactionType, setTransactionType] = useState<TransactionType>(TransactionType.IN);
  const [isScanning, setIsScanning] = useState(false);
  
  // Transaction State
  const [txQuantity, setTxQuantity] = useState(0);
  const [txLocation, setTxLocation] = useState('');

  // --- Helpers ---
  
  const handleLogin = (userId: string) => {
    // Simplified login for demo
    const user = MOCK_USERS.find(u => u.id === userId) || MOCK_USERS[0];
    setCurrentUser(user);
    setCurrentView('HOME');
  };

  const handleScan = (code: string) => {
    setIsScanning(false);
    setSearchQuery(code);
    // Auto-search logic
    const item = inventory.find(i => i.barcode === code || i.id === code);
    if (item) {
      setSelectedItem(item);
      setCurrentView('DETAIL');
    } else {
      alert('등록되지 않은 바코드입니다.');
    }
  };

  const startTransaction = (type: TransactionType) => {
    if (!selectedItem) return;
    setTransactionType(type);
    setTxQuantity(0);
    setTxLocation(selectedItem.location); // Default to current location
    setCurrentView('TRANSACTION');
  };

  const confirmTransaction = () => {
    if (!selectedItem || !currentUser || txQuantity <= 0) return;

    const newQuantity = transactionType === TransactionType.IN 
      ? selectedItem.totalQuantity + txQuantity
      : selectedItem.totalQuantity - txQuantity;

    if (newQuantity < 0) {
      alert('재고가 부족합니다.');
      return;
    }

    // Update Inventory
    const updatedInventory = inventory.map(item => 
      item.id === selectedItem.id 
        ? { ...item, totalQuantity: newQuantity, location: txLocation, lastUpdated: new Date().toISOString() }
        : item
    );
    setInventory(updatedInventory);

    // Create Log
    const newLog: TransactionLog = {
      id: Date.now().toString(),
      itemId: selectedItem.id,
      type: transactionType,
      quantity: txQuantity,
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      userName: currentUser.name,
      location: txLocation,
      transactionCode: generateTransactionCode()
    };
    setLogs([newLog, ...logs]);

    // Go back
    setSelectedItem(updatedInventory.find(i => i.id === selectedItem.id) || null);
    setCurrentView('DETAIL');
  };

  const sortedInventory = useMemo(() => {
    return [...inventory]
      .filter(i => 
        i.name.includes(searchQuery) || 
        i.id.includes(searchQuery) || 
        i.barcode.includes(searchQuery)
      )
      .sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime());
  }, [inventory, searchQuery]);


  // --- Render Views ---

  if (currentView === 'LOGIN') {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center p-6">
        <div className="mb-10 text-center">
          <div className="bg-brand-600 w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Package className="text-white w-10 h-10" />
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Code & Touch</h1>
          <p className="text-gray-500 mt-2">물류 관리 시스템 v1.0</p>
        </div>

        <div className="space-y-4">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-2">직원 ID 선택</label>
            <div className="grid grid-cols-1 gap-3">
              {MOCK_USERS.map(user => (
                <button
                  key={user.id}
                  onClick={() => handleLogin(user.id)}
                  className="flex items-center p-4 border-2 border-gray-200 rounded-xl hover:border-brand-500 hover:bg-brand-50 transition-all text-left"
                >
                  <div className="bg-gray-100 p-2 rounded-full mr-4">
                    <UserIcon size={24} className="text-gray-600" />
                  </div>
                  <div>
                    <div className="font-bold text-lg">{user.name}</div>
                    <div className="text-sm text-gray-500">{user.role}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col max-w-md mx-auto relative shadow-2xl overflow-hidden">
      {/* Header */}
      <header className="bg-white px-4 py-4 shadow-sm z-30 sticky top-0 flex items-center justify-between">
        {currentView === 'HOME' ? (
          <div className="flex items-center gap-2">
            <div className="bg-brand-600 p-2 rounded-lg">
               <Package className="text-white w-5 h-5" />
            </div>
            <span className="font-bold text-xl text-gray-800">Code & Touch</span>
          </div>
        ) : (
          <button 
            onClick={() => currentView === 'TRANSACTION' ? setCurrentView('DETAIL') : setCurrentView('HOME')} 
            className="flex items-center gap-1 text-gray-600 font-semibold active:opacity-50"
          >
            <ChevronLeft size={28} />
            <span className="text-lg">뒤로</span>
          </button>
        )}
        
        <div className="flex items-center gap-3">
           {currentUser && (
             <div className="flex flex-col items-end">
               <span className="text-xs text-gray-400">담당자</span>
               <span className="text-sm font-bold text-gray-800">{currentUser.name}</span>
             </div>
           )}
           <button onClick={() => setCurrentView('LOGIN')} className="text-gray-400 p-1">
             <LogOut size={20} />
           </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-24 scroll-smooth">
        
        {/* HOME VIEW */}
        {currentView === 'HOME' && (
          <div className="p-4 space-y-4">
            {/* Search & Scan */}
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={24} />
                <input
                  type="text"
                  placeholder="품번, 명칭 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 text-lg rounded-xl border-2 border-gray-200 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 outline-none transition-all"
                />
              </div>
              <button 
                onClick={() => setIsScanning(true)}
                className="bg-gray-900 text-white p-4 rounded-xl shadow-lg active:scale-95 transition-transform"
              >
                <Scan size={28} />
              </button>
            </div>

            {/* List Header */}
            <div className="flex justify-between items-center mt-6 mb-2">
              <h2 className="text-gray-500 font-bold text-sm uppercase tracking-wider">
                최근 재고 목록 ({sortedInventory.length})
              </h2>
              <button className="flex items-center gap-1 text-brand-600 text-sm font-bold">
                <ArrowUpDown size={14} /> 정렬: 최근순
              </button>
            </div>

            {/* Inventory List */}
            <div className="space-y-3">
              {sortedInventory.map(item => (
                <div 
                  key={item.id} 
                  onClick={() => { setSelectedItem(item); setCurrentView('DETAIL'); }}
                  className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 active:bg-gray-50 active:scale-[0.99] transition-all cursor-pointer flex justify-between items-center"
                >
                  <div>
                     <div className="flex items-center gap-2 mb-1">
                       <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded font-bold">{item.location}</span>
                       <span className="text-brand-600 font-bold text-sm">{item.id}</span>
                     </div>
                     <h3 className="font-bold text-lg text-gray-800 leading-tight">{item.name}</h3>
                     <p className="text-gray-400 text-sm mt-1 truncate max-w-[200px]">{item.description}</p>
                  </div>
                  <div className="text-right pl-4">
                    <div className="text-2xl font-black text-gray-800">{item.totalQuantity}</div>
                    <div className="text-xs text-gray-400">개</div>
                  </div>
                </div>
              ))}
              {sortedInventory.length === 0 && (
                <div className="text-center py-20 text-gray-400">
                  <p>검색 결과가 없습니다.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* DETAIL VIEW */}
        {currentView === 'DETAIL' && selectedItem && (
          <div className="p-4 space-y-6">
            {/* Item Card */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                 <div>
                    <span className="text-brand-600 font-bold text-lg">{selectedItem.id}</span>
                    <h2 className="text-2xl font-bold text-gray-900 leading-tight mt-1">{selectedItem.name}</h2>
                 </div>
                 <div className="bg-gray-100 p-3 rounded-2xl text-center min-w-[80px]">
                    <span className="block text-xs text-gray-500 font-bold uppercase">구역</span>
                    <span className="block text-2xl font-black text-gray-800">{selectedItem.location}</span>
                 </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-2xl mb-6">
                <div>
                   <span className="text-xs text-gray-500">현재 재고</span>
                   <div className="text-3xl font-black text-gray-900">{selectedItem.totalQuantity}</div>
                </div>
                <div>
                   <span className="text-xs text-gray-500">카테고리</span>
                   <div className="text-lg font-bold text-gray-700">{selectedItem.category}</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-4">
                <BigButton 
                   label="입고" 
                   subLabel="재고 추가"
                   variant="success" 
                   icon={<PackagePlus size={32} />} 
                   onClick={() => startTransaction(TransactionType.IN)}
                />
                <BigButton 
                   label="출고" 
                   subLabel="재고 사용"
                   variant="danger" 
                   icon={<PackageMinus size={32} />} 
                   onClick={() => startTransaction(TransactionType.OUT)}
                />
              </div>
            </div>

            {/* History List */}
            <div>
               <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                 <History size={18} /> 최근 이력
               </h3>
               <div className="space-y-3">
                 {logs.filter(l => l.itemId === selectedItem.id).slice(0, 5).map(log => (
                   <div key={log.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                         <div className={`w-10 h-10 rounded-full flex items-center justify-center ${log.type === 'IN' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                            {log.type === 'IN' ? <PackagePlus size={20}/> : <PackageMinus size={20}/>}
                         </div>
                         <div>
                            <div className="font-bold text-gray-800 flex items-center gap-2">
                                {log.type === 'IN' ? '입고' : '출고'} 
                                <span className="text-xs font-normal text-gray-400 bg-gray-100 px-1 rounded">{log.transactionCode}</span>
                            </div>
                            <div className="text-xs text-gray-500">{new Date(log.timestamp).toLocaleString()} • {log.userName}</div>
                         </div>
                      </div>
                      <div className={`text-xl font-bold ${log.type === 'IN' ? 'text-green-600' : 'text-red-600'}`}>
                         {log.type === 'IN' ? '+' : '-'}{log.quantity}
                      </div>
                   </div>
                 ))}
                 {logs.filter(l => l.itemId === selectedItem.id).length === 0 && (
                   <div className="text-gray-400 text-sm text-center py-4">이력이 없습니다.</div>
                 )}
               </div>
            </div>
          </div>
        )}

        {/* TRANSACTION VIEW */}
        {currentView === 'TRANSACTION' && selectedItem && (
          <div className="flex flex-col h-full bg-white">
             <div className="p-6 flex-1 bg-gray-50">
                <div className="text-center mb-6">
                   <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold mb-2 ${transactionType === 'IN' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {transactionType === 'IN' ? '입고 처리 중' : '출고 처리 중'}
                   </span>
                   <h2 className="text-2xl font-bold text-gray-900">{selectedItem.name}</h2>
                   <div className="text-gray-500 mt-1">현재수량: {selectedItem.totalQuantity}</div>
                </div>

                {/* Location Display/Edit */}
                <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex items-center justify-between">
                   <div className="flex items-center gap-3 text-gray-500">
                      <MapPin size={24} />
                      <span className="font-medium">위치(구역)</span>
                   </div>
                   <div className="relative">
                      {transactionType === 'IN' ? (
                        <select 
                            value={txLocation}
                            onChange={(e) => setTxLocation(e.target.value)}
                            className="appearance-none bg-gray-50 border border-gray-300 rounded-lg py-2 pl-4 pr-8 font-bold text-lg text-gray-900 focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                        >
                            <option value="A-01">A-01</option>
                            <option value="B-12">B-12</option>
                            <option value="S-05">S-05</option>
                            <option value="Z-00">Z-00</option>
                        </select>
                      ) : (
                        <span className="font-black text-xl text-gray-900 px-4">{txLocation}</span>
                      )}
                   </div>
                </div>

                {/* Quantity Display */}
                <div className="text-center py-4">
                   <div className="text-sm text-gray-500 mb-1">수량 입력</div>
                   <div className={`text-6xl font-black ${transactionType === 'IN' ? 'text-green-600' : 'text-red-600'}`}>
                      {txQuantity > 0 ? txQuantity : <span className="text-gray-300">0</span>}
                   </div>
                </div>
             </div>
             
             {/* Keypad */}
             <div className="bg-white border-t border-gray-200 z-40">
                <NumericKeypad 
                  value={txQuantity} 
                  onChange={setTxQuantity}
                  onConfirm={confirmTransaction}
                />
             </div>
          </div>
        )}
      </main>

      {/* Overlay: Scanner */}
      {isScanning && (
        <Scanner 
          onScan={handleScan}
          onClose={() => setIsScanning(false)}
        />
      )}
    </div>
  );
};

export default App;
