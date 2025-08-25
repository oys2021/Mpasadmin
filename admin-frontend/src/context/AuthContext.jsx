"use client";
import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = "https://oys25.pythonanywhere.com";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(localStorage.getItem("accessToken") || null);
  const [refreshToken, setRefreshToken] = useState(localStorage.getItem("refreshToken") || null);
  const [isLoading, setIsLoading] = useState(true);

  const storeSession = (userData, access, refresh, rememberMe = false) => {
    setUser(userData);
    setAccessToken(access);
    setRefreshToken(refresh);

    localStorage.setItem("accessToken", access);
    localStorage.setItem("refreshToken", refresh);
    localStorage.setItem("user", JSON.stringify(userData));
    if (rememberMe) {
      localStorage.setItem("rememberMe", "true");
    }
  };

  const login = async (email, password, rememberMe = false) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: email, password, role: "admin" }),
      });

      const data = await response.json();

      if (!response.ok) {
        const firstKey = Object.keys(data)[0];
        const errorMsg = Array.isArray(data[firstKey]) ? data[firstKey][0] : data[firstKey];
        throw new Error(errorMsg || "Login failed.");
      }

      const { access, refresh } = data.tokens;
      const userData = { email }; // Optionally decode JWT for full user data
      storeSession(userData, access, refresh, rememberMe);

      navigate("/");
    } catch (error) {
      throw error;
    }
  };

  const logout = useCallback(() => {
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    localStorage.removeItem("rememberMe");
    navigate("/login");
  }, [navigate]);

  const refreshAccessToken = useCallback(async () => {
    if (!refreshToken) return logout();

    try {
      const response = await fetch(`${API_BASE_URL}/api/users/token/refresh/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: refreshToken }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error("Token refresh failed");

      setAccessToken(data.access);
      localStorage.setItem("accessToken", data.access);
      return data.access;
    } catch (error) {
      logout();
      return null;
    }
  }, [refreshToken, logout]);

  const secureFetch = useCallback(
    async (url, options = {}) => {
      let token = accessToken || localStorage.getItem("accessToken");

      let response = await fetch(url, {
        ...options,
        headers: {
          ...(options.headers || {}),
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (response.status === 401) {
        const newToken = await refreshAccessToken();
        if (!newToken) return null;

        response = await fetch(url, {
          ...options,
          headers: {
            ...(options.headers || {}),
            Authorization: `Bearer ${newToken}`,
            "Content-Type": "application/json",
          },
        });
      }

      if (!response.ok) {
        console.error(`Secure fetch failed: ${url}`, await response.text());
        return null;
      }

      return response.json();
    },
    [accessToken, refreshAccessToken]
  );

  useEffect(() => {
    const initializeSession = () => {
      const storedAccess = localStorage.getItem("accessToken");
      const storedRefresh = localStorage.getItem("refreshToken");
      const storedUser = localStorage.getItem("user");

      if (storedAccess && storedUser) {
        setAccessToken(storedAccess);
        setRefreshToken(storedRefresh);
        setUser(JSON.parse(storedUser));
      }
      setIsLoading(false);
    };

    initializeSession();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isLoading,
        login,
        logout,
        refreshAccessToken,
        secureFetch,
        setUser,
        setAccessToken,
        isLoggedIn: !!accessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
