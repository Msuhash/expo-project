"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Modal } from "@/components/ui/Modal";
import { createExpo, getExpoCategories } from "@/features/expos/api";
import { ApiError } from "@/lib/api-client";
import type { Expo, ExpoCategory, ExpoStatus } from "@/types/expo";

const createExpoSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Expo name must be at least 3 characters")
      .max(100, "Expo name cannot exceed 100 characters"),
    slug: z
      .string()
      .trim()
      .max(100, "Slug cannot exceed 100 characters")
      .refine(
        (val) =>
          val === "" ||
          (val.length >= 3 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val)),
        "Slug must be 3+ lowercase alphanumeric characters with optional single hyphens",
      ),
    description: z
      .string()
      .trim()
      .max(1000, "Description cannot exceed 1000 characters"),
    startAt: z.string().min(1, "Start date & time is required"),
    endAt: z.string().min(1, "End date & time is required"),
    venueName: z
      .string()
      .trim()
      .min(1, "Venue name is required")
      .max(150, "Venue name cannot exceed 150 characters"),
    venueAddress: z
      .string()
      .trim()
      .min(1, "Venue address is required")
      .max(255, "Venue address cannot exceed 255 characters"),
    capacity: z
      .string()
      .trim()
      .refine(
        (val) =>
          val === "" ||
          (/^\d+$/.test(val) && Number.parseInt(val, 10) >= 1),
        "Capacity must be a positive whole number",
      ),
    status: z.enum(["Draft", "Published", "Ongoing"]),
    registrationEnabled: z.boolean(),
  })
  .refine(
    (values) => {
      const start = new Date(values.startAt);
      const end = new Date(values.endAt);
      if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
        return true;
      }
      return end > start;
    },
    {
      path: ["endAt"],
      message: "End date & time must be after start date & time",
    },
  );

type CreateExpoFormValues = z.infer<typeof createExpoSchema>;

interface CreateExpoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (expo: Expo) => void;
}

