"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Loader2, Save, Trash2 } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Modal } from "@/components/ui/Modal";
import {
  deleteExpo,
  getExpoCategories,
  updateExpo,
} from "@/features/expos/api";
import { ApiError } from "@/lib/api-client";
import { toDateTimeLocalValue } from "@/lib/format";
import type { Expo, ExpoCategory, ExpoStatus } from "@/types/expo";

const settingsSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Expo name must be at least 3 characters")
      .max(100, "Expo name cannot exceed 100 characters"),
    slug: z
      .string()
      .trim()
      .min(3, "Slug must be at least 3 characters")
      .max(100, "Slug cannot exceed 100 characters")
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug must be lowercase alphanumeric with optional single hyphens",
      ),
    description: z
      .string()
      .trim()
      .max(1000, "Description cannot exceed 1000 characters"),
    coverImageUrl: z
      .string()
      .trim()
      .refine(
        (val) => val === "" || /^https?:\/\/.+/.test(val),
        "Cover image must be a valid http:// or https:// URL",
      ),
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
    status: z.enum(["Draft", "Published", "Ongoing", "Completed", "Cancelled"]),
    registrationEnabled: z.boolean(),
    registrationDeadline: z.string(),
    categoryIds: z.array(z.string()),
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
  )
  .refine(
    (values) => {
      if (!values.registrationDeadline) return true;
      const deadline = new Date(values.registrationDeadline);
      const end = new Date(values.endAt);
      if (Number.isNaN(deadline.getTime()) || Number.isNaN(end.getTime())) {
        return true;
      }
      return deadline <= end;
    },
    {
      path: ["registrationDeadline"],
      message: "Registration deadline cannot be after the expo ends",
    },
  );

type SettingsFormValues = z.infer<typeof settingsSchema>;

interface ExpoSettingsFormProps {
  expo: Expo;
  onUpdated: (updated: Expo) => void;
  onDeleted?: () => void;
  onCancel?: () => void;
}

