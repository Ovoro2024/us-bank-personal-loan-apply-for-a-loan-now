import { getUser, saveUser, type Transaction } from "./store";

export const ADMIN_EMAIL = "Ovoroc7@gmail.com";
export const ADMIN_PASSWORD = "Ovoro123$";
const ADMIN_SESSION = "usbank_admin_session";

export function adminLogin(email: string, password: string): boolean {
  if (email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() && password === ADMIN_PASSWORD) {
    sessionStorage.setItem(ADMIN_SESSION, "1");
    return true;
  }
  return false;
}

export function isAdmin(): boolean {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(ADMIN_SESSION) === "1";
}

export function adminLogout() {
  sessionStorage.removeItem(ADMIN_SESSION);
}

/** Approve loan for the (single) borrower and disburse into checking. */
export function approveLoan(): boolean {
  const u = getUser();
  if (!u) return false;
  if (!u.loanAgreementSigned || u.loanApproved) return false;
  const tx: Transaction = {
    id: Math.random().toString(36).slice(2, 10),
    date: new Date().toISOString(),
    type: "Loan Disbursement",
    description: `Personal loan disbursement — ${u.loanAmount.toLocaleString("en-US", { style: "currency", currency: "USD" })}`,
    amount: Math.abs(u.loanAmount),
    from: "U.S. Bank Loan Services",
    to: "Primary Checking",
    status: "completed",
  };
  saveUser({
    ...u,
    loanApproved: true,
    checking: u.checking + u.loanAmount,
    transactions: [tx, ...(u.transactions || [])],
  });
  return true;
}
