"use client";

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "@/context/auth-context";
import { ApiError } from "@/lib/api-client";

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .pipe(z.email("Please provide a valid email address")),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [serverErrors, setServerErrors] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginFormValues) {
    setServerErrors([]);

    try {
      const loggedInUser = await login({
        email: values.email.toLowerCase(),
        password: values.password,
      });
      toast.success(
        `Welcome back, ${loggedInUser.displayName || loggedInUser.username}!`,
      );
    } catch (error) {
      if (error instanceof ApiError) {
        setServerErrors(error.messages);
        toast.error(error.messages[0] ?? "Sign in failed");
      } else {
        const message = "An unexpected error occurred. Please try again.";
        setServerErrors([message]);
        toast.error(message);
      }
    }
  }

  return (
    <div className="w-full max-w-lg bg-ivory-surface border border-ivory-border rounded-md p-gutter-lg sm:p-gutter-xl">
      <div className="flex flex-col gap-gutter-xs mb-gutter-lg">
        <span className="font-label text-label-sm uppercase text-dusty-teal-deep">
          SIGN IN
        </span>
        <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-ink-black">
          Welcome back to your workspace
        </h1>
        <p className="font-body text-body-md text-ivory-muted">
          Sign in with your email and password to manage your expos, teams, and
          event operations.
        </p>
      </div>

      {serverErrors.length > 0 && (
        <div
          role="alert"
          className="mb-gutter-lg p-3.5 rounded border border-red-700/40 bg-red-50 text-red-900 font-body text-body-sm"
        >
          <ul className="list-disc pl-4 space-y-1">
            {serverErrors.map((msg) => (
              <li key={msg}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-gutter-md"
      >
        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="login-email"
            className="font-label text-label-md uppercase text-ink-black"
          >
            Email <span className="text-dusty-teal-deep">*</span>
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="maren@expoworkspace.app"
            aria-invalid={Boolean(errors.email)}
            className="w-full rounded border border-ivory-border bg-ivory-elevated px-3.5 py-2.5 font-body text-body-md text-ink-black placeholder:text-ivory-muted/60 focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40"
            {...register("email")}
          />
          {errors.email && (
            <p className="font-body text-body-sm text-red-700">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="login-password"
            className="font-label text-label-md uppercase text-ink-black"
          >
            Password <span className="text-dusty-teal-deep">*</span>
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              aria-invalid={Boolean(errors.password)}
              className="w-full rounded border border-ivory-border bg-ivory-elevated pl-3.5 pr-11 py-2.5 font-body text-body-md text-ink-black placeholder:text-ivory-muted/60 focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 px-3 flex items-center text-ivory-muted hover:text-ink-black transition-colors duration-150"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Eye className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="font-body text-body-sm text-red-700">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full inline-flex items-center justify-center gap-2 px-gutter-lg py-3 rounded bg-dusty-teal text-on-dusty-teal font-label text-label-lg transition-colors duration-150 ease-out hover:bg-dusty-teal-deep hover:text-on-ink-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-black disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isSubmitting && (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          )}
          <span>{isSubmitting ? "Signing in..." : "Sign In"}</span>
        </button>
      </form>

      <p className="mt-gutter-lg pt-gutter-md border-t border-ivory-border text-center font-body text-body-sm text-ivory-muted">
        New to Expo Workspace?{" "}
        <Link
          href="/signup"
          className="font-label text-label-lg text-dusty-teal-deep hover:text-ink-black underline underline-offset-4 transition-colors duration-150"
        >
          Get Started
        </Link>
      </p>
    </div>
  );
}
