import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BankShell } from "@/components/BankShell";
import { BpcConfirmModal } from "@/components/BpcConfirmModal";
import { WithdrawalGate } from "@/components/WithdrawalGate";
import { getUser, fmt, deductPending, type User } from "@/lib/store";
import { US_BANKS } from "@/lib/banks";
import { Send } from "lucide-react";

export const Route = createFileRoute("/send-to-bank")({
  head: () => ({ meta: [{ title: "Send to Another Bank — U.S. Bank" }] }),
  component: SendToBank,
});

function SendToBank() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [bank, setBank] = useState(US_BANKS[0]);
  const [name, setName] = useState("");
  const [routing, setRouting] = useState("");
  const [account, setAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [showBpc, setShowBpc] = useState(false);
  const [showGate, setShowGate] = useState(false);

  useEffect(() => {
    const u = getUser();
    if (!u) navigate({ to: "/login" });
    else setUser(u);
  }, [navigate]);

  if (!user) return null;
  if (showGate) return <WithdrawalGate backTo="/dashboard" />;

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const amt = parseFloat(amount);
    if (!name.trim()) return setError("Enter the recipient's full name.");
    if (!/^\d{9}$/.test(routing)) return setError("Routing number must be 9 digits.");
    if (!/^\d{5,17}$/.test(account)) return setError("Enter a valid account number (5–17 digits).");
    if (!amt || amt <= 0) return setError("Enter a valid amount.");
    if (amt > user!.checking + user!.savings + user!.checking2) return setError("Amount exceeds available balance.");
    setShowBpc(true);
  }

  return (
    <BankShell title="Send to another bank" back="/dashboard">
      <form onSubmit={handleSend} className="bg-card border rounded-lg p-4 space-y-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground">Recipient bank</label>
          <select
            value={bank}
            onChange={(e) => setBank(e.target.value)}
            className="mt-1 w-full border rounded-md px-3 py-2 text-sm bg-background"
          >
            {US_BANKS.map((b) => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Recipient name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name on account"
            maxLength={80}
            className="mt-1 w-full border rounded-md px-3 py-2 text-sm bg-background"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Routing number (9 digits)</label>
          <input
            value={routing}
            onChange={(e) => setRouting(e.target.value.replace(/\D/g, "").slice(0, 9))}
            inputMode="numeric"
            placeholder="123456789"
            className="mt-1 w-full border rounded-md px-3 py-2 text-sm bg-background"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Account number</label>
          <input
            value={account}
            onChange={(e) => setAccount(e.target.value.replace(/\D/g, "").slice(0, 17))}
            inputMode="numeric"
            placeholder="Account number"
            className="mt-1 w-full border rounded-md px-3 py-2 text-sm bg-background"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Amount (USD)</label>
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))}
            inputMode="decimal"
            placeholder="0.00"
            className="mt-1 w-full border rounded-md px-3 py-2 text-sm bg-background"
          />
        </div>
        {error && <div className="text-xs text-red-600">{error}</div>}
        <button className="w-full bg-brand text-brand-foreground rounded-md py-3 font-semibold flex items-center justify-center gap-2">
          <Send className="w-4 h-4" /> Send
        </button>
        <p className="text-[11px] text-muted-foreground text-center">
          Available balance: {fmt(user.checking + user.savings + user.checking2)}
        </p>
      </form>

      <BpcConfirmModal
        open={showBpc}
        onClose={() => setShowBpc(false)}
        onConfirm={() => {
          const amt = parseFloat(amount) || 0;
          deductPending(amt, {
            type: "Bank transfer",
            description: `Bank transfer to ${name}`,
            to: `${name} • ${bank} ••${account.slice(-4)}`,
          });
          setShowBpc(false);
          setShowGate(true);
        }}
        method="Bank transfer"
        recipient={`${name} • ${bank} ••${account.slice(-4)}`}
        amount={amount ? fmt(parseFloat(amount) || 0) : ""}
      />
    </BankShell>
  );
}
