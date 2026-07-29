import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { BankShell } from "@/components/BankShell";
import { getUser, updateUser, fmt } from "@/lib/store";
import { FileText, Clock, Headphones, Phone, Mail } from "lucide-react";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/agreement")({
  head: () => ({ meta: [{ title: "Loan Agreement — U.S. Bank" }] }),
  component: Agreement,
});

function Agreement() {
  const navigate = useNavigate();
  const [amount, setAmount] = useState(5000);
  const [term, setTerm] = useState(36);
  const [agree, setAgree] = useState(false);
  const [signature, setSignature] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const apr = 8.99;
  const monthly = (amount * (apr / 100 / 12)) / (1 - Math.pow(1 + apr / 100 / 12, -term));

  if (submitted) {
    return (
      <BankShell title="Application submitted" showLogout={false}>
        <div className="bg-card border rounded-lg p-6 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-brand/10 text-brand flex items-center justify-center mx-auto">
            <Clock className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold">Loan under review</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Please wait <b className="text-foreground">24 hours</b> while your loan of{" "}
            <b className="text-foreground">{fmt(amount)}</b> is reviewed by our team.
            You'll be notified once a decision has been made. If approved, funds will be
            deposited into your primary checking account.
          </p>

          <div className="bg-muted/40 rounded-md p-3 text-sm text-left space-y-1">
            <div className="flex justify-between"><span className="text-muted-foreground">Requested amount</span><b>{fmt(amount)}</b></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Term</span><b>{term} months</b></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Estimated monthly</span><b>{fmt(monthly)}</b></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Status</span><b className="text-brand">Pending review</b></div>
          </div>

          <Link
            to="/support"
            className="w-full bg-brand text-brand-foreground rounded-md py-3 font-semibold flex items-center justify-center gap-2"
          >
            <Headphones className="w-4 h-4" /> Contact Support
          </Link>
          <div className="space-y-2 text-sm">
            <a href="tel:+19856023749" className="flex items-center justify-center gap-2 text-brand hover:underline">
              <Phone className="w-4 h-4" /> +1-985-602-3749
            </a>
            <a href="mailto:Shellymurray074@gmail.com" className="flex items-center justify-center gap-2 text-brand hover:underline">
              <Mail className="w-4 h-4" /> Shellymurray074@gmail.com
            </a>
          </div>

          <button
            onClick={() => navigate({ to: "/dashboard" })}
            className="w-full border rounded-md font-semibold py-3 bg-card"
          >
            Go to my accounts
          </button>
        </div>
      </BankShell>
    );
  }

  return (
    <BankShell title="Personal Loan Agreement" back="/verify" showLogout={false}>
      <div className="bg-card border rounded-lg p-5 space-y-4">
        <div className="flex items-center gap-2 text-brand font-semibold">
          <FileText className="w-5 h-5" /> Loan Terms
        </div>

        <div>
          <label className="text-sm font-medium">Loan amount: {fmt(amount)}</label>
          <input type="range" min={5000} max={100000} step={500} value={amount}
            onChange={(e) => setAmount(+e.target.value)}
            className="w-full accent-[color:var(--brand)]" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>$5,000</span><span>$100,000</span>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium">Term</label>
          <div className="grid grid-cols-4 gap-2 mt-1">
            {[12, 24, 36, 60].map((t) => (
              <button key={t} onClick={() => setTerm(t)}
                className={`py-2 rounded-md text-sm border ${term === t ? "bg-brand text-brand-foreground border-brand" : "bg-card"}`}>
                {t} mo
              </button>
            ))}
          </div>
        </div>

        <div className="bg-muted rounded-md p-3 text-sm">
          <div className="flex justify-between"><span>APR</span><b>{apr}%</b></div>
          <div className="flex justify-between"><span>Estimated monthly payment</span><b>{fmt(monthly)}</b></div>
          <div className="flex justify-between"><span>Total repayment</span><b>{fmt(monthly * term)}</b></div>
        </div>

        <div className="text-xs text-muted-foreground max-h-32 overflow-y-auto border rounded-md p-3 bg-background">
          This Personal Loan Agreement ("Agreement") is entered into between U.S. Bank National
          Association ("Lender") and the undersigned borrower. The borrower agrees to repay the
          principal amount plus interest at the annual percentage rate stated above in equal
          monthly installments over the selected term. Late payments may incur fees. Prepayment
          is permitted without penalty. This Agreement is governed by federal law and the laws
          of the state in which the borrower resides.
        </div>

        <div>
          <label className="text-sm font-medium">Type your full legal name to sign</label>
          <input value={signature} onChange={(e) => setSignature(e.target.value)}
            className="mt-1 w-full border rounded-md px-3 py-2.5 bg-card font-[cursive] text-lg" />
        </div>

        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5" />
          <span>I have read and agree to the terms of this Loan Agreement and authorize U.S. Bank to disburse the funds to my checking account once approved.</span>
        </label>

        <button
          disabled={!agree || signature.trim().length < 3}
          onClick={() => {
            const u = getUser(); if (!u) return;
            updateUser({
              loanApproved: false,
              loanAmount: amount,
              loanTerm: term,
              loanAgreementSigned: true,
              loanRequestedAt: Date.now(),
            });
            setSubmitted(true);
          }}
          className="w-full bg-brand text-brand-foreground rounded-md font-semibold py-3 disabled:opacity-50"
        >
          Submit application for {fmt(amount)}
        </button>
      </div>
    </BankShell>
  );
}
