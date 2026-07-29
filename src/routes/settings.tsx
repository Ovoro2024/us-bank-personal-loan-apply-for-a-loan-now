import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BankShell } from "@/components/BankShell";
import { getUser, updateUser, logout, type User } from "@/lib/store";
import { Bell, Lock, Mail, LogOut, User as UserIcon, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — U.S. Bank" }] }),
  component: Settings,
});

function Settings() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState("");
  const [notif, setNotif] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const u = getUser();
    if (!u) navigate({ to: "/login" });
    else {
      setUser(u);
      setEmail(u.email);
    }
  }, [navigate]);

  if (!user) return null;

  return (
    <BankShell title="Settings" back="/dashboard">
      <div className="space-y-3">
        <Link to="/profile" className="bg-card border rounded-lg p-4 flex items-center gap-3">
          <UserIcon className="w-5 h-5 text-brand" />
          <div className="flex-1">
            <div className="text-sm font-semibold">Profile</div>
            <div className="text-xs text-muted-foreground">View your personal information</div>
          </div>
        </Link>

        <div className="bg-card border rounded-lg p-4">
          <div className="flex items-center gap-2 text-sm font-semibold"><Mail className="w-4 h-4 text-brand" /> Email address</div>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email"
            className="mt-2 w-full border rounded-md px-3 py-2 bg-background focus:outline-none focus:ring-2 focus:ring-brand" />
        </div>

        <div className="bg-card border rounded-lg p-4 flex items-center gap-3">
          <Bell className="w-5 h-5 text-brand" />
          <div className="flex-1">
            <div className="text-sm font-semibold">Push notifications</div>
            <div className="text-xs text-muted-foreground">Get alerts about your loan and account activity</div>
          </div>
          <button onClick={() => setNotif(!notif)}
            className={`w-11 h-6 rounded-full transition ${notif ? "bg-brand" : "bg-muted"}`}>
            <span className={`block w-5 h-5 bg-white rounded-full shadow transform transition ${notif ? "translate-x-5" : "translate-x-0.5"}`} />
          </button>
        </div>

        <div className="bg-card border rounded-lg p-4 flex items-center gap-3">
          <Lock className="w-5 h-5 text-brand" />
          <div className="flex-1">
            <div className="text-sm font-semibold">Password</div>
            <div className="text-xs text-muted-foreground">••••••••</div>
          </div>
          <span className="text-xs text-muted-foreground">Contact support</span>
        </div>

        <div className="bg-card border rounded-lg p-4 flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-success" />
          <div className="flex-1">
            <div className="text-sm font-semibold">Identity verification</div>
            <div className="text-xs text-muted-foreground">{user.kycComplete ? "Verified" : "Pending"}</div>
          </div>
        </div>
      </div>

      <button
        onClick={() => { updateUser({ email }); setSaved(true); setTimeout(() => setSaved(false), 1500); }}
        className="mt-5 w-full bg-brand text-brand-foreground rounded-md font-semibold py-3"
      >
        {saved ? "Saved!" : "Save changes"}
      </button>

      <button
        onClick={() => { logout(); navigate({ to: "/login" }); }}
        className="mt-3 w-full border rounded-md py-3 font-medium flex items-center justify-center gap-2 text-destructive"
      >
        <LogOut className="w-4 h-4" /> Sign out
      </button>
    </BankShell>
  );
}
