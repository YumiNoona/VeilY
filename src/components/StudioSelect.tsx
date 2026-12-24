import type { ReactNode } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

type Option = { value: string; label: string; icon?: ReactNode };

export function StudioSelect({ label, value, options, onChange }: {
  label: string; value: string; options: Option[]; onChange: (value: string) => void;
}) {
  return <Select value={value} onValueChange={onChange}>
    <SelectTrigger aria-label={label} data-value={value} className="studio-select">
      <SelectValue />
    </SelectTrigger>
    <SelectContent collisionPadding={10}>
      {options.map(item => <SelectItem key={item.value} value={item.value} textValue={item.label}>
        <span className="flex min-w-0 items-center gap-2.5">{item.icon}<span className="truncate">{item.label}</span></span>
      </SelectItem>)}
    </SelectContent>
  </Select>;
}
