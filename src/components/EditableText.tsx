import React, { useState } from 'react';
import { renderMath } from '../utils/math';

interface EditableTextProps {
  text: string;
  onSave?: (value: string) => void;
  isEditable?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const EditableText: React.FC<EditableTextProps> = ({ text, onSave, isEditable = false, className = '', style }) => {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState(text);

  if (isEditable && editing) {
    return (
      <textarea
        autoFocus
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onBlur={() => {
          setEditing(false);
          onSave?.(val);
        }}
        className="w-full bg-surface-1 border border-brand rounded-lg p-2 text-sm text-white font-inherit"
        rows={Math.max(2, val.split('\n').length)}
      />
    );
  }

  return (
    <div
      className={`${className} ${isEditable ? 'cursor-text hover:bg-status-warning/10 hover:outline hover:outline-1 hover:outline-dashed hover:outline-status-warning rounded' : ''}`}
      style={style}
      onClick={() => {
        if (isEditable) {
          setEditing(true);
          setVal(text);
        }
      }}
      dangerouslySetInnerHTML={{ __html: renderMath(text) }}
    />
  );
};
