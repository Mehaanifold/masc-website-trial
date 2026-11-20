"use client";

import React from "react";
import ThemeProvider from "@/components/ThemeProvider";

export const HomeThemeWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <>{children}</>;
};

export default ThemeProvider;
