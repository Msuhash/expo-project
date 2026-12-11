import type { Metadata } from "next";
import {
  Bitter,
  Geist,
  Geist_Mono,
  Instrument_Sans,
  Source_Code_Pro,
} from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { AuthProvider } from "@/context/auth-context";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bitter = Bitter({
  variable: "--font-bitter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const sourceCodePro = Source_Code_Pro({
  variable: "--font-source-code-pro",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Expo Workspace — Every Expo. Every Task. Every Team Member. One Workspace.",
  description:
    "Plan indoor expos, coordinate teams, manage exhibitors, booths, agenda, and visitor registrations.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${bitter.variable} ${instrumentSans.variable} ${sourceCodePro.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            closeButton
            toastOptions={{
              style: {
                backgroundColor: "#091315",
                color: "#eae4d4",
                border: "1px solid #3e494b",
                borderRadius: "12px",
                fontFamily: "var(--font-instrument-sans), sans-serif",
              },
              classNames: {
                title: "font-semibold text-sm",
                description: "text-xs text-ink-muted!",
                closeButton:
                  "bg-ink-surface! text-ink-muted! border-ink-border! hover:text-on-ink-black!",
                success: "border-dusty-teal!",
                error: "border-red-500!",
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
