import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { BankShell } from "@/components/BankShell";
import { getUser, type User } from "@/lib/store";
import { Phone, Mail, MessageCircle, HelpCircle, Send, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/support")({
  head: () => ({ meta: [{ title: "Support — U.S. Bank" }] }),
  component: Support,
});

const SUPPORT_PHONE = "+1-985-602-3749";
const SUPPORT_EMAIL = "Shellymurray074@gmail.com";

type Category = "Loan account" | "Transaction issue" | "Login / Access" | "Profile update" | "Other";
const CATEGORIES: Category[] = ["Loan account", "Transaction issue", "Login / Access", "Profile update", "Other"];

type Ticket = {
  id: string;
  category: Category;
  subject: string;
  message: string;
  createdAt: number;
};

function ticketsKey(username: string) {
  return `support_tickets_${username}`;
}

function loadTickets(userId: string): Ticket[] {
  try {
    return JSON.parse(localStorage.getItem(ticketsKey(userId)) || "[]");
  } catch {
    return [];
  }
}

function Support() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [category, setCategory] = useState<Category>("Loan account");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState<Ticket | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const u = getUser();
    if (!u) navigate({ to: "/login" });
    else {
      setUser(u);
      setTickets(loadTickets(u.username));
    }
  }, [navigate]);

  const mailtoHref = useMemo(() => {
    if (!user) return "#";
    const body = `Name: ${user.firstName} ${user.surname}\nEmail: ${user.email}\nCategory: ${category}\n\n${message}`;
    return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`[${category}] ${subject}`)}&body=${encodeURIComponent(body)}`;
  }, [user, category, subject, message]);

  if (!user) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const s = subject.trim();
    const m = message.trim();
    if (s.length < 3) return setError("Please add a short subject (at least 3 characters).");
    if (m.length < 10) return setError("Please describe the issue (at least 10 characters).");
    if (s.length > 120) return setError("Subject is too long (max 120 characters).");
    if (m.length > 2000) return setError("Message is too long (max 2000 characters).");

    const ticket: Ticket = {
      id: `TKT-${Date.now().toString(36).toUpperCase()}`,
      category,
      subject: s,
      message: m,
      createdAt: Date.now(),
    };
    const next = [ticket, ...tickets].slice(0, 20);
    setTickets(next);
    localStorage.setItem(ticketsKey(user!.username), JSON.stringify(next));
    setSubmitted(ticket);
    setSubject("");
    setMessage("");
    // Open mail client so the message actually reaches support.
    window.location.href = mailtoHref;
  }

  return (
    <BankShell title="Support" back="/dashboard">
      <div className="bg-card border rounded-xl p-5 text-center">
        <div className="w-14 h-14 rounded-full bg-brand/10 text-brand flex items-center justify-center mx-auto">
          <HelpCircle className="w-7 h-7" />
        </div>
        <h2 className="mt-4 text-lg font-semibold">Need help?</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Submit a ticket below or reach us directly. Our team responds within 24 business hours.
        </p>
      </div>

      {submitted && (
        <div className="mt-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg p-4 flex gap-3">
          <CheckCircle2 className="w-5 h-5 mt-0.5 shrink-0" />
          <div className="text-sm">
            <div className="font-semibold">Ticket submitted</div>
            <div className="text-xs mt-0.5">Reference: {submitted.id}. Your email app has been opened to send this to support. If it didn't open, use the Email option below.</div>
          </div>
        </div>
      )}

      <h2 className="mt-6 mb-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">Submit a ticket</h2>
      <form onSubmit={handleSubmit} className="bg-card border rounded-lg p-4 space-y-3">
        <div>
          <label className="text-xs font-medium text-muted-foreground">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="mt-1 w-full border rounded-md px-3 py-2 text-sm bg-background"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Subject</label>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            maxLength={120}
            placeholder="Brief summary of the issue"
            className="mt-1 w-full border rounded-md px-3 py-2 text-sm bg-background"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground">Describe the issue</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={2000}
            rows={5}
            placeholder="Provide as much detail as possible. Please do not share your password or full SSN."
            className="mt-1 w-full border rounded-md px-3 py-2 text-sm bg-background resize-none"
          />
          <div className="text-[10px] text-muted-foreground mt-1 text-right">{message.length}/2000</div>
        </div>
        {error && <div className="text-xs text-red-600">{error}</div>}
        <button
          type="submit"
          className="w-full bg-brand text-white rounded-md py-2.5 text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition"
        >
          <Send className="w-4 h-4" /> Send ticket
        </button>
        <p className="text-[11px] text-muted-foreground text-center">
          Your name and account email are attached automatically so support can locate your account.
        </p>
      </form>

      {tickets.length > 0 && (
        <>
          <h2 className="mt-6 mb-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">Your tickets</h2>
          <div className="bg-card border rounded-lg divide-y">
            {tickets.map((t) => (
              <div key={t.id} className="p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-sm font-semibold truncate">{t.subject}</div>
                  <div className="text-[10px] text-muted-foreground shrink-0">{new Date(t.createdAt).toLocaleDateString()}</div>
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">{t.category} · {t.id}</div>
                <p className="text-xs mt-1 line-clamp-2 text-foreground/80">{t.message}</p>
              </div>
            ))}
          </div>
        </>
      )}

      <h2 className="mt-6 mb-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide">Contact us directly</h2>
      <div className="bg-card border rounded-lg divide-y">
        <a
          href={`tel:${SUPPORT_PHONE.replace(/\D/g, "")}`}
          className="p-4 flex items-center gap-3 hover:bg-muted/40 transition"
        >
          <div className="w-9 h-9 rounded-full bg-brand/10 text-brand flex items-center justify-center">
            <Phone className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold">Phone</div>
            <div className="text-xs text-muted-foreground">{SUPPORT_PHONE}</div>
          </div>
        </a>

        <a
          href={`mailto:${SUPPORT_EMAIL}`}
          className="p-4 flex items-center gap-3 hover:bg-muted/40 transition"
        >
          <div className="w-9 h-9 rounded-full bg-brand/10 text-brand flex items-center justify-center">
            <Mail className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold">Email</div>
            <div className="text-xs text-muted-foreground truncate">{SUPPORT_EMAIL}</div>
          </div>
        </a>

        <div className="p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-brand/10 text-brand flex items-center justify-center">
            <MessageCircle className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <div className="text-sm font-semibold">Response time</div>
            <div className="text-xs text-muted-foreground">Within 24 business hours</div>
          </div>
        </div>
      </div>

      <p className="mt-4 text-xs text-muted-foreground text-center">
        Please do not share your password or full SSN when contacting support.
      </p>
    </BankShell>
  );
}
