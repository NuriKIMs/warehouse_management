import React from 'react';

interface BigButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'neutral';
  fullWidth?: boolean;
  icon?: React.ReactNode;
  label: string;
  subLabel?: string;
}

export const BigButton: React.FC<BigButtonProps> = ({
  variant = 'primary',
  fullWidth = false,
  icon,
  label,
  subLabel,
  className = '',
  ...props
}) => {
  const baseStyles = "relative flex flex-col items-center justify-center p-4 rounded-2xl transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 shadow-sm border-2";
  
  const variants = {
    primary: "bg-brand-600 border-brand-700 text-white hover:bg-brand-700",
    secondary: "bg-white border-gray-200 text-gray-800 hover:bg-gray-50",
    success: "bg-green-600 border-green-700 text-white hover:bg-green-700",
    danger: "bg-red-500 border-red-600 text-white hover:bg-red-600",
    neutral: "bg-gray-200 border-gray-300 text-gray-800 hover:bg-gray-300",
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {icon && <div className="mb-2 opacity-90">{icon}</div>}
      <span className="text-xl font-bold leading-tight">{label}</span>
      {subLabel && <span className="text-sm opacity-80 mt-1 font-medium">{subLabel}</span>}
    </button>
  );
};
