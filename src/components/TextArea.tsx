import React from 'react';
import { Copy, Volume2, VolumeX } from 'lucide-react';

interface TextAreaProps {
  value: string;
  onChange?: (value: string) => void;
  placeholder: string;
  label: string;
  readOnly?: boolean;
  onCopy?: () => void;
  onSpeak?: () => void;
  speaking?: boolean;
  supportsSpeech?: boolean;
}

export const TextArea: React.FC<TextAreaProps> = ({
  value,
  onChange,
  placeholder,
  label,
  readOnly = false,
  onCopy,
  onSpeak,
  speaking = false,
  supportsSpeech = false
}) => {
  return (
    <div className="relative">
      <div className="flex items-center justify-between mb-2">
        <label className="block text-sm font-medium text-slate-700">
          {label}
        </label>
        {value && (
          <div className="flex gap-2">
            {supportsSpeech && onSpeak && (
              <button
                onClick={onSpeak}
                className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors duration-200"
                title={speaking ? "Stop speaking" : "Listen"}
              >
                {speaking ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>
            )}
            {onCopy && (
              <button
                onClick={onCopy}
                className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors duration-200"
                title="Copy text"
              >
                <Copy className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
      <textarea
        value={value}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        placeholder={placeholder}
        readOnly={readOnly}
        className={`w-full h-32 px-4 py-3 border border-slate-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 ${
          readOnly 
            ? 'bg-slate-50 text-slate-700' 
            : 'bg-white hover:border-slate-300'
        }`}
      />
    </div>
  );
};