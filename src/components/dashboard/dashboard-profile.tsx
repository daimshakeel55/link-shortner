"use client";

import { createContext, useContext } from "react";

const Profile = createContext({ fullName: "", bio: "", email: "", avatarUrl: null as string | null });
export function DashboardProfileProvider({ value, children }: {
  value: React.ContextType<typeof Profile>;
  children: React.ReactNode;
}) {
  return <Profile.Provider value={value}>{children}</Profile.Provider>;
}
export function useDashboardProfile() {
  return useContext(Profile);
}
