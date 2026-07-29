import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, Home, ArrowLeft } from "lucide-react";
import { logout } from "@/lib/store";
import type { ReactNode } from "react";
import { UsBankLogo } from "@/components/UsBankLogo";

export function BankShell({
  children,
  title,
  back,
  showLogout = true,
}: {
  children: ReactNode;
  title?: string;
  back?: string;
  showLogout?: boolean;
}) {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-brand text-brand-foreground sticky top-0 z-40 shadow">
        <div className="max-w-2xl mx-auto flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-3">
            {back ? (
              <button onClick={() => navigate({ to: back })} aria-label="Back">
                <ArrowLeft className="w-5 h-5" />
              </button>
            ) : (
              <Link to="/dashboard" aria-label="Home">
                <Home className="w-5 h-5" />
              </Link>
            )}
            <UsBankLogo variant="dark" />
          </div>
          {showLogout && (
            <button
              onClick={() => {
                logout();
                navigate({ to: "/login" });
              }}
              className="flex items-center gap-1 text-sm opacity-90 hover:opacity-100"
            >
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          )}
        </div>
      </header>
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-5">
        {title && <h1 className="text-2xl font-bold text-navy mb-4">{title}</h1>}
        {children}
      </main>
      <footer className="text-xs text-muted-foreground text-center py-4 border-t">
        U.S. Bank • Member FDIC • Equal Housing Lender
      </footer>
    </div>
  );
}
