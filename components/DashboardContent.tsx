"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Phone,
  TrendingUp,
  Calendar,
  Trophy,
  RefreshCw,
  BarChart3,
} from "lucide-react";
import MetricCard from "./MetricCard";
import LogoutButton from "./LogoutButton";

type DateRange = "today" | "last7days" | "thismonth";

interface Metrics {
  calls: number;
  opportunitiesCreated: number;
  meetings: number;
  wonDeals: number;
}

const rangeLabels: Record<DateRange, string> = {
  today: "Heute",
  last7days: "Letzte 7 Tage",
  thismonth: "Laufender Monat",
};

export default function DashboardContent({ userEmail }: { userEmail: string }) {
  const [range, setRange] = useState<DateRange>("today");
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const loadMetrics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/close/metrics?range=${range}`);
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Unbekannter Fehler");
      }
      const data: Metrics = await res.json();
      setMetrics(data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Fehler beim Laden");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    loadMetrics();
  }, [loadMetrics]);

  const formatTime = (d: Date) =>
    d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="min-h-screen bg-[#0a0f1e]">
      {/* Hintergrund-Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-blue-900/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-0 w-[400px] h-[400px] bg-purple-900/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <header className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-600/20 border border-blue-500/30">
              <BarChart3 className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Close Dashboard</h1>
              <p className="text-xs text-gray-500">{userEmail}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {lastUpdated && (
              <span className="text-xs text-gray-500 hidden sm:block">
                Aktualisiert: {formatTime(lastUpdated)}
              </span>
            )}
            <button
              onClick={loadMetrics}
              disabled={loading}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition disabled:opacity-50"
              title="Neu laden"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
            <LogoutButton />
          </div>
        </header>

        {/* Zeitraum-Auswahl */}
        <div className="flex gap-2 mb-8 p-1 rounded-xl bg-white/5 border border-white/10 w-fit">
          {(Object.keys(rangeLabels) as DateRange[]).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                range === r
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {rangeLabels[r]}
            </button>
          ))}
        </div>

        {/* Fehler-Banner */}
        {error && (
          <div className="mb-6 px-5 py-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Metriken-Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <MetricCard
            title="Anwahlen"
            value={metrics?.calls ?? null}
            icon={Phone}
            color="blue"
            loading={loading}
            description={`Anrufe – ${rangeLabels[range]}`}
          />
          <MetricCard
            title="Opportunities"
            value={metrics?.opportunitiesCreated ?? null}
            icon={TrendingUp}
            color="purple"
            loading={loading}
            description={`Erstellt – ${rangeLabels[range]}`}
          />
          <MetricCard
            title="Termine"
            value={metrics?.meetings ?? null}
            icon={Calendar}
            color="orange"
            loading={loading}
            description={`Meetings – ${rangeLabels[range]}`}
          />
          <MetricCard
            title="Won Deals"
            value={metrics?.wonDeals ?? null}
            icon={Trophy}
            color="green"
            loading={loading}
            description={`Gewonnen – ${rangeLabels[range]}`}
          />
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-xs text-gray-600">
          Daten live von{" "}
          <span className="text-gray-500">Close CRM API</span> · Automatische
          Revalidierung alle 60 Sekunden
        </footer>
      </div>
    </div>
  );
}
