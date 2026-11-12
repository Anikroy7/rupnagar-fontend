import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Sparkles, User, LogOut } from "lucide-react";
import SignupModal from "./SignupModal";
import { useAuth } from "@/context/AuthContext";

const Navbar = () => {
  const [open, setOpen] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuth();

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/artists", label: "Artists" },
  ];

  const roleDashboardLink =
    user?.role === "artist"
      ? { to: "/artist-dashboard", label: "Artist Dashboard" }
      : user?.role === "admin"
        ? { to: "/admin", label: "Admin Dashboard" }
        : null;

  const profileLink = { to: "/profile", label: "My Profile" };
  const expensesLink = { to: "/my-expenses", label: "My Expenses" };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-border/50">
        <div className="container mx-auto flex items-center justify-between h-16 px-4">
          <Link to="/" className="flex items-center gap-2">
            <Sparkles className="h-7 w-7 text-secondary" />
            <span className="text-xl font-bold text-primary">
              Rup<span className="text-secondary">nagor</span>
            </span>
          </Link>

          {/* Desktop */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  location.pathname === l.to ? "text-primary" : "text-muted-foreground"
                }`}
              >
                {l.label}
              </Link>
            ))}

            {isAuthenticated ? (
              <>
                {roleDashboardLink && (
                  <Link
                    to={roleDashboardLink.to}
                    className="text-sm font-medium transition-colors hover:text-primary text-muted-foreground"
                  >
                    {roleDashboardLink.label}
                  </Link>
                )}

                <Link
                  to={profileLink.to}
                  className="text-sm font-medium transition-colors hover:text-primary text-muted-foreground"
                >
                  {profileLink.label}
                </Link>
                <Link
                  to={expensesLink.to}
                  className="text-sm font-medium transition-colors hover:text-primary text-muted-foreground"
                >
                  {expensesLink.label}
                </Link>

                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium transition-colors hover:text-primary text-muted-foreground"
                >
                  Login
                </Link>
                <button
                  onClick={() => setShowSignup(true)}
                  className="gold-gradient-btn px-5 py-2 rounded-full text-sm"
                >
                  Get Started
                </button>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button className="md:hidden p-2" onClick={() => setOpen(!open)}>
            {open ? <X className="h-6 w-6 text-primary" /> : <Menu className="h-6 w-6 text-primary" />}
          </button>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden glass-card border-t border-border/50"
            >
              <div className="px-4 py-4 flex flex-col gap-3">
                {navLinks.map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    onClick={() => setOpen(false)}
                    className={`text-sm font-medium py-2 ${
                      location.pathname === l.to ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    {l.label}
                  </Link>
                ))}

                {isAuthenticated ? (
                  <>
                    {roleDashboardLink && (
                      <Link
                        to={roleDashboardLink.to}
                        onClick={() => setOpen(false)}
                        className="text-sm font-medium py-2 text-muted-foreground"
                      >
                        {roleDashboardLink.label}
                      </Link>
                    )}
                    <Link
                      to={profileLink.to}
                      onClick={() => setOpen(false)}
                      className="text-sm font-medium py-2 text-muted-foreground"
                    >
                      {profileLink.label}
                    </Link>
                    <Link
                      to={expensesLink.to}
                      onClick={() => setOpen(false)}
                      className="text-sm font-medium py-2 text-muted-foreground"
                    >
                      {expensesLink.label}
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        logout();
                      }}
                      className="inline-flex items-center gap-2 text-sm font-medium py-2 text-muted-foreground"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setOpen(false)}
                      className="text-sm font-medium py-2 text-muted-foreground"
                    >
                      Login
                    </Link>
                    <button
                      onClick={() => { setOpen(false); setShowSignup(true); }}
                      className="gold-gradient-btn px-5 py-2.5 rounded-full text-sm text-center mt-2"
                    >
                      Get Started
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <SignupModal open={showSignup} onClose={() => setShowSignup(false)} />
    </>
  );
};

export default Navbar;
