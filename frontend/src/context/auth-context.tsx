"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { getMeApi, loginApi, signupApi } from "@/features/auth/api";
import { ApiError } from "@/lib/api-client";
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "@/lib/auth-storage";
import type { LoginPayload, SignupPayload, User } from "@/types/auth";

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<User>;
  signup: (payload: SignupPayload) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({children}: {children: ReactNode}) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    let isMounted = true;

    async function hydrateAuth() {

      try {
        const token = getAccessToken();
        if(!token) return;

        const currentuser = await getMeApi();
        if(isMounted) {
          setUser(currentuser)
        }

      } catch (error) {
        if(error instanceof ApiError && error.status === 401) {
          clearAccessToken();
        }

        if(isMounted){
          setUser(null)
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void hydrateAuth();

    return () => {
      isMounted = false;
    }
  }, [])

  const refreshUser = useCallback(async (): Promise<User | null> => {
    const token = getAccessToken();
    if(!token){
      setUser(null);
      return null;
    }

    try {
      const currentUser = await getMeApi();
      setUser(currentUser);
      return currentUser;
    } catch (error) {
      if(error instanceof ApiError && error.status === 401){
        clearAccessToken();
        setUser(null)
      }
      throw error
    }
  }, [])

  const login = useCallback(async (payload: LoginPayload): Promise<User> => {
    const {accessToken, user} = await loginApi(payload);
    setAccessToken(accessToken);
    setUser(user);
    router.push("/expos")
    return user;
  }, [router]);

   const signup = useCallback(
    async (payload: SignupPayload): Promise<User> => {
      const {accessToken, user} = await signupApi(payload);
      setAccessToken(accessToken);
      setUser(user);
      router.push("/expos");
      return user;
    },
    [router],
  );

  const logout = useCallback(() => {
    clearAccessToken();
    setUser(null);
    router.push("/login");
  }, [router])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: user !== null,
      login,
      signup,
      logout,
      refreshUser,
    }),
    [user, isLoading, login, signup, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}