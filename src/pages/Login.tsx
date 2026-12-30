import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, Sparkles } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import Layout from "@/components/Layout";
import { useLogin } from "@/hooks/useLogin";
import { toast } from "@/components/ui/sonner";
import { useAuth } from "@/context/AuthContext";
import { resolveHome } from "@/lib/roleHome";

const Login = () => {
  const navigate = useNavigate();
  const qc = useQueryClient();
  // email: set after verification. from: the page that asked the visitor to sign in.
  const { email: signupEmail = "", from } = (useLocation().state ?? {}) as { email?: string; from?: string };
  const { login, isAuthenticated, isLoading, user } = useAuth();

  // already signed in -> go to the role home instead of showing the form
  useEffect(() => {
    if (!isLoading && isAuthenticated && user?.role) {
      // client -> where they were or browse artists, artist -> setup (if incomplete) or dashboard, admin -> admin
      if (user.role === "client" && from) navigate(from, { replace: true });
      else resolveHome(user.role).then((to) => navigate(to, { replace: true }));
    }
  }, [isLoading, isAuthenticated, user?.role, from, navigate]);
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({ email: signupEmail, password: "" });
  const { mutate: loginUser, isPending } = useLogin();

  const handleLogin = () => {
    if (!form.email || !form.password) {
      toast.error("Please enter your email and password.");
      return;
    }

    loginUser(
      {
        email: form.email,
        password: form.password,
      },
      {
        onSuccess: (response) => {
          qc.clear(); // drop data cached for a previous account
          login(response); // the effect above then leaves this page
          toast.success("Logged in successfully.");
        },
        onError: (error: any) => {
          if (error?.response?.data?.code === "EMAIL_NOT_VERIFIED") {
            toast.info(error.response.data.message);
            navigate("/verify-email", { state: { email: form.email.trim() } });
            return;
          }
          toast.error(error?.response?.data?.message || "Unable to login.");
        },
      },
    );
  };

  return (
    <Layout>
      <section className="section-padding min-h-[80vh] flex items-center">
        <div className="container mx-auto max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card rounded-2xl p-8"
          >
            <div className="text-center mb-6">
              <Sparkles className="h-10 w-10 text-secondary mx-auto mb-3" />
              <h1 className="text-2xl font-bold text-foreground">
                Welcome Back
              </h1>
              <p className="text-sm text-muted-foreground">
                Sign in to continue your journey on Rupnagor
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-foreground block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground block mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:ring-2 focus:ring-primary focus:outline-none pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showPass ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogin}
                disabled={isPending}
                className="w-full gold-gradient-btn py-3 rounded-xl text-sm font-semibold disabled:opacity-70"
              >
                {isPending ? "Signing in..." : "Sign In"}
              </button>

              <p className="text-center text-sm text-muted-foreground">
                Don&apos;t have an account?{" "}
                <Link
                  to="/customer-signup"
                  className="text-primary font-medium"
                >
                  Create one
                </Link>
              </p>
            </div>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
};

export default Login;
