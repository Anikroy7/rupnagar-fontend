import type { FormEvent, ReactNode } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export const box = "rounded-2xl border border-border bg-white/90 p-4 sm:p-5 shadow-[0_8px_24px_rgba(7,72,63,0.07)]";
export const field =
  "block w-full min-w-0 mt-1.5 px-3 py-3 rounded-xl border border-border bg-white/90 text-base font-normal text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-secondary";
export const label = "block font-medium text-foreground";
export const chip = (on: boolean) =>
  cn(
    "border px-4 py-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary",
    on ? "border-primary bg-primary/10 font-semibold text-foreground" : "border-border bg-white/90 text-foreground hover:border-primary",
  );
export const primaryBtn = "gold-gradient-btn hover:scale-100 rounded-xl py-3.5 flex items-center justify-center gap-2 disabled:opacity-60";
export const plainBtn = "rounded-xl border border-border bg-white/90 py-3.5 font-semibold text-foreground hover:bg-muted disabled:opacity-60";

interface Props {
  title?: string;
  subtitle?: string;
  /** 1 to 4 shows the progress bar. */
  step?: number;
  error?: string;
  nextLabel?: string;
  onNext?: () => void;
  onBack?: () => void;
  busy?: boolean;
  headerAction?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}

/** Page frame shared by every artist registration step. */
const OnboardingShell = ({ title, subtitle, step, error, nextLabel = "Continue", onNext, onBack, busy, headerAction, footer, children }: Props) => {
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!busy) onNext?.();
  };

  return (
    <main className="min-h-screen font-figtree text-base">
      <form noValidate onSubmit={submit} className="mx-auto max-w-[520px] px-4 py-5">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold text-primary">
            ✦ Rup<span className="text-secondary">nagor</span>
          </Link>
          {headerAction}
        </div>

        {step && (
          <div className="mt-3 flex gap-1" role="progressbar" aria-label={`Step ${step} of 4`} aria-valuemin={1} aria-valuemax={4} aria-valuenow={step}>
            {[1, 2, 3, 4].map((n) => (
              <i key={n} className={cn("h-1 flex-1 rounded", n <= step ? "bg-primary" : "bg-border")} />
            ))}
          </div>
        )}

        {title && <h1 className="mt-4 text-[1.6rem] font-bold leading-tight text-foreground">{title}</h1>}
        {subtitle && <p className="mt-0.5 text-muted-foreground">{subtitle}</p>}

        <div className="mt-4 space-y-4">{children}</div>

        {error && <p role="alert" className="mt-4 text-sm font-medium text-destructive">{error}</p>}

        {onNext && (
          <div className="mt-5 flex gap-2.5">
            {onBack && (
              <button type="button" onClick={onBack} disabled={busy} className={cn(plainBtn, "flex-[0.6]")}>Back</button>
            )}
            <button type="submit" disabled={busy} className={cn(primaryBtn, "flex-1")}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} {nextLabel}
            </button>
          </div>
        )}
        {footer}
      </form>
    </main>
  );
};

export default OnboardingShell;
