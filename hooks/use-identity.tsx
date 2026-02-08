"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

interface IdentityContextType {
  userName: string | null;
  setUserName: (name: string) => void;
  isLoading: boolean;
}

const IdentityContext = createContext<IdentityContextType | undefined>(
  undefined,
);

export function IdentityProvider({ children }: { children: React.ReactNode }) {
  const [userName, setUserNameState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedName = localStorage.getItem("qa_dashboard_name");
    if (storedName) {
      setUserNameState(storedName);
    }
    setIsLoading(false);
  }, []);

  const setUserName = (name: string) => {
    localStorage.setItem("qa_dashboard_name", name);
    setUserNameState(name);
  };

  return (
    <IdentityContext.Provider value={{ userName, setUserName, isLoading }}>
      {children}
    </IdentityContext.Provider>
  );
}

export function useIdentity() {
  const context = useContext(IdentityContext);
  if (context === undefined) {
    throw new Error("useIdentity must be used within an IdentityProvider");
  }
  return context;
}
