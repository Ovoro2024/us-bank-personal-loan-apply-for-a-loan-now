import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { login } from "@/lib/store";
import { Eye, EyeOff } from "lucide-react";
import { SupportBlock } from "@/components/SupportBlock";
import { UsBankLogo } from "@/components/UsBankLogo";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Log in — U.S. Bank" }, { name: "description", content: "Sign in to your U.S. Bank account." }] }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const [username, setU] = useState("");
  const [password, setP] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-brand text-brand-foreground">
        <div className="max-w-2xl mx-auto px-5 h-14 flex items-center">
          <Link to="/" aria-label="U.S. Bank home">
            <UsBankLogo variant="dark" height={26} />
          </Link>
        </div>
      </header>
      <main className="max-w-md mx-auto px-5 py-8">
        <h1 className="text-2xl font-bold text-navy">Log in</h1>
        <p className="text-sm text-muted-foreground mt-1">Welcome back. Enter your credentials.</p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (login(username, password)) navigate({ to: "/dashboard" });
            else setErr("Invalid username or password.");
          }}
          className="mt-6 space-y-4"
        >
          <div>
            <label className="text-sm font-medium">Username</label>
            <input
              value={username}
              onChange={(e) => setU(e.target.value)}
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
          <button className="w-full bg-brand text-brand-foreground rounded-md font-semibold py-3">Log in</button>
        </form>

        <div className="mt-6 text-sm text-center">
          New to U.S. Bank?{" "}
          <Link to="/signup" className="text-brand font-semibold">Apply Now</Link>
        </div>

        <SupportBlock />
      </main>
    </div>
  );
}
