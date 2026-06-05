"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setError(error.message); setLoading(false); return; }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="w-full max-w-sm px-6">
      {/* Logo / Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#1e3a8a] mb-4 shadow-lg">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-[#1e3a8a]">Vertriebs-Dashboard</h1>
        <p className="text-sm text-blue-400 mt-1">Close CRM · Renney & Karib</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-blue-100 p-8">
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1.5">E-Mail</label>
            <input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              required placeholder="du@beispiel.de"
              className="w-full px-4 py-2.5 rounded-xl border border-blue-200 text-[#1e3a8a] placeholder-blue-300
                focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition bg-blue-50/30"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-[#1e3a8a] mb-1.5">Passwort</label>
            <input
              type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              required placeholder="••••••••"
              className="w-full px-4 py-2.5 rounded-xl border border-blue-200 text-[#1e3a8a] placeholder-blue-300
                focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition bg-blue-50/30"
            />
          </div>
          {error && (
            <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">{error}</div>
          )}
          <button
            type="submit" disabled={loading}
            className="w-full py-2.5 rounded-xl bg-[#1e3a8a] hover:bg-[#1e40af] disabled:opacity-60
              text-white font-semibold transition flex items-center justify-center gap-2 shadow-md"
          >
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Anmelden…</> : "Anmelden"}
          </button>
        </form>
      </div>
    </div>
  );
}
