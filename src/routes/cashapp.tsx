import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BankShell } from "@/components/BankShell";
import { BpcConfirmModal } from "@/components/BpcConfirmModal";
import { WithdrawalGate } from "@/components/WithdrawalGate";
import { getUser, fmt, deductPending, type User } from "@/lib/store";
import { Send } from "lucide-react";

export const Route = createFileRoute("/cashapp")({
  head: () => ({ meta: [{ title: "Send to Cash App — U.S. Bank" }] }),
  component: CashApp,
});

function CashApp() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [cashtag, setCashtag] = useState("$");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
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
    const tag = cashtag.trim();
    const amt = parseFloat(amount);
    if (!/^\$[a-zA-Z][a-zA-Z0-9_]{0,19}$/.test(tag)) return setError("Enter a valid $cashtag (e.g. $johndoe).");
    if (!amt || amt <= 0) return setError("Enter a valid amount.");
    if (amt > user!.checking + user!.savings + user!.checking2) return setError("Amount exceeds available balance.");
    setShowBpc(true);
  }

  return (
    <BankShell title="Send to Cash App" back="/dashboard">
      <form onSubmit={handleSend} className="bg-card border rounded-lg p-4 space-y-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground">Recipient $cashtag</label>
          <input
            value={cashtag}
            onChange={(e) => setCashtag(e.target.value)}
            placeholder="$johndoe"
            maxLength={30}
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
        <div>
          <label className="text-xs font-medium text-muted-foreground">Note (optional)</label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={140}
            placeholder="For…"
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
            type: "Cash App",
            description: `Cash App to ${cashtag}`,
            to: cashtag,
          });
          setShowBpc(false);
          setShowGate(true);
        }}
        method="Cash App"
        recipient={cashtag}
        amount={amount ? fmt(parseFloat(amount) || 0) : ""}
      />
    </BankShell>
  );
}
