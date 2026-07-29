import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BankShell } from "@/components/BankShell";
import { getUser, type User } from "@/lib/store";
import { UserCircle2, Mail, AtSign, ShieldCheck, Settings as SettingsIcon } from "lucide-react";

export const Route = createFileRoute("/profile")({
  head: () => ({ meta: [{ title: "My Profile — U.S. Bank" }] }),
  component: Profile,
});

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const u = getUser();
    if (!u) navigate({ to: "/login" });
    else setUser(u);
  }, [navigate]);

  if (!user) return null;

  const initials = `${user.firstName?.[0] ?? ""}${user.surname?.[0] ?? ""}`.toUpperCase();
  const fullName = [user.firstName, user.otherName, user.surname].filter(Boolean).join(" ");

  return (
    <BankShell title="Profile" back="/dashboard">
      <div className="bg-card border rounded-xl p-5 flex items-center gap-4">
        {user.selfiePhoto ? (
          <img src={user.selfiePhoto} alt="Profile" className="w-20 h-20 rounded-full object-cover border-2 border-brand" />
        ) : (
          <div className="w-20 h-20 rounded-full bg-brand/10 text-brand flex items-center justify-center text-2xl font-bold">
            {initials || <UserCircle2 className="w-10 h-10" />}
          </div>
        )}
        <div className="min-w-0">
          <div className="text-lg font-semibold truncate">{fullName}</div>
          <div className="text-xs text-muted-foreground truncate">@{user.username}</div>
          <div className="mt-1 inline-flex items-center gap-1 text-xs text-success">
            <ShieldCheck className="w-3.5 h-3.5" /> Verified borrower
          </div>
        </div>
      </div>

      <h2 className="mt-6 mb-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">Account information</h2>
      <div className="bg-card border rounded-lg divide-y">
        <Row icon={<UserCircle2 className="w-4 h-4" />} label="Full name" value={fullName} />
        <Row icon={<AtSign className="w-4 h-4" />} label="Username" value={user.username} />
        <Row icon={<Mail className="w-4 h-4" />} label="Email" value={user.email} />
        <Row icon={<ShieldCheck className="w-4 h-4" />} label="SSN" value={maskSSN(user.ssn)} />
      </div>

      <h2 className="mt-6 mb-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">Loan</h2>
      <div className="bg-card border rounded-lg divide-y">
        <Row label="Status" value={user.loanApproved ? "Approved" : user.loanAgreementSigned ? "Under review (24 hrs)" : "Not started"} />
        <Row label="Approved amount" value={user.loanAmount ? `$${user.loanAmount.toLocaleString()}` : "—"} />
        <Row label="Agreement" value={user.loanAgreementSigned ? "Signed" : "Not signed"} />
        <Row label="Identity verified" value={user.kycComplete ? "Yes" : "No"} />
      </div>

      <Link to="/settings" className="mt-6 w-full inline-flex items-center justify-center gap-2 border rounded-md py-3 font-medium bg-card">
        <SettingsIcon className="w-4 h-4" /> Settings
      </Link>
    </BankShell>
  );
}

function Row({ icon, label, value }: { icon?: React.ReactNode; label: string; value: string }) {
  return (
    <div className="p-3 flex items-center gap-3">
      {icon && <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-muted-foreground">{icon}</div>}
      <div className="text-sm text-muted-foreground flex-1">{label}</div>
      <div className="text-sm font-medium text-right break-all">{value}</div>
    </div>
  );
}

function maskSSN(ssn: string) {
  const d = (ssn || "").replace(/\D/g, "");
  if (d.length < 4) return "•••-••-••••";
  return `•••-••-${d.slice(-4)}`;
}
