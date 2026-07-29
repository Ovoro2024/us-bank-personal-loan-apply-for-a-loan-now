import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BankShell } from "@/components/BankShell";
import { BpcConfirmModal } from "@/components/BpcConfirmModal";
import { WithdrawalGate } from "@/components/WithdrawalGate";
import { getUser, fmt, deductPending, type User } from "@/lib/store";
import { Send } from "lucide-react";

export const Route = createFileRoute("/zelle")({
  head: () => ({ meta: [{ title: "Send with Zelle — U.S. Bank" }] }),
  component: Zelle,
});

function Zelle() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [recipient, setRecipient] = useState("");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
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
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient.trim());
    const isPhone = /^\+?\d[\d\s\-()]{6,}$/.test(recipient.trim());
    if (!isEmail && !isPhone) return setError("Enter a valid email or U.S. mobile number.");
    if (!name.trim()) return setError("Enter the recipient's name.");
    if (!amt || amt <= 0) return setError("Enter a valid amount.");
    if (amt > user!.checking + user!.savings + user!.checking2) return setError("Amount exceeds available balance.");
    setShowBpc(true);
  }

  return (
    <BankShell title="Send with Zelle" back="/dashboard">
      <form onSubmit={handleSend} className="bg-card border rounded-lg p-4 space-y-3">
        <Field label="Recipient email or U.S. mobile number">
          <input
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="name@example.com or +1 555 123 4567"
            maxLength={80}
            className="mt-1 w-full border rounded-md px-3 py-2 text-sm bg-background"
          />
        </Field>
        <Field label="Recipient name">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            maxLength={80}
            className="mt-1 w-full border rounded-md px-3 py-2 text-sm bg-background"
          />
        </Field>
        <Field label="Amount (USD)">
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))}
            inputMode="decimal"
            placeholder="0.00"
            className="mt-1 w-full border rounded-md px-3 py-2 text-sm bg-background"
          />
        </Field>
        <Field label="Memo (optional)">
          <input
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            maxLength={140}
            placeholder="What's it for?"
            className="mt-1 w-full border rounded-md px-3 py-2 text-sm bg-background"
          />
        </Field>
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
            type: "Zelle",
            description: `Zelle to ${name}`,
            to: `${name} (${recipient})`,
          });
          setShowBpc(false);
          setShowGate(true);
        }}
        method="Zelle"
        recipient={`${name} (${recipient})`}
        amount={amount ? fmt(parseFloat(amount) || 0) : ""}
      />
    </BankShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      {children}
    </div>
  );
}