export function ExpoSettingsForm({
  expo,
  onUpdated,
  onDeleted,
  onCancel,
}: ExpoSettingsFormProps) {
  const isAdmin = expo.myRole === "Admin";

  const [categories, setCategories] = useState<ExpoCategory[]>([]);
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      name: expo.name,
      slug: expo.slug,
      description: expo.description ?? "",
      coverImageUrl: expo.coverImageUrl ?? "",
      startAt: toDateTimeLocalValue(expo.startAt),
      endAt: toDateTimeLocalValue(expo.endAt),
      venueName: expo.venueName,
      venueAddress: expo.venueAddress,
      capacity: expo.capacity !== null ? String(expo.capacity) : "",
      status: expo.status,
      registrationEnabled: expo.registrationEnabled,
      registrationDeadline: toDateTimeLocalValue(expo.registrationDeadline),
      categoryIds: expo.categories.map((cat) => cat.id),
    },
  });

  const selectedCategoryIds = useWatch({
    control,
    name: "categoryIds",
    defaultValue: expo.categories.map((cat) => cat.id),
  });

  useEffect(() => {
    reset({
      name: expo.name,
      slug: expo.slug,
      description: expo.description ?? "",
      coverImageUrl: expo.coverImageUrl ?? "",
      startAt: toDateTimeLocalValue(expo.startAt),
      endAt: toDateTimeLocalValue(expo.endAt),
      venueName: expo.venueName,
      venueAddress: expo.venueAddress,
      capacity: expo.capacity !== null ? String(expo.capacity) : "",
      status: expo.status,
      registrationEnabled: expo.registrationEnabled,
      registrationDeadline: toDateTimeLocalValue(expo.registrationDeadline),
      categoryIds: expo.categories.map((cat) => cat.id),
    });
  }, [expo, reset]);

  useEffect(() => {
    let isMounted = true;

    async function loadCategories() {
      try {
        const data = await getExpoCategories();
        if (isMounted) {
          setCategories(data);
        }
      } catch {
        // Optional metadata
      }
    }

    void loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  function toggleCategory(categoryId: string) {
    if (!isAdmin) return;
    const nextIds = selectedCategoryIds.includes(categoryId)
      ? selectedCategoryIds.filter((id) => id !== categoryId)
      : [...selectedCategoryIds, categoryId];
    setValue("categoryIds", nextIds, { shouldDirty: true });
  }

  async function onSubmit(values: SettingsFormValues) {
    if (!isAdmin) return;
    setServerErrors([]);

    try {
      const updated = await updateExpo(expo.id, {
        name: values.name,
        slug: values.slug.toLowerCase(),
        description: values.description || undefined,
        coverImageUrl: values.coverImageUrl || undefined,
        startAt: new Date(values.startAt).toISOString(),
        endAt: new Date(values.endAt).toISOString(),
        venueName: values.venueName,
        venueAddress: values.venueAddress,
        capacity: values.capacity
          ? Number.parseInt(values.capacity, 10)
          : undefined,
        status: values.status as ExpoStatus,
        registrationEnabled: values.registrationEnabled,
        registrationDeadline: values.registrationDeadline
          ? new Date(values.registrationDeadline).toISOString()
          : undefined,
        categoryIds: values.categoryIds,
      });

      window.dispatchEvent(new CustomEvent("expo-updated", { detail: updated }));
      toast.success("Expo details updated");
      onUpdated(updated);
    } catch (error) {
      if (error instanceof ApiError) {
        setServerErrors(error.messages);
        toast.error(error.messages[0] ?? "Failed to update expo");
      } else {
        const message = "Unexpected error while saving expo details.";
        setServerErrors([message]);
        toast.error(message);
      }
    }
  }

  async function handleConfirmDelete() {
    setIsDeleting(true);
    try {
      await deleteExpo(expo.id);
      toast.success(`Deleted "${expo.name}"`);
      setConfirmDeleteOpen(false);
      onDeleted?.();
    } catch (error) {
      const message =
        error instanceof ApiError
          ? (error.messages[0] ?? "Failed to delete expo.")
          : "Unexpected error while deleting expo.";
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="flex flex-col gap-gutter-lg">
      {!isAdmin && (
        <div className="p-gutter-md rounded-md bg-ivory-surface border border-ivory-border flex items-start gap-3">
          <AlertTriangle
            className="w-5 h-5 text-dusty-teal-deep mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <div>
            <p className="font-title text-title-md text-ink-black">
              Read-only access ({expo.myRole ?? "Member"})
            </p>
            <p className="font-body text-body-sm text-ivory-muted">
              Only the workspace Admin can modify expo settings, publish status,
              or delete draft workspaces.
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="bg-ivory-elevated border border-ivory-border rounded-md p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-md"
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

        {/* Name + Slug */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="settings-name"
              className="font-label text-label-md uppercase text-ink-black"
            >
              Expo Name <span className="text-dusty-teal-deep">*</span>
            </label>
            <input
              id="settings-name"
              type="text"
              disabled={!isAdmin}
              className="w-full rounded border border-ivory-border bg-warm-ivory/40 px-3.5 py-2.5 font-body text-body-md text-ink-black focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40 disabled:opacity-70"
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
              htmlFor="settings-slug"
              className="font-label text-label-md uppercase text-ink-black"
            >
              Public Slug <span className="text-dusty-teal-deep">*</span>
            </label>
            <input
              id="settings-slug"
              type="text"
              disabled={!isAdmin}
              className="w-full rounded border border-ivory-border bg-warm-ivory/40 px-3.5 py-2.5 font-mono text-body-sm text-ink-black focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40 disabled:opacity-70"
              {...register("slug")}
            />
            {errors.slug && (
              <p className="font-body text-body-sm text-red-700">
                {errors.slug.message}
              </p>
            )}
          </div>
        </div>

        {/* Status + Capacity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="settings-status"
              className="font-label text-label-md uppercase text-ink-black"
            >
              Expo Status
            </label>
            <select
              id="settings-status"
              disabled={!isAdmin}
              className="w-full rounded border border-ivory-border bg-warm-ivory/40 px-3.5 py-2.5 font-body text-body-md text-ink-black focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40 disabled:opacity-70"
              {...register("status")}
            >
              <option value="Draft">Draft (Team only)</option>
              <option value="Published">Published (Public discovery)</option>
              <option value="Ongoing">Ongoing (Live event)</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="settings-capacity"
              className="font-label text-label-md uppercase text-ink-black"
            >
              Visitor Capacity
            </label>
            <input
              id="settings-capacity"
              type="number"
              min={1}
              placeholder="Unlimited"
              disabled={!isAdmin}
              className="w-full rounded border border-ivory-border bg-warm-ivory/40 px-3.5 py-2.5 font-body text-body-md text-ink-black focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40 disabled:opacity-70"
              {...register("capacity")}
            />
            {errors.capacity && (
              <p className="font-body text-body-sm text-red-700">
                {errors.capacity.message}
              </p>
            )}
          </div>
        </div>

        {/* Start & End Dates */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="settings-startAt"
              className="font-label text-label-md uppercase text-ink-black"
            >
              Start Date &amp; Time <span className="text-dusty-teal-deep">*</span>
            </label>
            <input
              id="settings-startAt"
              type="datetime-local"
              disabled={!isAdmin}
              className="w-full rounded border border-ivory-border bg-warm-ivory/40 px-3.5 py-2.5 font-body text-body-md text-ink-black focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40 disabled:opacity-70"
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
              htmlFor="settings-endAt"
              className="font-label text-label-md uppercase text-ink-black"
            >
              End Date &amp; Time <span className="text-dusty-teal-deep">*</span>
            </label>
            <input
              id="settings-endAt"
              type="datetime-local"
              disabled={!isAdmin}
              className="w-full rounded border border-ivory-border bg-warm-ivory/40 px-3.5 py-2.5 font-body text-body-md text-ink-black focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40 disabled:opacity-70"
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="settings-venueName"
              className="font-label text-label-md uppercase text-ink-black"
            >
              Venue Name <span className="text-dusty-teal-deep">*</span>
            </label>
            <input
              id="settings-venueName"
              type="text"
              disabled={!isAdmin}
              className="w-full rounded border border-ivory-border bg-warm-ivory/40 px-3.5 py-2.5 font-body text-body-md text-ink-black focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40 disabled:opacity-70"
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
              htmlFor="settings-venueAddress"
              className="font-label text-label-md uppercase text-ink-black"
            >
              Venue Address <span className="text-dusty-teal-deep">*</span>
            </label>
            <input
              id="settings-venueAddress"
              type="text"
              disabled={!isAdmin}
              className="w-full rounded border border-ivory-border bg-warm-ivory/40 px-3.5 py-2.5 font-body text-body-md text-ink-black focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40 disabled:opacity-70"
              {...register("venueAddress")}
            />
            {errors.venueAddress && (
              <p className="font-body text-body-sm text-red-700">
                {errors.venueAddress.message}
              </p>
            )}
          </div>
        </div>

        {/* Cover Image URL + Registration Deadline */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="settings-coverUrl"
              className="font-label text-label-md uppercase text-ink-black"
            >
              Cover Image URL{" "}
              <span className="font-body text-body-sm normal-case text-ivory-muted">
                (optional)
              </span>
            </label>
            <input
              id="settings-coverUrl"
              type="url"
              placeholder="https://example.com/banner.jpg"
              disabled={!isAdmin}
              className="w-full rounded border border-ivory-border bg-warm-ivory/40 px-3.5 py-2.5 font-body text-body-md text-ink-black focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40 disabled:opacity-70"
              {...register("coverImageUrl")}
            />
            {errors.coverImageUrl && (
              <p className="font-body text-body-sm text-red-700">
                {errors.coverImageUrl.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="settings-regDeadline"
              className="font-label text-label-md uppercase text-ink-black"
            >
              Registration Deadline{" "}
              <span className="font-body text-body-sm normal-case text-ivory-muted">
                (optional)
              </span>
            </label>
            <input
              id="settings-regDeadline"
              type="datetime-local"
              disabled={!isAdmin}
              className="w-full rounded border border-ivory-border bg-warm-ivory/40 px-3.5 py-2.5 font-body text-body-md text-ink-black focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40 disabled:opacity-70"
              {...register("registrationDeadline")}
            />
            {errors.registrationDeadline && (
              <p className="font-body text-body-sm text-red-700">
                {errors.registrationDeadline.message}
              </p>
            )}
          </div>
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="settings-description"
            className="font-label text-label-md uppercase text-ink-black"
          >
            Description
          </label>
          <textarea
            id="settings-description"
            rows={3}
            disabled={!isAdmin}
            className="w-full rounded border border-ivory-border bg-warm-ivory/40 px-3.5 py-2.5 font-body text-body-md text-ink-black focus:outline-none focus:border-ink-black focus:ring-2 focus:ring-dusty-teal/40 resize-none disabled:opacity-70"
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
              Categories
            </span>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const selected = selectedCategoryIds.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    disabled={!isAdmin}
                    onClick={() => toggleCategory(cat.id)}
                    className={`px-3 py-1 rounded border font-label text-label-md transition-colors duration-150 disabled:cursor-not-allowed ${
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
            disabled={!isAdmin}
            className="w-4 h-4 accent-dusty-teal-deep rounded"
            {...register("registrationEnabled")}
          />
          <span className="font-body text-body-sm text-ink-black">
            Enable public visitor registration link
          </span>
        </label>

        {isAdmin && (
          <div className="pt-gutter-md border-t border-ivory-border flex flex-wrap items-center justify-end gap-3">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="px-gutter-md py-2.5 rounded border border-ink-black text-ink-black font-label text-label-lg hover:bg-ivory-surface transition-colors duration-150"
              >
                Cancel
              </button>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 px-gutter-lg py-2.5 rounded bg-dusty-teal text-on-dusty-teal font-label text-label-lg hover:bg-dusty-teal-deep hover:text-on-ink-black transition-colors duration-150 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{isSubmitting ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        )}
      </form>

      {/* Danger Zone (Admin Only) */}
      {isAdmin && onDeleted && (
        <div className="bg-ivory-surface border border-red-700/30 rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm uppercase text-red-700">
              DANGER ZONE
            </span>
            <h3 className="font-title text-title-md text-ink-black">
              Delete this expo workspace
            </h3>
            <p className="font-body text-body-sm text-ivory-muted">
              {expo.status === "Draft"
                ? "This expo is still in Draft status and can be permanently deleted."
                : "Only Draft expos can be deleted. Switch status to Cancelled above if this event will not take place."}
            </p>
          </div>

          {expo.status === "Draft" && (
            <button
              type="button"
              onClick={() => setConfirmDeleteOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-gutter-md py-2.5 rounded bg-red-700 text-white font-label text-label-lg hover:bg-red-800 transition-colors duration-150 shrink-0"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Delete Draft</span>
            </button>
          )}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={confirmDeleteOpen}
        onClose={() => {
          if (!isDeleting) setConfirmDeleteOpen(false);
        }}
        eyebrow="PERMANENT ACTION"
        title="Delete draft expo?"
        maxWidthClass="max-w-md"
      >
        <div className="flex flex-col gap-gutter-md">
          <p className="font-body text-body-md text-ivory-muted">
            Permanently delete{" "}
            <span className="font-semibold text-ink-black">{expo.name}</span>?
            All workspace settings, drafts, and categories linked to this expo
            will be removed.
          </p>

          <div className="pt-gutter-md border-t border-ivory-border flex items-center justify-end gap-3">
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => setConfirmDeleteOpen(false)}
              className="px-gutter-md py-2 rounded border border-ink-black text-ink-black font-label text-label-lg hover:bg-ivory-surface transition-colors duration-150 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => void handleConfirmDelete()}
              className="inline-flex items-center gap-2 px-gutter-lg py-2 rounded bg-red-700 text-white font-label text-label-lg hover:bg-red-800 transition-colors duration-150 disabled:opacity-60"
            >
              {isDeleting ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{isDeleting ? "Deleting..." : "Delete Draft"}</span>
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
