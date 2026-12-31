import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Routes, Route, useParams } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/components/common/ProtectedRoutes";
import Index from "./pages/Index";
import Artists from "./pages/Artists";
import ArtistProfile from "./pages/ArtistProfile";
import CustomerSignup from "./pages/CustomerSignup";
import ArtistSignup from "./pages/ArtistSignup";
import ArtistPackages from "./pages/ArtistPackages";
import ArtistDashboard from "./pages/ArtistDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import VerifyEmail from "./pages/VerifyEmail";
import NotFound from "./pages/NotFound";
import ArtistProfileSetup from "./pages/ArtistProfileSetup";
import BookArtist from "./pages/BookArtist";
import Messages from "./pages/Messages";
import BookingHistory from "./pages/BookingHistory";

const queryClient = new QueryClient();

/** The first chat release used /chat/:id. */
const OldChatLink = () => <Navigate to={`/messages/${useParams().id}`} replace />;

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/artists" element={<Artists />} />
            <Route path="/artist/:id" element={<ArtistProfile />} />
            <Route
              path="/artist/my-packages"
              element={<ProtectedRoute roles={["artist"]}><ArtistPackages /></ProtectedRoute>}
            />
            <Route
              path="/artist/setup"
              element={<ProtectedRoute roles={["artist"]}><ArtistProfileSetup /></ProtectedRoute>}
            />
            <Route
              path="/artist/:id/book"
              element={<ProtectedRoute roles={["client"]}><BookArtist /></ProtectedRoute>}
            />
            <Route
              path="/my-bookings"
              element={<ProtectedRoute roles={["client"]}><BookingHistory /></ProtectedRoute>}
            />
            <Route
              path="/messages/:id?"
              element={<ProtectedRoute roles={["client", "artist"]}><Messages /></ProtectedRoute>}
            />
            <Route path="/login" element={<Login />} />
            <Route path="/customer-signup" element={<CustomerSignup />} />
            <Route path="/artist-signup" element={<ArtistSignup />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/chat/:id" element={<OldChatLink />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/artist-dashboard"
              element={
                <ProtectedRoute roles={["artist"]} requireArtistSetup>
                  <ArtistDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={["admin"]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
