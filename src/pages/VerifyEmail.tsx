import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import ClientShell from "@/components/client/ClientShell";
import { btn, btnAlt, cardCls, inputCls, labelCls } from "@/components/client/ui";
import OnboardingShell, { box, field, label } from "@/components/artist/onboarding/OnboardingShell";
import { toast } from "@/components/ui/sonner";
import { apiErrorMessage } from "@/lib/utils";
import { authService } from "@/services/authService";

/** Reached after signup, or from the login page when the account is not verified yet. */
const VerifyEmail = () => {
  const navigate = useNavigate();
  // client: came from client signup, so use the client design
  const { email: knownEmail = "", client } = (useLocation().state ?? {}) as { email?: string; client?: boolean };
  const [typedEmail, setTypedEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const verify = useMutation({ mutationFn: authService.verifyCode });
  const email = knownEmail || typedEmail.trim();

  const submit = () => {
    if (!email) return setError("Enter your email address.");
    if (code.length !== 6) return setError("Enter the 6-digit code.");
    setError("");
    verify.mutate(
      { email, code },
      {
        onSuccess: () => {
          toast.success("Email verified! You can sign in now.");
          navigate("/login", { replace: true, state: { email } });
        },
        onError: (e) => setError(apiErrorMessage(e, "Could not verify. Please try again.")),
      },
    );
  };

  if (client) {
    return (
      <ClientShell narrow hideNav>
        <h1 className="mt-4 text-2xl font-bold tracking-tight">Verify your email</h1>
        <p className="mb-2 mt-0.5 text-muted-foreground">Enter the 6-digit code for <b className="text-foreground">{knownEmail}</b></p>
        <form noValidate onSubmit={(e) => { e.preventDefault(); if (!verify.isPending) submit(); }} className={`${cardCls} pt-1`}>
          <label className={labelCls}>Code
            <input
              autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className={`${inputCls} text-center !text-[1.8rem] tracking-[0.5em]`}
            />
          </label>
          <p className="mt-1 text-center text-muted-foreground">Emails are not sent yet. Demo code: 123456</p>
          {error && <p role="alert" className="mt-2 text-center font-semibold text-destructive">{error}</p>}
          <button type="submit" disabled={verify.isPending} className={`${btn} mt-2.5 w-full`}>Verify</button>
        </form>
        <Link to="/customer-signup" className={`${btnAlt} mt-2.5 w-full`}>Change email</Link>
      </ClientShell>
    );
  }

  return (
    <OnboardingShell
      title="Verify your email" subtitle={knownEmail ? `Enter the 6-digit code for ${knownEmail}.` : "Enter your email and the 6-digit code."}
      error={error} nextLabel="Verify" onNext={submit} busy={verify.isPending}
      footer={
        <p className="mt-4 text-center text-muted-foreground">
          Already verified? <Link to="/login" state={{ email }} className="font-semibold text-primary">Sign in</Link>
        </p>
      }
    >
      <div className={`${box} space-y-4`}>
        {!knownEmail && (
          <label className={label}>Email
            <input className={field} type="email" autoComplete="email" placeholder="you@example.com" value={typedEmail} onChange={(e) => setTypedEmail(e.target.value)} />
          </label>
        )}
        <div>
          <label className={label}>Code
            <input
              autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className={`${field} tracking-[0.3em]`}
            />
          </label>
          <p className="mt-2 text-sm text-muted-foreground">Emails are not sent yet. Demo code: 123456</p>
        </div>
      </div>
    </OnboardingShell>
  );
};

export default VerifyEmail;
