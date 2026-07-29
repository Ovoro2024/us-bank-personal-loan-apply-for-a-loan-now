import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { adminLogin } from "@/lib/admin";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/admin-login")({
  head: () => ({ meta: [{ title: "Admin Login — U.S. Bank" }] }),
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setE] = useState("");
  const [password, setP] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-navy text-white">
        <div className="max-w-2xl mx-auto px-5 h-14 flex items-center">
          <Link to="/" className="font-bold tracking-tight text-lg">
            <span className="bg-white text-navy px-1.5 py-0.5 rounded-sm mr-1 text-sm">US</span>bank Admin
          </Link>
        </div>
      </header>
      <main className="max-w-md mx-auto px-5 py-8">
        <div className="w-14 h-14 rounded-full bg-brand/10 text-brand flex items-center justify-center">
          <ShieldCheck className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-navy mt-3">Admin login portal</h1>
        <p className="text-sm text-muted-foreground mt-1">Authorized personnel only.</p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (adminLogin(email, password)) navigate({ to: "/admin" });
            else setErr("Invalid admin credentials.");
          }}
          className="mt-6 space-y-4"
        >
          <div>
            <label className="text-sm font-medium">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setE(e.target.value)}
              className="mt-1 w-full border rounded-md px-3 py-2.5 bg-card focus:outline-none focus:ring-2 focus:ring-brand"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Password</label>
            <div className="relative mt-1">
              <input
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setP(e.target.value)}
                className="w-full border rounded-md px-3 py-2.5 pr-10 bg-card focus:outline-none focus:ring-2 focus:ring-brand"
                required
              />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-2.5 text-muted-foreground">
                {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>
          {err && <div className="text-sm text-destructive">{err}</div>}
          <button className="w-full bg-navy text-white rounded-md font-semibold py-3">Log in to Admin Dashboard</button>
        </form>

        <div className="mt-6 text-sm text-center">
          <Link to="/login" className="text-brand font-semibold">Back to borrower login</Link>
        </div>
      </main>
    </div>
  );
}
