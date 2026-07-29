import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getUser, fmt, type User } from "@/lib/store";
import { isAdmin, adminLogout, approveLoan, ADMIN_EMAIL } from "@/lib/admin";
import { ShieldCheck, LogOut, CheckCircle2, Clock, User as UserIcon, Mail, CreditCard, Banknote } from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin Dashboard — U.S. Bank" }] }),
  component: AdminDashboard,
});

function AdminDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!isAdmin()) {
      navigate({ to: "/admin-login" });
      return;
    }
    setUser(getUser());
  }, [navigate, tick]);

  const maskSSN = (s: string) => (s ? `•••-••-${s.slice(-4)}` : "—");

  const handleApprove = () => {
    if (approveLoan()) setTick((t) => t + 1);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-navy text-white sticky top-0 z-40">
        <div className="max-w-3xl mx-auto flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-2 font-bold">
            <ShieldCheck className="w-5 h-5" /> U.S. Bank Admin
          </div>
          <button
            onClick={() => { adminLogout(); navigate({ to: "/admin-login" }); }}
            className="flex items-center gap-1 text-sm opacity-90 hover:opacity-100"
          >
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-navy">Borrowers & Loans</h1>
            <p className="text-sm text-muted-foreground">Signed in as {ADMIN_EMAIL}</p>
          </div>
        </div>

        {!user ? (
          <div className="mt-6 bg-card border rounded-lg p-6 text-center text-sm text-muted-foreground">
            No borrower accounts yet.
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            <section className="bg-card border rounded-lg p-5">
              <div className="flex items-center gap-2 text-navy font-semibold">
                <UserIcon className="w-5 h-5" /> Borrower information
              </div>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <Row label="Full name" value={`${user.firstName} ${user.otherName || ""} ${user.surname}`.replace(/\s+/g, " ").trim()} />
                <Row label="Username" value={user.username} />
                <Row label={<span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> Email</span>} value={user.email} />
                <Row label="Cellphone" value={user.phone || "—"} />
                <Row label="SSN" value={maskSSN(user.ssn)} />
                <Row label="KYC" value={user.kycComplete ? "Complete" : "Incomplete"} />
                <Row label={<span className="flex items-center gap-1"><CreditCard className="w-3.5 h-3.5" /> Checking</span>} value={fmt(user.checking)} />
                <Row label="Checking 2" value={fmt(user.checking2)} />
                <Row label="Savings" value={fmt(user.savings)} />
              </div>
            </section>

            <section className="bg-card border rounded-lg p-5">
              <div className="flex items-center gap-2 text-navy font-semibold">
                <Banknote className="w-5 h-5" /> Loan application
              </div>

              {!user.loanAgreementSigned ? (
                <div className="mt-3 text-sm text-muted-foreground">No loan application submitted.</div>
              ) : (
                <div className="mt-3 space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <Row label="Requested amount" value={fmt(user.loanAmount)} />
                    <Row label="Term" value={`${user.loanTerm ?? 36} months`} />
                    <Row
                      label="Submitted"
                      value={user.loanRequestedAt ? new Date(user.loanRequestedAt).toLocaleString() : "—"}
                    />
                    <Row
                      label="Status"
                      value={
                        user.loanApproved ? (
                          <span className="inline-flex items-center gap-1 text-green-700 font-semibold">
                            <CheckCircle2 className="w-4 h-4" /> Approved & disbursed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-yellow-700 font-semibold">
                            <Clock className="w-4 h-4" /> Under review (24h)
                          </span>
                        )
                      }
                    />
                  </div>

                  {!user.loanApproved && (
                    <button
                      onClick={handleApprove}
                      className="w-full bg-green-600 hover:bg-green-700 text-white rounded-md font-semibold py-3 flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      Approve loan & disburse {fmt(user.loanAmount)} to primary checking
                    </button>
                  )}
                  {user.loanApproved && (
                    <div className="bg-green-50 border border-green-200 text-green-900 rounded-md p-3 text-sm">
                      Loan approved. {fmt(user.loanAmount)} has been disbursed to the borrower's primary checking account.
                    </div>
                  )}
                </div>
              )}
            </section>

            <section className="bg-card border rounded-lg p-5">
              <div className="text-navy font-semibold">Recent activity</div>
              <ul className="mt-3 divide-y">
                {(user.transactions || []).slice(0, 8).map((t) => (
                  <li key={t.id} className="py-2 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-medium">{t.description}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(t.date).toLocaleString()} • {t.status || "completed"}
                      </div>
                    </div>
                    <div className={t.amount < 0 ? "text-red-600 font-semibold" : "text-green-700 font-semibold"}>
                      {t.amount < 0 ? "-" : "+"}{fmt(Math.abs(t.amount))}
                    </div>
                  </li>
                ))}
                {(!user.transactions || user.transactions.length === 0) && (
                  <li className="py-3 text-sm text-muted-foreground">No transactions yet.</li>
                )}
              </ul>
            </section>
          </div>
        )}

        <div className="mt-6 text-center">
          <Link to="/" className="text-sm text-brand font-semibold">← Back to site</Link>
        </div>
      </main>
    </div>
  );
}

function Row({ label, value }: { label: React.ReactNode; value: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-3 border-b pb-2 last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-right">{value}</span>
    </div>
  );
}
