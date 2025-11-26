import React from 'react';
import { Delete, Check } from 'lucide-react';

interface NumericKeypadProps {
  value: number;
  onChange: (val: number) => void;
  onConfirm: () => void;
}

export const NumericKeypad: React.FC<NumericKeypadProps> = ({ value, onChange, onConfirm }) => {
  const handleNumClick = (num: number) => {
    const newValue = parseInt(`${value}${num}`);
    if (newValue < 99999) onChange(newValue);
  };

  const handleBackspace = () => {
    const str = value.toString();
    if (str.length <= 1) onChange(0);
    else onChange(parseInt(str.slice(0, -1)));
  };

  const handleClear = () => onChange(0);

  const quickAdd = (amount: number) => {
    onChange(value + amount);
  };

  return (
    <div className="flex flex-col gap-3 w-full bg-white p-4 rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.1)] border-t border-gray-100">
      {/* Quick Actions */}
      <div className="flex gap-2 mb-2">
        <button onClick={() => quickAdd(1)} className="flex-1 py-3 bg-gray-100 rounded-xl font-bold text-gray-700 active:bg-gray-200">+1</button>
        <button onClick={() => quickAdd(10)} className="flex-1 py-3 bg-gray-100 rounded-xl font-bold text-gray-700 active:bg-gray-200">+10</button>
        <button onClick={() => quickAdd(50)} className="flex-1 py-3 bg-gray-100 rounded-xl font-bold text-gray-700 active:bg-gray-200">+50</button>
        <button onClick={handleClear} className="flex-1 py-3 bg-red-50 text-red-600 rounded-xl font-bold active:bg-red-100">C</button>
      </div>

      <div className="grid grid-cols-4 gap-2 h-64">
        {[1, 2, 3].map(n => (
          <button key={n} onClick={() => handleNumClick(n)} className="text-2xl font-semibold bg-gray-50 rounded-xl active:bg-gray-200">
            {n}
          </button>
        ))}
        <button onClick={handleBackspace} className="bg-gray-100 text-gray-600 rounded-xl flex items-center justify-center active:bg-gray-200">
            <Delete size={28} />
        </button>

        {[4, 5, 6].map(n => (
          <button key={n} onClick={() => handleNumClick(n)} className="text-2xl font-semibold bg-gray-50 rounded-xl active:bg-gray-200">
            {n}
          </button>
        ))}
         <button className="bg-transparent" disabled></button> {/* Spacer */}

        {[7, 8, 9].map(n => (
          <button key={n} onClick={() => handleNumClick(n)} className="text-2xl font-semibold bg-gray-50 rounded-xl active:bg-gray-200">
            {n}
          </button>
        ))}
        <button className="bg-transparent" disabled></button> {/* Spacer */}

        <button className="bg-transparent" disabled></button> {/* Spacer */}
        <button onClick={() => handleNumClick(0)} className="text-2xl font-semibold bg-gray-50 rounded-xl active:bg-gray-200">
          0
        </button>
        <button className="bg-transparent" disabled></button> {/* Spacer */}
        
        <button 
            onClick={onConfirm} 
            className="fixed bottom-4 right-4 left-4 bg-brand-600 text-white rounded-2xl h-16 shadow-lg flex items-center justify-center gap-2 active:bg-brand-700 z-50 text-xl font-bold"
        >
            <Check size={28} />
            확인
        </button>
      </div>
    </div>
  );
};
