import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Sparkles, Check, ChevronRight } from "lucide-react";

import Layout from "@/components/Layout";
import { useCreateUser } from "@/hooks/useCreateUser";

interface CustomerSignupProps {
  role?: "client" | "artist";
}

const CustomerSignup = ({ role = "client" }: CustomerSignupProps) => {
  const [step, setStep] = useState(0);
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    address: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const { mutate: createUser, isPending } = useCreateUser();
  const isArtist = role === "artist";

  const handleCreateAccount = () => {
    if (
      !form.name ||
      !form.email ||
      !form.phone ||
      !form.password ||
      !form.address
    ) {
      setErrorMessage("Please fill in all required fields.");
      return;
    }

    setErrorMessage("");

    createUser(
      {
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        address: form.address,
        profileImage: "",
        role,
        status: "active",
        isDeleted: false,
        isVerified: false,
      },
      {
        onSuccess: () => {
          setStep(1);
        },
        onError: (err: any) => {
          setErrorMessage(
            err?.response?.data?.message || "Unable to create account.",
          );
        },
      },
    );
  };

  return (
    <Layout>
      <section className="section-padding min-h-[80vh] flex items-center">
        <div className="container mx-auto max-w-lg">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-card rounded-2xl p-8"
          >
            {step === 0 && (
              <div className="space-y-4">
                <div className="text-center mb-4">
                  <Sparkles className="h-10 w-10 text-secondary mx-auto mb-2" />
                  <h2 className="text-xl font-bold text-foreground">
                    {isArtist ? "Join as an Artist" : "Create Your Client Account"}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {isArtist
                      ? "Create your artist profile and complete your setup after verification."
                      : "Create your account to discover artists and book your preferred services."}
                  </p>
                </div>

                <input
                  placeholder="Full Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                />

                <input
                  placeholder="Email Address"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                />

                <div className="flex gap-2">
                  <span className="px-3 py-3 rounded-xl border border-border bg-muted text-sm text-muted-foreground">
                    +88
                  </span>
                  <input
                    placeholder="01XXXXXXXXX"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="flex-1 px-4 py-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                  />
                </div>

                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="Password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                <input
                  placeholder={isArtist ? "Location (City, District)" : "Address"}
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                />

                {errorMessage && (
                  <p className="text-sm text-red-500">{errorMessage}</p>
                )}
              </div>
            )}

            {step === 1 && (
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                  <Check className="h-8 w-8 text-primary" />
                </div>
                <h2 className="text-xl font-bold text-foreground">
                  Verify Your Email
                </h2>
                <p className="text-sm text-muted-foreground">
                  We&apos;ve sent a verification link to <strong>{form.email || "your email"}</strong>.
                  {isArtist
                    ? " Verify it, then complete your Profile Setup to add services and portfolio."
                    : " Verify it to activate your customer account."}
                </p>

                <Link
                  to="/login"
                  className="w-full gold-gradient-btn py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-1"
                >
                  Go to Login <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
            )}

            {step === 0 && (
              <button
                type="button"
                onClick={handleCreateAccount}
                disabled={isPending}
                className="w-full mt-6 gold-gradient-btn py-3 rounded-xl text-sm font-semibold disabled:opacity-70"
              >
                {isPending ? "Creating..." : "Register"}
              </button>
            )}
          </motion.div>
        </div>
      </section>
    </Layout>
  );
};

export default CustomerSignup;
