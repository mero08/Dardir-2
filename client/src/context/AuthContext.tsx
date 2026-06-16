import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import api from "../api/axios";
import type { User } from "../types";

interface AuthContextProps {
  user: User |null;
  loading: boolean;
  login: (username: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const refreshSession = async () => {
      try {
        // Refresh access token
        await api.post("/auth/refresh");

        // Get current user profile
        const profile = await api.get("/auth/profile");

        setUser(profile.data.data);

        localStorage.setItem(
          "dardir_role",
          profile.data.data.role,
        );
      } catch (error) {
        console.error("Session refresh failed:", error);

        setUser(null);

        localStorage.removeItem("dardir_role");
      } finally {
        setLoading(false);
      }
    };

    refreshSession();
  }, []);

  const login = async (
    username: string,
    password: string,
  ): Promise<User> => {
    const response = await api.post("/auth/login", {
      username,
      password,
    });

    const loggedUser = response.data.data;

    setUser(loggedUser);

    localStorage.setItem(
      "dardir_role",
      loggedUser.role,
    );

    return loggedUser;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setUser(null);

      localStorage.removeItem("dardir_role");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider",
    );
  }

  return context;
};