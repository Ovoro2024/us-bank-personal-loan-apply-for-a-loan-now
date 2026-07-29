import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Shield, Banknote, Smartphone, Lock } from "lucide-react";
import { useState } from "react";
import { UsBankLogo } from "@/components/UsBankLogo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Welcome to U.S. Bank — Loans, Checking & Savings" },
      { name: "description", content: "Check your rate and apply for a personal loan with U.S. Bank. Open checking and savings and manage every dollar." },
      { property: "og:title", content: "Welcome to U.S. Bank — Loans, Checking & Savings" },
      { property: "og:description", content: "Check your rate and apply for a personal loan with U.S. Bank. Open checking and savings and manage every dollar." },
    ],
  }),
  component: Welcome,
});

const LOAN_PURPOSES = [
  "Debt consolidation",
  "Home improvement",
  "Major purchase",
  "Medical expenses",
  "Auto financing",
  "Wedding",
  "Moving / relocation",
  "Vacation",
  "Other",
];

function Welcome() {
  const navigate = useNavigate();
  const [amount, setAmount] = useState("");
  const [purpose, setPurpose] = useState("");

  const checkRate = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/signup" });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-white border-b">
        <div className="max-w-2xl mx-auto px-5 h-16 flex items-center">
          <UsBankLogo variant="light" />
        </div>
      </header>

      <section className="bg-navy text-white">
        <div className="max-w-2xl mx-auto px-5 py-10">
          <h1 className="text-3xl font-bold leading-tight">Banking that moves with you.</h1>
          <p className="mt-3 text-white/80">
            Check your rate for a personal loan, open checking &amp; savings, and send money instantly with Zelle,
            Cash App, or to any U.S. bank.
          </p>

          <form
            onSubmit={checkRate}
            className="mt-6 bg-white text-navy rounded-lg p-4 shadow-lg"
          >
            <h2 className="font-bold text-lg">Check your rate</h2>
            <p className="text-xs text-muted-foreground mt-1">
              Checking your rate won't affect your credit score.
            </p>

            <label className="block text-sm font-medium mt-4">How much do you need?</label>
            <div className="mt-1 flex items-center border rounded-md px-3 py-2.5 bg-card focus-within:ring-2 focus-within:ring-brand">
              <span className="text-muted-foreground mr-1">$</span>
              <input
                type="text"
                inputMode="numeric"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, ""))}
                placeholder="10,000"
                className="w-full bg-transparent outline-none"
              />
            </div>

            <label className="block text-sm font-medium mt-3">What do you need the money for?</label>
            <select
              required
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="mt-1 w-full border rounded-md px-3 py-2.5 bg-card focus:outline-none focus:ring-2 focus:ring-brand"
            >
              <option value="" disabled>Select a purpose</option>
              {LOAN_PURPOSES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>

            <button
              type="submit"
              className="mt-4 w-full bg-brand text-brand-foreground rounded-md font-semibold py-3"
            >
              Check your rate
            </button>

            <Link
              to="/signup"
              className="mt-3 block w-full bg-navy text-white rounded-md font-semibold py-3 text-center"
            >
              Apply Now
            </Link>
          </form>

          <Link
            to="/login"
            className="mt-4 block w-full bg-white/10 text-white border border-white/30 rounded-md font-semibold py-3 text-center"
          >
            Log in
          </Link>
        </div>
      </section>

      <section className="max-w-2xl mx-auto w-full px-5 py-8 grid grid-cols-2 gap-4">
        {[
          { Icon: Banknote, title: "Personal Loans", desc: "Fast decisions with clear terms." },
          { Icon: Smartphone, title: "Zelle & Cash App", desc: "Send money in minutes." },
          { Icon: Shield, title: "FDIC Insured", desc: "Your deposits are protected." },
          { Icon: Lock, title: "Secure Sign-in", desc: "Bank-grade encryption." },
        ].map(({ Icon, title, desc }) => (
          <div key={title} className="bg-card border rounded-lg p-4">
            <Icon className="w-6 h-6 text-brand" />
            <div className="mt-2 font-semibold text-sm">{title}</div>
            <div className="text-xs text-muted-foreground">{desc}</div>
          </div>
        ))}
      </section>

      <footer className="mt-auto text-xs text-muted-foreground text-center py-6 border-t">
        © U.S. Bank • Member FDIC • Equal Housing Lender
      </footer>
    </div>
  );
}
