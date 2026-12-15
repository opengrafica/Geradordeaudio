import Link from "next/link";
import { clsx } from "clsx";

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden>
      <rect width="48" height="48" rx="12" fill="#0d2242" />
      <path d="M10 34 L20 24 L27 30 L38 16" stroke="#10b981" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="38" cy="16" r="4" fill="#d4ab35" />
    </svg>
  );
}

export function Logo({ light, href = "/" }: { light?: boolean; href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5">
      <LogoMark />
      <span className={clsx("leading-tight", light ? "text-white" : "text-navy-900")}>
        <span className="block text-[15px] font-extrabold">Minha Vida Financeira</span>
        <span className={clsx("block text-[11px] font-medium", light ? "text-gold-300" : "text-gold-600")}>Organize · Economize · Invista</span>
      </span>
    </Link>
  );
}
