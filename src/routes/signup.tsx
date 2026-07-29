import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { saveUser } from "@/lib/store";
import { SupportBlock } from "@/components/SupportBlock";
import { UsBankLogo } from "@/components/UsBankLogo";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Create a Loan Account — U.S. Bank" }, { name: "description", content: "Open your U.S. Bank loan account in minutes." }] }),
  component: Signup,
});

function Signup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    surname: "", firstName: "", otherName: "", ssn: "",
    email: "", phone: "", username: "", password: "", confirm: "",
  });
  const [err, setErr] = useState("");

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  const formatSSN = (v: string) => {
    const d = v.replace(/\D/g, "").slice(0, 9);
    if (d.length <= 3) return d;
    if (d.length <= 5) return `${d.slice(0, 3)}-${d.slice(3)}`;
    return `${d.slice(0, 3)}-${d.slice(3, 5)}-${d.slice(5)}`;
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-brand text-brand-foreground">
        <div className="max-w-2xl mx-auto px-5 h-14 flex items-center">
          <Link to="/" aria-label="U.S. Bank home">
            <UsBankLogo variant="dark" height={26} />
          </Link>
        </div>
      </header>
      <main className="max-w-md mx-auto px-5 py-6">
        <h1 className="text-2xl font-bold text-navy">Create your loan account</h1>
        <p className="text-sm text-muted-foreground mt-1">All fields required. Info is encrypted.</p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (form.password !== form.confirm) return setErr("Passwords do not match.");
            if (form.password.length < 6) return setErr("Password must be at least 6 characters.");
            if (form.ssn.replace(/\D/g, "").length !== 9) return setErr("Enter a valid 9-digit SSN.");
            if (form.phone.replace(/\D/g, "").length < 10) return setErr("Enter a valid cellphone number.");
            saveUser({
              surname: form.surname, firstName: form.firstName, otherName: form.otherName,
              ssn: form.ssn, email: form.email, phone: form.phone, username: form.username, password: form.password,
              kycComplete: false, loanApproved: false, loanAmount: 0, loanAgreementSigned: false,
              checking: 0, savings: 0, checking2: 0, transactions: [],
            });
            navigate({ to: "/verify" });
          }}
          className="mt-5 space-y-3"
        >
          {[
            ["surname", "Surname (Last name)"],
            ["firstName", "First Name"],
            ["otherName", "Other Name (Middle)"],
          ].map(([k, label]) => (
            <div key={k}>
              <label className="text-sm font-medium">{label}</label>
              <input value={(form as any)[k]} onChange={set(k)} required={k !== "otherName"}
                className="mt-1 w-full border rounded-md px-3 py-2.5 bg-card focus:outline-none focus:ring-2 focus:ring-brand" />
            </div>
          ))}
          <div>
            <label className="text-sm font-medium">Social Security Number</label>
            <input value={form.ssn} onChange={(e) => setForm({ ...form, ssn: formatSSN(e.target.value) })}
              placeholder="XXX-XX-XXXX" inputMode="numeric" required
              className="mt-1 w-full border rounded-md px-3 py-2.5 bg-card focus:outline-none focus:ring-2 focus:ring-brand" />
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <input type="email" value={form.email} onChange={set("email")} required
              className="mt-1 w-full border rounded-md px-3 py-2.5 bg-card focus:outline-none focus:ring-2 focus:ring-brand" />
          </div>
          <div>
            <label className="text-sm font-medium">Cellphone number</label>
            <input type="tel" value={form.phone} onChange={set("phone")} required
              placeholder="+1 (555) 555-5555" inputMode="tel"
              className="mt-1 w-full border rounded-md px-3 py-2.5 bg-card focus:outline-none focus:ring-2 focus:ring-brand" />
          </div>
          <div>
            <label className="text-sm font-medium">Username</label>
            <input value={form.username} onChange={set("username")} required
              className="mt-1 w-full border rounded-md px-3 py-2.5 bg-card focus:outline-none focus:ring-2 focus:ring-brand" />
          </div>
          <div>
            <label className="text-sm font-medium">Password</label>
            <input type="password" value={form.password} onChange={set("password")} required
              className="mt-1 w-full border rounded-md px-3 py-2.5 bg-card focus:outline-none focus:ring-2 focus:ring-brand" />
          </div>
          <div>
            <label className="text-sm font-medium">Confirm Password</label>
            <input type="password" value={form.confirm} onChange={set("confirm")} required
              className="mt-1 w-full border rounded-md px-3 py-2.5 bg-card focus:outline-none focus:ring-2 focus:ring-brand" />
          </div>
          {err && <div className="text-sm text-destructive">{err}</div>}
          <button className="w-full bg-brand text-brand-foreground rounded-md font-semibold py-3 mt-2">
            Continue to identity verification
          </button>
          <p className="text-xs text-muted-foreground text-center">
            By continuing you agree to U.S. Bank's Terms &amp; Privacy Policy.
          </p>
        </form>

        <SupportBlock />
      </main>
    </div>
  );
}
