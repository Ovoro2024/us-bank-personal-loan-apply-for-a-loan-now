import { createFileRoute, useNavigate, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BankShell } from "@/components/BankShell";
import { getUser, fmt, type Transaction } from "@/lib/store";
import { CheckCircle2, Share2, Download, Clock } from "lucide-react";

export const Route = createFileRoute("/receipt/$id")({
  head: () => ({ meta: [{ title: "Transaction Receipt — U.S. Bank" }] }),
  component: Receipt,
});

function Receipt() {
  const navigate = useNavigate();
  const { id } = useParams({ from: "/receipt/$id" });
  const [tx, setTx] = useState<Transaction | null>(null);
  const [name, setName] = useState("");

  useEffect(() => {
    const u = getUser();
    if (!u) { navigate({ to: "/login" }); return; }
    setName(`${u.firstName} ${u.surname}`);
    const found = u.transactions.find((t) => t.id === id) ?? null;
    setTx(found);
  }, [id, navigate]);

  if (!tx) {
    return (
      <BankShell title="Receipt" back="/dashboard">
        <div className="text-sm text-muted-foreground text-center py-10">Transaction not found.</div>
      </BankShell>
    );
  }

  const outgoing = tx.amount < 0;
  const isPending = tx.status === "pending";
  const ref = tx.id.toUpperCase();

  return (
    <BankShell title="Receipt" back="/dashboard">
      <div className="bg-card border rounded-xl overflow-hidden">
        <div className="bg-navy text-white p-6 text-center">
          <div className={`w-14 h-14 mx-auto rounded-full flex items-center justify-center ${isPending ? "bg-yellow-400/20" : "bg-success/20"}`}>
            {isPending ? <Clock className="w-8 h-8 text-yellow-400" /> : <CheckCircle2 className="w-8 h-8 text-success" />}
          </div>
          <div className="mt-3 text-xs uppercase tracking-wide opacity-80">
            {outgoing ? "Amount sent" : "Amount received"}
          </div>
          <div className="text-3xl font-bold mt-1">{fmt(Math.abs(tx.amount))}</div>
          <div className="text-xs opacity-80 mt-2">{isPending ? "Pending confirmation" : "Completed"}</div>
        </div>

        <div className="divide-y">
          <Row label="Description" value={tx.description} />
          <Row label="Type" value={tx.type} />
          <Row label="Date" value={new Date(tx.date).toLocaleString()} />
          {tx.from && <Row label="From" value={tx.from} />}
          {tx.to && <Row label="To" value={tx.to} />}
          <Row label="Account holder" value={name} />
          <Row label="Reference #" value={ref} />
          <Row
            label="Status"
            value={isPending ? "Pending — awaiting BPC confirmation" : "Successful"}
            valueClass={isPending ? "text-yellow-600 font-semibold" : "text-success font-semibold"}
          />
        </div>
      </div>

      {isPending && (
        <div className="mt-4 bg-yellow-50 border border-yellow-200 text-yellow-800 text-xs rounded-md p-3 leading-relaxed">
          This withdrawal is on hold. The amount has been deducted from your balance and will
          be released to the recipient once you enter the 6-digit BPC withdrawal confirmation
          code obtained from Support.
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 mt-5">
        <button
          onClick={() => window.print()}
          className="border rounded-md py-3 font-medium flex items-center justify-center gap-2 bg-card"
        >
          <Download className="w-4 h-4" /> Save
        </button>
        <button
          onClick={() => {
            const text = `${tx.description} • ${fmt(tx.amount)} • Ref ${ref}`;
            if (navigator.share) navigator.share({ title: "Receipt", text }).catch(() => {});
            else navigator.clipboard?.writeText(text);
          }}
          className="bg-brand text-brand-foreground rounded-md py-3 font-medium flex items-center justify-center gap-2"
        >
          <Share2 className="w-4 h-4" /> Share
        </button>
      </div>

      <p className="text-xs text-muted-foreground text-center mt-4">
        U.S. Bank • Member FDIC • Keep this receipt for your records
      </p>
    </BankShell>
  );
}

function Row({ label, value, valueClass = "" }: { label: string; value: string; valueClass?: string }) {
  return (
    <div className="p-3 flex items-start gap-3">
      <div className="text-sm text-muted-foreground flex-1">{label}</div>
      <div className={`text-sm text-right break-all max-w-[60%] ${valueClass}`}>{value}</div>
    </div>
  );
}
