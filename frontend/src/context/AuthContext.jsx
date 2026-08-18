import { createContext, useContext, useState } from "react";
import { loginUser, registerUser } from "../api/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("xerox_user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      localStorage.removeItem("xerox_user");
      localStorage.removeItem("xerox_token");
      return null;
    }
  });

  const persist = (data) => {
    localStorage.setItem("xerox_token", data.token);
    localStorage.setItem("xerox_user", JSON.stringify(data));
    setUser(data);
  };

  const login = async (email, password) => {
    const res = await loginUser({ email, password });
    persist(res.data);
    return res.data;
  };

  const register = async (payload) => {
    const res = await registerUser(payload);
    persist(res.data);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem("xerox_token");
    localStorage.removeItem("xerox_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
