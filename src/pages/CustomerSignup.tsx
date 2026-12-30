import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import ClientShell from "@/components/client/ClientShell";
import { btn, cardCls, inputCls, labelCls } from "@/components/client/ui";
import { useCreateUser } from "@/hooks/useCreateUser";
import { apiErrorMessage } from "@/lib/utils";

const CustomerSignup = () => {
  const navigate = useNavigate();
  const createUser = useCreateUser();
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", password: "" });
  const [error, setError] = useState("");
  const bind = (k: keyof typeof form) => ({
    value: form[k], className: inputCls,
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value }),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (createUser.isPending) return;
    const phone = form.phone.replace(/[\s-]/g, "").replace(/^\+?88(?=01)/, "");
    const email = form.email.trim();
    if (form.name.trim().length < 2) return setError("Please check: Full name");
    if (!/^01[3-9]\d{8}$/.test(phone)) return setError("Enter a valid 11-digit mobile number, like 01XXXXXXXXX.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Please check: Email");
    if (form.address.trim().length < 2) return setError("Please check: District and area");
    if (form.password.length < 8 || form.password.length > 20) return setError("Password must be 8 to 20 characters.");
    setError("");
    createUser.mutate(
      { name: form.name.trim(), phone, email, address: form.address.trim(), password: form.password, role: "client" },
      {
        onSuccess: () => navigate("/verify-email", { replace: true, state: { email, client: true } }),
        onError: (err) => setError(apiErrorMessage(err, "Unable to create account.")),
      },
    );
  };

  return (
    <ClientShell narrow hideNav>
      <h1 className="mb-2 mt-4 text-2xl font-bold tracking-tight">Create your account</h1>
      <form noValidate onSubmit={submit} className={`${cardCls} pt-1 md:p-6 md:pt-3`}>
        <label className={labelCls}>Full name<input autoComplete="name" maxLength={80} {...bind("name")} /></label>
        <label className={labelCls}>Mobile number<input type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" {...bind("phone")} /></label>
        <label className={labelCls}>Email<input type="email" autoComplete="email" {...bind("email")} /></label>
        <label className={labelCls}>District and area<input placeholder="Mirpur, Dhaka" maxLength={120} {...bind("address")} /></label>
        <label className={labelCls}>Password (8+ characters)<input type="password" autoComplete="new-password" {...bind("password")} /></label>
        {error && <p role="alert" className="mt-3 font-semibold text-destructive">{error}</p>}
        <button type="submit" disabled={createUser.isPending} className={`${btn} mt-3 w-full`}>
          {createUser.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Create account
        </button>
      </form>
      <p className="mt-4 text-center text-muted-foreground">Already have an account? <Link to="/login" className="font-semibold text-primary">Sign in</Link></p>
    </ClientShell>
  );
};

export default CustomerSignup;
