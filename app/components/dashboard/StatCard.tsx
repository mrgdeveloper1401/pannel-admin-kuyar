// app/components/dashboard/StatCard.tsx
import { type LucideIcon } from "lucide-react";
import { Card } from "../ui/Card";

interface Props {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "brand" | "emerald" | "rose" | "blue" | "amber";
  hint?: string;
}

const tones = {
  // رنگ‌های تیره‌تر برای تم روشن و روشن‌تر برای تم تیره
  brand: "text-brand-600 bg-brand-500/10 dark:text-brand-400",
  emerald: "text-emerald-600 bg-emerald-500/10 dark:text-emerald-400",
  rose: "text-rose-600 bg-rose-500/10 dark:text-rose-400",
  blue: "text-blue-600 bg-blue-500/10 dark:text-blue-400",
  amber: "text-amber-600 bg-amber-500/10 dark:text-amber-400",
};

export function StatCard({ label, value, icon: Icon, tone = "brand", hint }: Props) {
  return (
    // کلاس bg-bg-secondary باعث میشه کارت در تم روشن سفید و در تم تیره تیره بشه
    <Card className="relative overflow-hidden border border-border-subtle bg-bg-secondary p-5 transition-colors duration-300">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-fg-secondary">{label}</p>
          <p className="mt-3 text-3xl font-black text-fg-primary">{value}</p>
          {hint && <p className="mt-1 text-[11px] text-fg-muted">{hint}</p>}
        </div>
        <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tones[tone]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </Card>
  );
}