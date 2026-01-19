import { TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

export const Textarea = ({ label, className = '', ...props }: TextareaProps) => {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <label className="text-sm font-medium text-gray-300">{label}</label>
      )}
      <textarea
        className={`bg-accent border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary resize-none ${className}`}
        {...props}
      />
    </div>
  );
};
