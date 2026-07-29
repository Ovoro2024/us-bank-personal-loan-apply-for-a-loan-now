import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BankShell } from "@/components/BankShell";
import { getUser, updateUser, fmt, type User } from "@/lib/store";
import {
  ArrowLeftRight, Send, Building2, Smartphone, CreditCard,
  PiggyBank, Wallet, TrendingUp, Receipt, DollarSign, Landmark,
  User as UserIcon, Settings as SettingsIcon, HelpCircle, ChevronRight, Clock, CheckCircle2, X,
} from "lucide-react";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "My Accounts — U.S. Bank" }] }),
  component: Dashboard,
});

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [showApproval, setShowApproval] = useState(false);

  useEffect(() => {
    const load = () => {
      const u = getUser();
      if (!u) { navigate({ to: "/login" }); return; }
      setUser(u);
      if (u.loanApproved && !u.loanApprovalSeen) {
        setShowApproval(true);
        toast.success("Loan approved by U.S. Bank", {
          description: `Your loan of ${fmt(u.loanAmount)} has been approved. You can now log in and withdraw your funds.`,
          duration: 8000,
        });
      }
    };
    load();
    const iv = setInterval(load, 3000);
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    return () => { clearInterval(iv); window.removeEventListener("focus", onFocus); };
  }, [navigate]);

  const dismissApproval = () => {
    updateUser({ loanApprovalSeen: true });
    setShowApproval(false);
  };

  if (!user) return null;


  const actions = [
    { to: "/transfer", Icon: ArrowLeftRight, label: "Transfer" },
    { to: "/zelle", Icon: Send, label: "Zelle" },
    { to: "/cashapp", Icon: Smartphone, label: "Cash App" },
    { to: "/paypal", Icon: Landmark, label: "PayPal" },
    { to: "/send-to-bank", Icon: Building2, label: "Send to Bank" },
  ];

  return (
    <BankShell>
      <div className="bg-navy text-white rounded-xl p-5 -mt-1">
        <div className="text-sm opacity-80">Welcome back,</div>
        <div className="text-xl font-semibold">{user.firstName} {user.surname}</div>
        <div className="mt-4 text-sm opacity-80">Total balance</div>
        <div className="text-3xl font-bold">{fmt(user.checking + user.savings + user.checking2)}</div>
      </div>

      {user.loanAgreementSigned && !user.loanApproved && (
        <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-3">
          <div className="w-9 h-9 rounded-full bg-yellow-100 text-yellow-700 flex items-center justify-center flex-shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div className="text-xs text-yellow-900 leading-relaxed">
            <div className="font-semibold text-sm">Loan under review</div>
            Please wait 24 hours while your loan of {fmt(user.loanAmount)} is reviewed.
            You'll be notified once approved.
          </div>
        </div>
      )}

      {user.loanApproved && showApproval && (
        <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3 relative">
          <div className="w-10 h-10 rounded-full bg-green-100 text-green-700 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="text-sm text-green-900 leading-relaxed pr-6">
            <div className="font-semibold text-base">Loan approved by U.S. Bank</div>
            Your loan sum of <span className="font-semibold">{fmt(user.loanAmount)}</span> has been approved.
            You can now log in to your account and withdraw your loan.
          </div>
          <button
            onClick={dismissApproval}
            aria-label="Dismiss"
            className="absolute top-2 right-2 text-green-700/70 hover:text-green-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-4 gap-2 mt-5">
        {actions.map(({ to, Icon, label }) => (
          <Link key={to} to={to} className="flex flex-col items-center gap-1.5 py-3 bg-card border rounded-lg">
            <div className="w-10 h-10 rounded-full bg-brand/10 text-brand flex items-center justify-center">
              <Icon className="w-5 h-5" />
            </div>
            <span className="text-xs font-medium text-center">{label}</span>
          </Link>
        ))}
      </div>

      <h2 className="mt-6 mb-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">Accounts</h2>
      <div className="space-y-3">
        <AccountCard Icon={Wallet} name="Easy Checking" number="****1234" balance={user.checking} />
        <AccountCard Icon={CreditCard} name="Second Checking" number="****5678" balance={user.checking2} />
        <AccountCard Icon={PiggyBank} name="Standard Savings" number="****9012" balance={user.savings} />
        <AccountCard Icon={Receipt} name="Personal Loan" number="****3456" balance={-user.loanAmount} isLoan />
      </div>

      <h2 className="mt-6 mb-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">Recent activity</h2>
      <div className="bg-card border rounded-lg divide-y">
        {user.transactions.length === 0 && (
          <div className="p-4 text-sm text-muted-foreground text-center">No activity yet.</div>
        )}
        {user.transactions.slice(0, 8).map((t) => {
          const pending = t.status === "pending";
          return (
            <Link
              key={t.id}
              to="/receipt/$id"
              params={{ id: t.id }}
              className="p-3 flex items-center gap-3 hover:bg-muted/40 transition"
            >
              <div className={`w-9 h-9 rounded-full flex items-center justify-center ${pending ? "bg-yellow-100 text-yellow-700" : "bg-muted"}`}>
                {pending ? <Clock className="w-4 h-4" /> : t.amount > 0 ? <TrendingUp className="w-4 h-4 text-success" /> : <DollarSign className="w-4 h-4 text-brand" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{t.description}</div>
                <div className="text-xs text-muted-foreground">
                  {t.type} • {new Date(t.date).toLocaleDateString()}
                  {pending && <span className="ml-1 text-yellow-700 font-medium">• Pending</span>}
                </div>
              </div>
              <div className={`text-sm font-semibold ${pending ? "text-yellow-700" : t.amount > 0 ? "text-success" : ""}`}>
                {t.amount > 0 ? "+" : ""}{fmt(t.amount)}
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </Link>
          );
        })}
      </div>

      <h2 className="mt-6 mb-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">More</h2>
      <div className="bg-card border rounded-lg divide-y">
        <Link to="/profile" className="p-4 flex items-center gap-3 hover:bg-muted/40 transition">
          <div className="w-9 h-9 rounded-full bg-brand/10 text-brand flex items-center justify-center">
            <UserIcon className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <div className="text-sm font-semibold">Profile</div>
            <div className="text-xs text-muted-foreground">Your loan account information</div>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </Link>
        <Link to="/settings" className="p-4 flex items-center gap-3 hover:bg-muted/40 transition">
          <div className="w-9 h-9 rounded-full bg-brand/10 text-brand flex items-center justify-center">
            <SettingsIcon className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <div className="text-sm font-semibold">Settings</div>
            <div className="text-xs text-muted-foreground">Notifications, email, and security</div>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </Link>
        <Link to="/support" className="p-4 flex items-center gap-3 hover:bg-muted/40 transition">
          <div className="w-9 h-9 rounded-full bg-brand/10 text-brand flex items-center justify-center">
            <HelpCircle className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <div className="text-sm font-semibold">Support</div>
            <div className="text-xs text-muted-foreground">Contact the support team</div>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </Link>
      </div>
    </BankShell>
  );
}

function AccountCard({
  Icon, name, number, balance, isLoan,
}: { Icon: any; name: string; number: string; balance: number; isLoan?: boolean }) {
  return (
    <div className="bg-card border rounded-lg p-4 flex items-center gap-3">
      <div className="w-11 h-11 rounded-full bg-brand/10 text-brand flex items-center justify-center">
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold">{name}</div>
        <div className="text-xs text-muted-foreground">{number}</div>
      </div>
      <div className="text-right">
        <div className={`text-base font-bold ${isLoan ? "text-brand" : ""}`}>{fmt(Math.abs(balance))}</div>
        <div className="text-[10px] text-muted-foreground uppercase">{isLoan ? "Owed" : "Available"}</div>
      </div>
    </div>
  );
}
