import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import OnboardingShell, { box, field, label } from "@/components/artist/onboarding/OnboardingShell";
import { useAuth } from "@/context/AuthContext";
import { useCreateUser } from "@/hooks/useCreateUser";
import { resolveHome } from "@/lib/roleHome";
import { apiErrorMessage } from "@/lib/utils";

const ArtistSignup = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, user } = useAuth();
  const createUser = useCreateUser();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const set = (patch: Partial<typeof form>) => setForm({ ...form, ...patch });

  useEffect(() => {
    if (!isLoading && isAuthenticated && user?.role) {
      resolveHome(user.role).then((to) => navigate(to, { replace: true }));
    }
  }, [isLoading, isAuthenticated, user?.role, navigate]);

  const phone = form.phone.replace(/[\s-]/g, "").replace(/^\+?88(?=01)/, "");
  const email = form.email.trim();

  const submitAccount = () => {
    if (!form.name.trim() || !email || !phone || !form.password) return setError("Fill in all fields to continue.");
    if (form.name.trim().length < 2) return setError("Enter your full name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Enter a valid email address.");
    if (!/^01[3-9]\d{8}$/.test(phone)) return setError("Enter a valid 11-digit mobile number, like 01XXXXXXXXX.");
    if (form.password.length < 6 || form.password.length > 20) return setError("Password must be 6 to 20 characters.");
    setError("");
    createUser.mutate(
      { name: form.name.trim(), email, phone, password: form.password, role: "artist" },
      {
        // the account exists but stays unverified, and cannot sign in, until the code is entered
        onSuccess: () => navigate("/verify-email", { replace: true, state: { email } }),
        onError: (e) => setError(apiErrorMessage(e, "Unable to create account.")),
      },
    );
  };

  return (
    <OnboardingShell
      title="Create your artist account" subtitle="Join Rupnagor and start getting bookings." error={error}
      nextLabel="Create account" onNext={submitAccount} busy={createUser.isPending}
      footer={
        <p className="mt-4 text-center text-muted-foreground">
          Already have an account? <Link to="/login" className="font-semibold text-primary">Sign in</Link>
        </p>
      }
    >
      <div className={`${box} space-y-4`}>
        <label className={label}>Full name
          <input className={field} autoComplete="name" maxLength={80} value={form.name} onChange={(e) => set({ name: e.target.value })} />
        </label>
        <label className={label}>Email
          <input className={field} type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(e) => set({ email: e.target.value })} />
        </label>
        <label className={label}>Mobile number
          <input className={field} type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" value={form.phone} onChange={(e) => set({ phone: e.target.value })} />
        </label>
        <label className={label}>Password
          <input className={field} type="password" autoComplete="new-password" value={form.password} onChange={(e) => set({ password: e.target.value })} />
          <small className="mt-1 block font-normal text-muted-foreground">6 to 20 characters</small>
        </label>
      </div>
    </OnboardingShell>
  );
};

export default ArtistSignup;
