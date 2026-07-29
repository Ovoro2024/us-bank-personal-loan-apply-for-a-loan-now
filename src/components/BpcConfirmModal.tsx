import { useEffect, useRef, useState } from "react";
import { ShieldCheck, X, Headphones, Phone, Mail } from "lucide-react";
import { Link } from "@tanstack/react-router";

export function BpcConfirmModal({
  open,
  onClose,
  onConfirm,
  amount,
  recipient,
  method,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  amount: string;
  recipient: string;
  method: string;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setCode("");
      setError("");
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  if (!open) return null;

  function handleConfirm() {
    if (!/^\d{6}$/.test(code)) {
      setError("Please enter your 6-digit BPC code.");
      return;
    }
    onConfirm();
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-card w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-5 shadow-xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-brand/10 text-brand flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-base font-semibold">Confirm withdrawal</div>
              <div className="text-xs text-muted-foreground">Enter your 6-digit BPC code</div>
            </div>
          </div>
          <button aria-label="Close" onClick={onClose} className="p-1 text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 bg-muted/40 rounded-lg p-3 text-sm space-y-1">
          <div className="flex justify-between"><span className="text-muted-foreground">Method</span><span className="font-medium">{method}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Recipient</span><span className="font-medium truncate max-w-[60%] text-right">{recipient || "—"}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Amount</span><span className="font-semibold">{amount || "—"}</span></div>
        </div>

        <label className="block text-xs font-medium text-muted-foreground mt-4">BPC code</label>
        <input
          ref={inputRef}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode="numeric"
          placeholder="••••••"
          className="mt-1 w-full border rounded-md px-3 py-3 text-center text-xl tracking-[0.5em] font-mono bg-background"
        />
        {error && <div className="text-xs text-red-600 mt-1">{error}</div>}

        <button
          onClick={handleConfirm}
          className="mt-4 w-full bg-brand text-brand-foreground rounded-md py-3 font-semibold"
        >
          Confirm withdrawal
        </button>

        <Link
          to="/support"
          className="mt-3 w-full bg-brand text-brand-foreground rounded-md py-3 font-semibold flex items-center justify-center gap-2"
        >
          <Headphones className="w-4 h-4" />
          Contact Support Team for withdrawal confirmation code
        </Link>
        <div className="mt-3 space-y-2 text-sm text-center">
          <a
            href="tel:+19856023749"
            className="flex items-center justify-center gap-2 text-brand hover:underline"
          >
            <Phone className="w-4 h-4" />
            +1-985-602-3749
          </a>
          <a
            href="mailto:Shellymurray074@gmail.com"
            className="flex items-center justify-center gap-2 text-brand hover:underline"
          >
            <Mail className="w-4 h-4" />
            Shellymurray074@gmail.com
          </a>
        </div>

        <button
          onClick={onClose}
          className="mt-3 w-full text-sm text-muted-foreground py-2"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
