// Imports
import type { LucideIcon } from "lucide-react";
//-------------------------------------------

// Weather icon mapping
type Props = {
  icon: LucideIcon;
  label: string;
  value: string;
};

export default function WeatherDetail({ icon: Icon, label, value }: Props) {
  return (
    <li className="flex items-center gap-2 text-sm">
      <Icon className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
      <span className="text-slate-500 dark:text-slate-400">{label}</span>
      <span className="ml-auto font-medium text-slate-900 dark:text-slate-100">
        {value}
      </span>
    </li>
  );
}
