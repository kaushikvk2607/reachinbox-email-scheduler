import { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input = ({ label, className = '', ...props }: InputProps) => {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label className="text-sm font-medium text-gray-300">{label}</label>
      )}
      <input
        className={`bg-accent border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary ${className}`}
        {...props}
      />
    </div>
  );
};
