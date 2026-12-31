import type { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { ChevronLeft, Home, LayoutGrid, MessageSquare } from "lucide-react";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import { useUnreadCount } from "@/hooks/useChat";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/artists", label: "Home", icon: Home },
  { to: "/messages", label: "Messages", icon: MessageSquare },
  { to: "/my-bookings", label: "Dashboard", icon: LayoutGrid },
];

interface Props {
  children: ReactNode;
  /** Forms stay narrow on a laptop, lists and profiles use the wider space. */
  narrow?: boolean;
  /** Shows the round back button. */
  backTo?: string;
  hideNav?: boolean;
  hideNavOnMobile?: boolean;
  /** The page is exactly one screen tall and scrolls inside, like a messenger. */
  fill?: boolean;
}

/** Page frame for the client side: the usual top navbar, and Home / Messages / Dashboard at the bottom once signed in. */
const ClientShell = ({ children, narrow, backTo, hideNav, hideNavOnMobile, fill }: Props) => {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const showNav = !hideNav && isAuthenticated && user?.role === "client";
  const unread = useUnreadCount(showNav);

  return (
    <>
    {/* outside the client theme so the top bar looks exactly like on the other pages */}
    <Navbar />
    <div className="client-theme pt-16">
      <main className={cn(
        "mx-auto w-full max-w-[480px] px-4 pt-4", narrow ? "md:max-w-[560px]" : "md:max-w-3xl lg:max-w-6xl lg:px-6",
        fill
          ? cn("h-[calc(100dvh-4rem)] max-w-none px-2 pb-2 pt-2 md:px-4", showNav && (hideNavOnMobile ? "md:pb-[4.5rem]" : "pb-[4.5rem]"))
          : showNav ? "pb-28" : "pb-10",
      )}>
        {backTo && (
          <button type="button" onClick={() => navigate(backTo)} aria-label="Back" className="mt-2.5 grid h-10 w-10 place-items-center rounded-full border border-border bg-card shadow-[0_2px_8px_rgba(107,24,64,0.08)] hover:bg-accent">
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        {children}
      </main>

      {showNav && (
        <nav className={cn("fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card px-1 pt-1 pb-[calc(0.25rem+env(safe-area-inset-bottom))]", hideNavOnMobile && "hidden md:block")}>
          <div className="mx-auto flex lg:max-w-6xl">
            {NAV.map((n) => (
              <NavLink
                key={n.to} to={n.to}
                className={({ isActive }) => cn("flex flex-1 flex-col items-center gap-0.5 rounded-xl p-1.5 text-xs font-semibold", isActive ? "bg-accent text-primary" : "text-muted-foreground hover:text-primary")}
              >
                <span className="relative">
                  <n.icon className="h-5 w-5" strokeWidth={1.8} />
                  {n.to === "/messages" && unread > 0 && (
                    <span aria-label={`${unread} unread`} className="absolute -right-2.5 -top-1.5 rounded-full bg-primary px-1.5 text-[10px] leading-4 text-primary-foreground">{unread > 99 ? "99+" : unread}</span>
                  )}
                </span>
                {n.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </div>
    </>
  );
};

export default ClientShell;
