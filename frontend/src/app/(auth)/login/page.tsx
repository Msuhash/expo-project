import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/LoginForm";

export const metadata: Metadata = {
  title: "Sign In — Expo Workspace",
  description:
    "Sign in to your Expo Workspace account to manage exhibitions, teams, booths, and schedules.",
};

export default function LoginPage() {
  return <LoginForm />;
}
