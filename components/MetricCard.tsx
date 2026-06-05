import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: number | null;
  icon: LucideIcon;
  color: "blue" | "green" | "purple" | "orange";
  loading: boolean;
  description: string;
}

const colorMap = {
  blue: {
    bg: "bg-blue-600/10",
    border: "border-blue-500/20",
    icon: "text-blue-400",
    glow: "shadow-blue-500/5",
    bar: "bg-blue-500",
    value: "text-blue-100",
  },
  green: {
    bg: "bg-emerald-600/10",
    border: "border-emerald-500/20",
    icon: "text-emerald-400",
    glow: "shadow-emerald-500/5",
    bar: "bg-emerald-500",
    value: "text-emerald-100",
  },
  purple: {
    bg: "bg-purple-600/10",
    border: "border-purple-500/20",
    icon: "text-purple-400",
    glow: "shadow-purple-500/5",
    bar: "bg-purple-500",
    value: "text-purple-100",
  },
  orange: {
    bg: "bg-amber-600/10",
    border: "border-amber-500/20",
    icon: "text-amber-400",
    glow: "shadow-amber-500/5",
    bar: "bg-amber-500",
    value: "text-amber-100",
  },
};

export default function MetricCard({
  title,
  value,
  icon: Icon,
  color,
  loading,
  description,
}: MetricCardProps) {
  const c = colorMap[color];

  return (
    <div
      className={`relative rounded-2xl border ${c.border} bg-[#111827] p-6 shadow-xl ${c.glow} hover:border-opacity-50 transition-all duration-300`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`p-2.5 rounded-xl ${c.bg}`}>
          <Icon className={`w-5 h-5 ${c.icon}`} />
        </div>
      </div>

      <div className="space-y-1">
        {loading ? (
          <div className="flex flex-col gap-2">
            <div className="h-9 w-20 bg-white/5 rounded-lg animate-pulse" />
            <div className="h-4 w-32 bg-white/5 rounded animate-pulse" />
          </div>
        ) : (
          <>
            <p className={`text-4xl font-bold tracking-tight ${c.value}`}>
              {value?.toLocaleString("de-DE") ?? "—"}
            </p>
            <p className="text-sm font-medium text-gray-300">{title}</p>
            <p className="text-xs text-gray-500">{description}</p>
          </>
        )}
      </div>

      <div className={`absolute bottom-0 left-0 right-0 h-0.5 rounded-b-2xl ${c.bar} opacity-30`} />
    </div>
  );
}
