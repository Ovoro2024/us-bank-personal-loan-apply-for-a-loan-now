import { BankShell } from "@/components/BankShell";
import { Headphones, Phone, Mail } from "lucide-react";
import { Link } from "@tanstack/react-router";

export const SUPPORT_PHONE = "+1-985-602-3749";
export const SUPPORT_EMAIL = "Shellymurray074@gmail.com";

export function WithdrawalGate({ backTo = "/dashboard" }: { backTo?: string }) {
  return (
    <BankShell title="Withdrawal confirmation" back={backTo}>
      <div className="bg-card border rounded-lg p-6 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-brand/10 text-brand flex items-center justify-center mx-auto">
          <Headphones className="w-8 h-8" />
        </div>
        <p className="text-sm text-foreground leading-relaxed">
          Please contact the support team to get your withdrawal confirmation code. Once confirmed, your funds will be sent to your bank account or money app.
        </p>

        <Link
          to="/support"
          className="block w-full bg-brand text-brand-foreground rounded-md font-semibold py-3"
        >
          Contact Support Team for withdrawal confirmation code
        </Link>

        <div className="space-y-2 text-sm">
          <a
            href={`tel:${SUPPORT_PHONE.replace(/\D/g, "")}`}
            className="flex items-center justify-center gap-2 text-brand hover:underline"
          >
            <Phone className="w-4 h-4" />
            {SUPPORT_PHONE}
          </a>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="flex items-center justify-center gap-2 text-brand hover:underline"
          >
            <Mail className="w-4 h-4" />
            {SUPPORT_EMAIL}
          </a>
        </div>
      </div>
    </BankShell>
  );
}
