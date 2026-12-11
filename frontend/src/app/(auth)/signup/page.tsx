import type { Metadata } from "next";
import { SignupForm } from "@/features/auth/SignupForm";

export const metadata: Metadata = {
  title: "Get Started — Expo Workspace",
  description:
    "Create your Expo Workspace account to organize indoor exhibitions, teams, booths, and visitor registrations.",
};

export default function SignupPage() {
  return <SignupForm />;
}
