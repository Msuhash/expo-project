'use client';

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { useAuth } from "@/context/auth-context";
import { ApiError } from "@/lib/api-client";

const signupSchema = z.object({
  username: z
  .string()
  .trim()
  .min(3,"username must be atleast 3 characters")
  .max(30, "username cannot exceeds 30 characters")
  .regex(/^[a-zA-Z0-9_-]+$/,
    "Username can only contain letters, numbers, underscores, and hyphens"
  ),

  email: z
  .string()
  .trim()
  .min(1, "email is required")
  .pipe(z.email("Provide valid email address")),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .max(72, "Password cannot exceed 72 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]).+$/,
      "Password must include uppercase, lowercase, number, and special character",
    ),
  displayName: z
    .string()
    .trim()
    .max(50, "Display name cannot exceed 50 characters"),
  bio: z
    .string()
    .trim()
    .max(250, "Bio cannot exceed 250 characters"),

})


type signupFormValues = z.infer<typeof signupSchema>;


export function SignupForm() {
  const { signup} = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [serverErrors, setServerErrors] = useState<string[]>([]);

  const {register, handleSubmit, formState: { errors, isSubmitting}} = useForm<signupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues:{
      username:"",
      email:"",
      password:"",
      displayName:"",
      bio:""
    },
  });

  async function onSubmit(value: signupFormValues) {
    setServerErrors([]);

    const payload = {
      username: value.username.toLowerCase(),
      email: value.email.toLowerCase(),
      password: value.password,
      displayName: value.displayName,
      bio:value.bio,
    }
    try {
      const createdUser = await signup(payload);
      toast.success(
        `Welcome to Expo Workspace, ${createdUser.displayName || createdUser.username}!`,
      );
    } catch (error) {
      if(error instanceof ApiError) {
        setServerErrors(error.messages);
        toast.error(error.messages[0] ?? "Could not create account");
      }
      else {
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
          CREATE ACCOUNT
        </span>
        <h1 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-ink-black">
          Create your Expo Workspace
        </h1>
        <p className="font-body text-body-md text-ivory-muted">
          Set up your organizer account to coordinate teams, booths, and
          registrations.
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
        {/* Username */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="username"
            className="font-label text-label-md uppercase text-ink-black"
          >
            Username <span className="text-dusty-teal-deep">*</span>
          </label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            placeholder="maren_lindqvist"
            aria-invalid={Boolean(errors.username)}
            className="w-full rounded border border-ivory-border bg-ivory-elevated px-3.5 py-2.5 font-body text-body-md text-ink-black placeholder:text-ivory-muted/60 focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40"
            {...register("username")}
          />
          {errors.username && (
            <p className="font-body text-body-sm text-red-700">
              {errors.username.message}
            </p>
          )}
        </div>

        {/* Email */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="email"
            className="font-label text-label-md uppercase text-ink-black"
          >
            Email <span className="text-dusty-teal-deep">*</span>
          </label>
          <input
            id="email"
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

        {/* Display Name (Optional) */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="displayName"
            className="font-label text-label-md uppercase text-ink-black"
          >
            Display Name{" "}
            <span className="font-body text-body-sm normal-case text-ivory-muted">
              (optional)
            </span>
          </label>
          <input
            id="displayName"
            type="text"
            autoComplete="name"
            placeholder="Maren Lindqvist"
            aria-invalid={Boolean(errors.displayName)}
            className="w-full rounded border border-ivory-border bg-ivory-elevated px-3.5 py-2.5 font-body text-body-md text-ink-black placeholder:text-ivory-muted/60 focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40"
            {...register("displayName")}
          />
          {errors.displayName && (
            <p className="font-body text-body-sm text-red-700">
              {errors.displayName.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="password"
            className="font-label text-label-md uppercase text-ink-black"
          >
            Password <span className="text-dusty-teal-deep">*</span>
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 8 characters"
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
          <p className="font-body text-body-sm text-ivory-muted">
            Use 8+ chars with uppercase, lowercase, number, and special
            character.
          </p>
          {errors.password && (
            <p className="font-body text-body-sm text-red-700">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Bio (Optional) */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="bio"
            className="font-label text-label-md uppercase text-ink-black"
          >
            Bio{" "}
            <span className="font-body text-body-sm normal-case text-ivory-muted">
              (optional)
            </span>
          </label>
          <textarea
            id="bio"
            rows={3}
            placeholder="Exhibition organizer or operations lead..."
            aria-invalid={Boolean(errors.bio)}
            className="w-full rounded border border-ivory-border bg-ivory-elevated px-3.5 py-2.5 font-body text-body-md text-ink-black placeholder:text-ivory-muted/60 focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40 resize-none"
            {...register("bio")}
          />
          {errors.bio && (
            <p className="font-body text-body-sm text-red-700">
              {errors.bio.message}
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
          <span>{isSubmitting ? "Creating account..." : "Get Started"}</span>
        </button>
      </form>

      <p className="mt-gutter-lg pt-gutter-md border-t border-ivory-border text-center font-body text-body-sm text-ivory-muted">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-label text-label-lg text-dusty-teal-deep hover:text-ink-black underline underline-offset-4 transition-colors duration-150"
        >
          Sign In
        </Link>
      </p>
    </div>
  );
 
}
