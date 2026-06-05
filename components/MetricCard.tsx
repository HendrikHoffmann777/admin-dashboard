import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: number | null;
  icon: LucideIcon;
  loading: boolean;
  accent?: boolean;
}

export default function MetricCard({ label, value, icon: Icon, loading, accent = false }: MetricCardProps) {
  return (
    <div className={`
      bg-white rounded-2xl border shadow-sm p-6 flex flex-col gap-3
      ${accent
        ? "border-blue-300 shadow-blue-100 shadow-md"
        : "border-blue-100 hover:border-blue-200 hover:shadow-md"
      }
      transition-all duration-200
    `}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center
        ${accent ? "bg-[#1e3a8a]" : "bg-blue-50"}`}>
        <Icon className={`w-5 h-5 ${accent ? "text-white" : "text-[#1e3a8a]"}`} />
      </div>

      {loading ? (
        <>
          <div className="h-10 w-16 rounded-lg bg-blue-50 animate-pulse" />
          <div className="h-4 w-24 rounded bg-blue-50 animate-pulse" />
        </>
      ) : (
        <>
          <p className="text-4xl font-bold text-[#1e3a8a] tabular-nums leading-none">
            {value ?? "—"}
          </p>
          <p className="text-sm font-medium text-blue-400">{label}</p>
        </>
      )}
    </div>
  );
}