export function CreateExpoModal({
  isOpen,
  onClose,
  onCreated,
}: CreateExpoModalProps) {
  const [categories, setCategories] = useState<ExpoCategory[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [serverErrors, setServerErrors] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateExpoFormValues>({
    resolver: zodResolver(createExpoSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      startAt: "",
      endAt: "",
      venueName: "",
      venueAddress: "",
      capacity: "",
      status: "Draft",
      registrationEnabled: false,
    },
  });

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;

    async function loadCategories() {
      try {
        const data = await getExpoCategories();
        if (isMounted) {
          setCategories(data);
        }
      } catch {
        // Categories are optional during creation
      }
    }

    void loadCategories();

    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  function toggleCategory(categoryId: string) {
    setSelectedCategoryIds((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId],
    );
  }

  function handleClose() {
    setServerErrors([]);
    reset();
    setSelectedCategoryIds([]);
    onClose();
  }

  async function onSubmit(values: CreateExpoFormValues) {
    setServerErrors([]);

    try {
      const created = await createExpo({
        name: values.name,
        slug: values.slug ? values.slug.toLowerCase() : undefined,
        description: values.description || undefined,
        startAt: new Date(values.startAt).toISOString(),
        endAt: new Date(values.endAt).toISOString(),
        venueName: values.venueName,
        venueAddress: values.venueAddress,
        capacity: values.capacity
          ? Number.parseInt(values.capacity, 10)
          : undefined,
        status: values.status as ExpoStatus,
        registrationEnabled: values.registrationEnabled,
        categoryIds:
          selectedCategoryIds.length > 0 ? selectedCategoryIds : undefined,
      });

      toast.success(`Created "${created.name}"`);
      reset();
      setSelectedCategoryIds([]);
      onCreated(created);
      onClose();
    } catch (error) {
      if (error instanceof ApiError) {
        setServerErrors(error.messages);
        toast.error(error.messages[0] ?? "Could not create expo");
      } else {
        const message = "Unexpected error while creating expo.";
        setServerErrors([message]);
        toast.error(message);
      }
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      eyebrow="NEW EXHIBITION"
      title="Create Expo Workspace"
      maxWidthClass="max-w-2xl"
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex flex-col gap-gutter-md"
      >
          {serverErrors.length > 0 && (
            <div
              role="alert"
              className="p-3.5 rounded border border-red-700/40 bg-red-50 text-red-900 font-body text-body-sm"
            >
              <ul className="list-disc pl-4 space-y-1">
                {serverErrors.map((msg) => (
                  <li key={msg}>{msg}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Expo Name + Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="expo-name"
                className="font-label text-label-md uppercase text-ink-black"
              >
                Expo Name <span className="text-dusty-teal-deep">*</span>
              </label>
              <input
                id="expo-name"
                type="text"
                placeholder="Autumn Design & Architecture Expo"
                className="w-full rounded border border-ivory-border bg-ivory-elevated px-3.5 py-2.5 font-body text-body-md text-ink-black placeholder:text-ivory-muted/60 focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40"
                {...register("name")}
              />
              {errors.name && (
                <p className="font-body text-body-sm text-red-700">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="expo-slug"
                className="font-label text-label-md uppercase text-ink-black"
              >
                Slug{" "}
                <span className="font-body text-body-sm normal-case text-ivory-muted">
                  (optional)
                </span>
              </label>
              <input
                id="expo-slug"
                type="text"
                placeholder="autumn-design-expo-2026"
                className="w-full rounded border border-ivory-border bg-ivory-elevated px-3.5 py-2.5 font-mono text-body-sm text-ink-black placeholder:text-ivory-muted/60 focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40"
                {...register("slug")}
              />
              {errors.slug && (
                <p className="font-body text-body-sm text-red-700">
                  {errors.slug.message}
                </p>
              )}
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="expo-start"
                className="font-label text-label-md uppercase text-ink-black"
              >
                Start Date &amp; Time{" "}
                <span className="text-dusty-teal-deep">*</span>
              </label>
              <input
                id="expo-start"
                type="datetime-local"
                className="w-full rounded border border-ivory-border bg-ivory-elevated px-3.5 py-2.5 font-body text-body-md text-ink-black focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40"
                {...register("startAt")}
              />
              {errors.startAt && (
                <p className="font-body text-body-sm text-red-700">
                  {errors.startAt.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="expo-end"
                className="font-label text-label-md uppercase text-ink-black"
              >
                End Date &amp; Time{" "}
                <span className="text-dusty-teal-deep">*</span>
              </label>
              <input
                id="expo-end"
                type="datetime-local"
                className="w-full rounded border border-ivory-border bg-ivory-elevated px-3.5 py-2.5 font-body text-body-md text-ink-black focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40"
                {...register("endAt")}
              />
              {errors.endAt && (
                <p className="font-body text-body-sm text-red-700">
                  {errors.endAt.message}
                </p>
              )}
            </div>
          </div>

          {/* Venue */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="expo-venue"
                className="font-label text-label-md uppercase text-ink-black"
              >
                Venue Name <span className="text-dusty-teal-deep">*</span>
              </label>
              <input
                id="expo-venue"
                type="text"
                placeholder="North Pavilion, Hall A & B"
                className="w-full rounded border border-ivory-border bg-ivory-elevated px-3.5 py-2.5 font-body text-body-md text-ink-black placeholder:text-ivory-muted/60 focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40"
                {...register("venueName")}
              />
              {errors.venueName && (
                <p className="font-body text-body-sm text-red-700">
                  {errors.venueName.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="expo-address"
                className="font-label text-label-md uppercase text-ink-black"
              >
                Venue Address <span className="text-dusty-teal-deep">*</span>
              </label>
              <input
                id="expo-address"
                type="text"
                placeholder="420 Exhibition Way, Hall District"
                className="w-full rounded border border-ivory-border bg-ivory-elevated px-3.5 py-2.5 font-body text-body-md text-ink-black placeholder:text-ivory-muted/60 focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40"
                {...register("venueAddress")}
              />
              {errors.venueAddress && (
                <p className="font-body text-body-sm text-red-700">
                  {errors.venueAddress.message}
                </p>
              )}
            </div>
          </div>

          {/* Status + Capacity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="expo-status"
                className="font-label text-label-md uppercase text-ink-black"
              >
                Initial Status
              </label>
              <select
                id="expo-status"
                className="w-full rounded border border-ivory-border bg-ivory-elevated px-3.5 py-2.5 font-body text-body-md text-ink-black focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40"
                {...register("status")}
              >
                <option value="Draft">Draft (Private)</option>
                <option value="Published">Published (Public)</option>
                <option value="Ongoing">Ongoing (Live)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="expo-capacity"
                className="font-label text-label-md uppercase text-ink-black"
              >
                Visitor Capacity{" "}
                <span className="font-body text-body-sm normal-case text-ivory-muted">
                  (optional)
                </span>
              </label>
              <input
                id="expo-capacity"
                type="number"
                min={1}
                placeholder="500"
                className="w-full rounded border border-ivory-border bg-ivory-elevated px-3.5 py-2.5 font-body text-body-md text-ink-black placeholder:text-ivory-muted/60 focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40"
                {...register("capacity")}
              />
              {errors.capacity && (
                <p className="font-body text-body-sm text-red-700">
                  {errors.capacity.message}
                </p>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="expo-description"
              className="font-label text-label-md uppercase text-ink-black"
            >
              Description{" "}
              <span className="font-body text-body-sm normal-case text-ivory-muted">
                (optional)
              </span>
            </label>
            <textarea
              id="expo-description"
              rows={3}
              placeholder="Overview of your exhibition, halls, and visitor experience..."
              className="w-full rounded border border-ivory-border bg-ivory-elevated px-3.5 py-2.5 font-body text-body-md text-ink-black placeholder:text-ivory-muted/60 focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40 resize-none"
              {...register("description")}
            />
            {errors.description && (
              <p className="font-body text-body-sm text-red-700">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Categories */}
          {categories.length > 0 && (
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md uppercase text-ink-black">
                Categories{" "}
                <span className="font-body text-body-sm normal-case text-ivory-muted">
                  (optional)
                </span>
              </span>
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => {
                  const selected = selectedCategoryIds.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      className={`px-3 py-1 rounded border font-label text-label-md transition-colors duration-150 ${
                        selected
                          ? "bg-ink-black text-on-ink-black border-ink-black"
                          : "bg-ivory-surface text-ivory-muted border-ivory-border hover:border-ink-black hover:text-ink-black"
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Visitor Registration Toggle */}
          <label className="flex items-center gap-2.5 p-3 rounded bg-ivory-surface border border-ivory-border cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 accent-dusty-teal-deep rounded"
              {...register("registrationEnabled")}
            />
            <span className="font-body text-body-sm text-ink-black">
              Enable public visitor registration for this expo
            </span>
          </label>

          {/* Footer Buttons */}
          <div className="pt-gutter-md border-t border-ivory-border flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-gutter-md py-2.5 rounded border border-ink-black text-ink-black font-label text-label-lg hover:bg-ivory-surface transition-colors duration-150"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 px-gutter-lg py-2.5 rounded bg-dusty-teal text-on-dusty-teal font-label text-label-lg hover:bg-dusty-teal-deep hover:text-on-ink-black transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting && (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              )}
              <span>{isSubmitting ? "Creating..." : "Create Expo"}</span>
            </button>
          </div>
        </form>
    </Modal>
  );
}
