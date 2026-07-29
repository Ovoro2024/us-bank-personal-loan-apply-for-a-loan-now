// Simple localStorage-backed store.
export type User = {
  surname: string;
  firstName: string;
  otherName?: string;
  ssn: string;
  email: string;
  phone?: string;
  username: string;
  password: string;
  kycComplete: boolean;
  loanApproved: boolean;
  loanAmount: number;
  loanAgreementSigned: boolean;
  loanRequestedAt?: number;
  loanTerm?: number;
  checking: number;
  savings: number;
  checking2: number;
  transactions: Transaction[];
  selfiePhoto?: string;
  loanApprovalSeen?: boolean;
};

export type Transaction = {
  id: string;
  date: string;
  type: string;
  description: string;
  amount: number; // negative = outgoing
  from?: string;
  to?: string;
  status?: "pending" | "completed";
};

const KEY = "usbank_user";
const SESSION = "usbank_session";

export function getUser(): User | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(KEY);
  return raw ? JSON.parse(raw) : null;
}

export function saveUser(u: User) {
  localStorage.setItem(KEY, JSON.stringify(u));
}

export function updateUser(patch: Partial<User>) {
  const u = getUser();
  if (!u) return null;
  const next = { ...u, ...patch };
  saveUser(next);
  return next;
}

export function addTransaction(t: Omit<Transaction, "id" | "date">) {
  const u = getUser();
  if (!u) return null;
  const tx: Transaction = {
    ...t,
    id: Math.random().toString(36).slice(2, 10),
    date: new Date().toISOString(),
  };
  u.transactions = [tx, ...(u.transactions || [])];
  saveUser(u);
  return tx;
}

/**
 * Deduct amount from the user's accounts (checking → checking2 → savings)
 * and record an outgoing pending transaction. Returns updated user + tx.
 */
export function deductPending(
  amount: number,
  info: { type: string; description: string; to?: string; from?: string }
) {
  const u = getUser();
  if (!u) return null;
  let remaining = amount;
  const take = (bal: number) => {
    const t = Math.min(bal, remaining);
    remaining -= t;
    return bal - t;
  };
  const checking = take(u.checking);
  const checking2 = take(u.checking2);
  const savings = take(u.savings);
  const tx: Transaction = {
    id: Math.random().toString(36).slice(2, 10),
    date: new Date().toISOString(),
    type: info.type,
    description: info.description,
    amount: -Math.abs(amount),
    to: info.to,
    from: info.from,
    status: "pending",
  };
  const next: User = {
    ...u,
    checking,
    checking2,
    savings,
    transactions: [tx, ...(u.transactions || [])],
  };
  saveUser(next);
  return { user: next, tx };
}

export function login(username: string, password: string): boolean {
  const u = getUser();
  if (!u) return false;
  if (u.username === username && u.password === password) {
    sessionStorage.setItem(SESSION, "1");
    return true;
  }
  return false;
}

export function isLoggedIn() {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(SESSION) === "1";
}

export function logout() {
  sessionStorage.removeItem(SESSION);
}

export function fmt(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}
