export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f0f4ff] flex items-center justify-center">
      {children}
    </div>
  );
}
