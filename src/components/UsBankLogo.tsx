import logoAsset from "@/assets/usbank-logo.png.asset.json";

type Variant = "light" | "dark";

/**
 * U.S. Bank logo.
 * - variant="light": use on WHITE / light backgrounds. Renders the actual
 *   U.S. Bank logo image (red shield + navy "bank"), exactly as provided.
 * - variant="dark":  use on DARK backgrounds. Same red shield + white "bank".
 */
export function UsBankLogo({
  variant = "dark",
  className = "",
  height = 48,
}: {
  variant?: Variant;
  className?: string;
  height?: number;
}) {
  if (variant === "light") {
    return (
      <img
        src={logoAsset.url}
        alt="U.S. Bank"
        style={{ height }}
        className={`w-auto object-contain ${className}`}
      />
    );
  }

  // Dark background variant: red shield with white "us" + white "bank"
  return (
    <div
      className={`inline-flex items-center gap-2 leading-none ${className}`}
      style={{ height }}
      aria-label="U.S. Bank"
    >
      <span
        className="relative inline-flex items-center justify-center bg-[#e5142c] text-white font-extrabold"
        style={{
          height: "100%",
          aspectRatio: "1 / 1",
          paddingInline: "0.35em",
          fontSize: `${height * 0.62}px`,
          clipPath:
            "polygon(0 0, 100% 0, 100% 78%, 50% 100%, 0 78%)",
          letterSpacing: "-0.04em",
        }}
      >
        us
      </span>
      <span
        className="font-extrabold text-white"
        style={{
          fontSize: `${height * 0.78}px`,
          letterSpacing: "-0.04em",
        }}
      >
        bank
        <sup className="text-[0.4em] align-super ml-0.5">®</sup>
      </span>
    </div>
  );
}
