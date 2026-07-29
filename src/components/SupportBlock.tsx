import { Link } from "@tanstack/react-router";
import { Headphones, Phone, Mail, ShieldCheck } from "lucide-react";

export function SupportBlock() {
  return (
    <div className="mt-8 border-t pt-5">
      <div className="text-xs text-muted-foreground text-center mb-3">Need help?</div>
      <Link
        to="/support"
        className="w-full bg-brand text-brand-foreground rounded-md font-semibold py-3 flex items-center justify-center gap-2"
      >
        <Headphones className="w-4 h-4" /> Contact Support
      </Link>
      <div className="mt-3 space-y-2 text-sm text-center">
        <a href="tel:+19856023749" className="flex items-center justify-center gap-2 text-brand hover:underline">
          <Phone className="w-4 h-4" /> +1-985-602-3749
        </a>
        <a href="mailto:Shellymurray074@gmail.com" className="flex items-center justify-center gap-2 text-brand hover:underline">
          <Mail className="w-4 h-4" /> Shellymurray074@gmail.com
        </a>
      </div>
      <div className="mt-5 flex justify-center">
        <Link
          to="/admin-login"
          aria-label="Admin"
          className="w-10 h-10 rounded-full border bg-card flex items-center justify-center text-muted-foreground hover:text-brand"
        >
          <ShieldCheck className="w-5 h-5" />
        </Link>
      </div>
    </div>
  );
}
