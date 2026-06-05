"use client";

import { useState, useEffect, useCallback } from "react";
import { Phone, Calendar, TrendingUp, RefreshCw } from "lucide-react";
import MetricCard from "./MetricCard";
import LogoutButton from "./LogoutButton";

type DateRange = "today" | "thisweek" | "thismonth";

interface UserMetrics {
  name: string;
  calls: number;
  termine: number;
  opportunities: number;
}

interface DashboardMetrics {
  renney: UserMetrics;
  karib: UserMetrics;
}

const RANGES: { key: DateRange; label: string }[] = [
  { key: "today", label: "Heute" },
  { key: "thisweek", label: "Diese Woche" },
  { key: "thismonth", label: "Dieser Monat" },
];

function PersonColumn({ metrics, loading }: { metrics: UserMetrics | null; loading: boolean }) {
  return (
    <div className="flex flex-col gap-4">
      <MetricCard label="Anwahlen" value={metrics?.calls ?? null} icon={Phone} loading={loading} />
      <MetricCard label="Termine gelegt" value={metrics?.termine ?? null} icon={Calendar} loading={loading} accent />
      <MetricCard label="Opportunities" value={metrics?.opportunities ?? null} icon={TrendingUp} loading={loading} />
    </div>
  );
}

export default function DashboardContent({ userEmail }: { userEmail: string }) {
  const [range, setRange] = useState<DateRange>("today");
  const [data, setData] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/close/metrics?range=${range}`);
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error ?? "Fehler beim Laden");
      }
      setData(await res.json());
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unbekannter Fehler");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => { load(); }, [load]);

  const fmt = (d: Date) => d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="min-h-screen bg-[#f0f4ff]">
      {/* Header */}
      <header className="bg-[#1e3a8a] shadow-lg">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">Vertriebs-Dashboard</h1>
            <p className="text-blue-300 text-xs mt-0.5">{userEmail}</p>
          </div>
          <div className="flex items-center gap-3">
            {lastUpdated && (
              <span className="text-blue-300 text-xs hidden sm:block">
                Stand: {fmt(lastUpdated)}
              </span>
            )}
            <button
              onClick={load} disabled={loading}
              className="p-2 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 transition disabled:opacity-40"
              title="Aktualisieren"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <LogoutButton />
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {/* Zeitraum-Tabs */}
        <div className="flex gap-2 mb-8 bg-white rounded-xl p-1 border border-blue-100 shadow-sm w-fit">
          {RANGES.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setRange(key)}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${
                range === key
                  ? "bg-[#1e3a8a] text-white shadow-md"
                  : "text-[#1e3a8a] hover:bg-blue-50"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Fehlermeldung */}
        {error && (
          <div className="mb-6 px-5 py-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* Vergleichs-Grid */}
        <div className="grid grid-cols-2 gap-6">
          {/* Renney */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 rounded-full bg-[#1e3a8a]" />
              <h2 className="text-lg font-bold text-[#1e3a8a]">Renney</h2>
            </div>
            <PersonColumn metrics={data?.renney ?? null} loading={loading} />
          </div>

          {/* Karib */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 rounded-full bg-blue-400" />
              <h2 className="text-lg font-bold text-[#1e3a8a]">Karib</h2>
            </div>
            <PersonColumn metrics={data?.karib ?? null} loading={loading} />
          </div>
        </div>

        {/* Legende / Erklärung */}
        <div className="mt-8 bg-white rounded-xl border border-blue-100 px-5 py-4 shadow-sm">
          <p className="text-xs text-blue-300 leading-relaxed">
            <span className="font-semibold text-[#1e3a8a]">Anwahlen</span> = abgeschickte Call-Protokolle in Close ·{" "}
            <span className="font-semibold text-[#1e3a8a]">Termine gelegt</span> = Calls mit „Setting vereinbart am" im Entscheider-Feld ·{" "}
            <span className="font-semibold text-[#1e3a8a]">Opportunities</span> = neu erstellt (gefiltert nach Ersteller)
          </p>
        </div>
      </div>
    </div>
  );
}
