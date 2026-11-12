import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { apiPost } from "@/config/api";
import {
  getBrowserCookie,
  removeBrowserCookie,
  setBrowserCookie,
} from "@/config/cookieInstance";
import {
  AUTH_ACCESS_TOKEN_COOKIE,
  AUTH_REFRESH_TOKEN_COOKIE,
  AUTH_USER_COOKIE,
} from "@/constants/constants";
import type { LoginResponse, LoginUser } from "@/services/authService";
import { userService } from "@/services/userService";

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: LoginUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  login: (response: LoginResponse) => void;
  logout: () => void;
  refreshAccessToken: () => Promise<boolean>;
  refreshUserInfo: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<LoginUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);

  const syncUserCookie = useCallback((nextUser: LoginUser | null) => {
    if (nextUser) {
      setBrowserCookie(AUTH_USER_COOKIE, JSON.stringify(nextUser), {
        path: "/",
        secure: window.location.protocol === "https:",
        sameSite: "strict",
      });
    } else {
      removeBrowserCookie(AUTH_USER_COOKIE);
    }
  }, []);

  const setSession = useCallback(
    (response: LoginResponse) => {
      const nextAccessToken = response?.accessToken ?? null;
      const nextRefreshToken = response?.refreshToken ?? null;
      const nextUser = response?.data ?? null;

      setAccessToken(nextAccessToken);
      setRefreshToken(nextRefreshToken);
      setUser(nextUser);
      setIsAuthenticated(Boolean(nextAccessToken));

      if (nextAccessToken) {
        setBrowserCookie(AUTH_ACCESS_TOKEN_COOKIE, nextAccessToken, {
          path: "/",
          secure: window.location.protocol === "https:",
          sameSite: "strict",
        });
      }

      if (nextRefreshToken) {
        setBrowserCookie(AUTH_REFRESH_TOKEN_COOKIE, nextRefreshToken, {
          path: "/",
          secure: window.location.protocol === "https:",
          sameSite: "strict",
        });
      }

      syncUserCookie(nextUser);
    },
    [syncUserCookie],
  );

  const fetchCurrentUser = useCallback(async () => {
    try {
      const response = await userService.getCurrentUser();
      const nextUser = response ?? null;

      setUser(nextUser);
      syncUserCookie(nextUser);
      return nextUser;
    } catch (error) {
      console.error("Failed to fetch current user from backend:", error);
      setUser(null);
      removeBrowserCookie(AUTH_USER_COOKIE);
      return null;
    }
  }, [syncUserCookie]);

  const restoreSession = useCallback(async () => {
    const nextAccessToken = getBrowserCookie(AUTH_ACCESS_TOKEN_COOKIE) as
      | string
      | undefined;
    const nextRefreshToken = getBrowserCookie(AUTH_REFRESH_TOKEN_COOKIE) as
      | string
      | undefined;
    const nextUserRaw = getBrowserCookie(AUTH_USER_COOKIE) as
      | string
      | undefined;
    console.log({nextAccessToken, nextRefreshToken, nextUserRaw});
    const nextUser = nextUserRaw
      ? nextUserRaw as LoginUser
      : null;

    setAccessToken(nextAccessToken ?? null);
    setRefreshToken(nextRefreshToken ?? null);
    setUser(nextUser);
    setIsAuthenticated(Boolean(nextAccessToken));

    if (nextAccessToken) {
      try {
        const currentUser = (await fetchCurrentUser()) ?? nextUser;
        setUser(currentUser);
        syncUserCookie(currentUser);
      } catch (error) {
        console.error("Failed to restore user session:", error);
      }
    }

    setIsLoading(false);
  }, [fetchCurrentUser, syncUserCookie]);

  const refreshAccessToken = useCallback(async () => {
    try {
      const response = await apiPost<
        {},
        { data?: { accessToken?: string }; accessToken?: string }
      >("/auth/refresh-token", {}, { withCredentials: true });

      const nextAccessToken =
        response?.data?.data?.accessToken ?? response?.data?.accessToken;

      if (!nextAccessToken) {
        return false;
      }

      setAccessToken(nextAccessToken);
      setIsAuthenticated(true);
      setBrowserCookie(AUTH_ACCESS_TOKEN_COOKIE, nextAccessToken, {
        path: "/",
        secure: window.location.protocol === "https:",
        sameSite: "strict",
      });

      return true;
    } catch (error) {
      console.error("Failed to refresh token:", error);
      logout();
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);
    setIsAuthenticated(false);

    removeBrowserCookie(AUTH_ACCESS_TOKEN_COOKIE);
    removeBrowserCookie(AUTH_REFRESH_TOKEN_COOKIE);
    removeBrowserCookie(AUTH_USER_COOKIE);
  }, []);

  const refreshUserInfo = useCallback(async () => {
    if (!isAuthenticated) {
      return;
    }

    await fetchCurrentUser();
  }, [fetchCurrentUser, isAuthenticated]);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading,
        user,
        accessToken,
        refreshToken,
        login: setSession,
        logout,
        refreshAccessToken,
        refreshUserInfo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
