
"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useToast } from "../../components/toast-provider";
import {
  useCreateAdminColorMutation,
  useGetAdminColorsQuery,
  useUpdateAdminColorMutation,
} from "@/shared/service/color.services";
import { useAppDispatch, useAppSelector } from "@/shared/store/hooks";
import {
  setColorSearchQuery,
  setSelectedColor,
} from "@/shared/store/colorsSlice";
import type { AdminColor } from "@/types/color.types";

const HEX_REGEX = /^#[0-9A-Fa-f]{6}$/;

const PRESET_HEXES = [
  "#272723",
  "#333673",
  "#C2A78B",
  "#E6DDD1",
  "#879184",
  "#B37669",
  "#D4AF37",
];

function isLightHex(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;

  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);

  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.64;
}

type ColorEditorProps = {
  mode: "create" | "edit";
  name: string;
  hex: string;
  fallbackHex?: string;
  isSaving: boolean;
  onNameChange: (value: string) => void;
  onHexChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
};

function ColorEditor({
  mode,
  name,
  hex,
  fallbackHex = "#333673",
  isSaving,
  onNameChange,
  onHexChange,
  onSubmit,
  onCancel,
}: ColorEditorProps) {
  const isEditing = mode === "edit";

  const previewHex = HEX_REGEX.test(hex.trim())
    ? hex.trim().toUpperCase()
    : fallbackHex;

  const light = isLightHex(previewHex);

  return (
    <form
      onSubmit={onSubmit}
      className="overflow-hidden rounded-xl border border-accent/40 bg-white shadow-sm mb-10"
    >
      <div className="flex flex-col lg:flex-row">
        {/* Live Preview */}
        <div
          className="relative flex min-h-[230px] w-full flex-col justify-between p-6 lg:w-[35%]"
          style={{
            backgroundColor: previewHex,
            color: light ? "#171717" : "#ffffff",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-80">
              FASCO / COLOR STUDIO
            </span>

            <span className="rounded-full border border-current/30 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest">
              {isEditing ? "Editing" : "New color"}
            </span>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] opacity-70">
              Color preview
            </p>

            <h3 className="font-serif text-3xl font-semibold">
              {name.trim() || "Untitled color"}
            </h3>

            <p className="mt-2 font-mono text-sm tracking-wider opacity-80">
              {previewHex}
            </p>
          </div>
        </div>

        {/* Form Fields */}
        <div className="flex-1 p-5 sm:p-7">
          <div className="mb-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-accent">
              {isEditing ? "Modify swatch" : "Palette management"}
            </p>

            <h3 className="mt-1 font-serif text-xl font-semibold text-[#171717]">
              {isEditing ? "Edit color details" : "Create a new color"}
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Define the color name and its corresponding HEX value.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-600">
                Color name
              </span>

              <input
                type="text"
                value={name}
                onChange={(e) => onNameChange(e.target.value)}
                placeholder="e.g. Midnight Black"
                disabled={isSaving}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm text-[#171717] outline-none transition placeholder:text-gray-400 focus:border-accent focus:ring-2 focus:ring-accent/10 disabled:opacity-50"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-600">
                HEX value
              </span>

              <div className="flex h-11 items-center gap-2 rounded-lg border border-gray-200 px-3 transition focus-within:border-accent">
                <label className="relative inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-neutral-200 shadow-2xs">
                <span
                  aria-hidden="true"
                  className="pointer-events-none h-full w-full rounded-full"
                  style={{ backgroundColor: previewHex }}
                />
                <input
                  type="color"
                  value={previewHex}
                  onChange={(e) => onHexChange(e.target.value.toUpperCase())}
                  disabled={isSaving}
                  aria-label="Choose color"
                  className="color-picker-circle absolute inset-0 h-full w-full cursor-pointer opacity-0"
                />
              </label>

              <input
                type="text"
                maxLength={7}
                value={hex}
                onChange={(e) => onHexChange(e.target.value.toUpperCase())}
                placeholder="#D4AF37"
                disabled={isSaving}
                className="min-w-0 flex-1 bg-transparent font-mono text-sm text-[#171717] outline-none placeholder:text-gray-400"
              />

              </div>
            </label>
          </div>

          {!isEditing && (
            <div className="mt-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-600">
                Suggested shades
              </p>

              <div className="flex flex-wrap gap-3">
                {PRESET_HEXES.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    title={preset}
                    aria-label={`Select ${preset}`}
                    onClick={() => onHexChange(preset)}
                    className={`h-8 w-8 rounded-full border-2 transition hover:scale-110 ${
                      previewHex === preset
                        ? "border-accent ring-2 ring-accent/20 ring-offset-2"
                        : "border-gray-200"
                    }`}
                    style={{ backgroundColor: preset }}
                  />
                ))}
              </div>
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-gray-100 pt-5">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSaving}
              className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 transition hover:border-gray-400 hover:text-black disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-[#171717] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-accent hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving
                ? "Saving..."
                : isEditing
                  ? "Update color"
                  : "Save color"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

export default function ColorsPage() {
  const toast = useToast();
  const dispatch = useAppDispatch();

  const { isFetching } = useGetAdminColorsQuery();

  const { colors, selectedColor, searchQuery, loading } =
    useAppSelector((state) => state.color);

  const [createColor, { isLoading: isCreating }] =
    useCreateAdminColorMutation();

  const [updateColor, { isLoading: isUpdating }] =
    useUpdateAdminColorMutation();

  const [composerOpen, setComposerOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newHex, setNewHex] = useState("#D4AF37");

  const [editName, setEditName] = useState("");
  const [editHex, setEditHex] = useState("#333673");

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeColors = useMemo(
    () => colors.filter((color) => !color.deletedAt),
    [colors]
  );

  const filteredColors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return activeColors;

    return activeColors.filter(
      (color) =>
        color.name.toLowerCase().includes(query) ||
        color.hex.toLowerCase().includes(query)
    );
  }, [activeColors, searchQuery]);

  async function handleCreateColor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedName = newName.trim();
    const normalizedHex = newHex.trim().toUpperCase();

    if (!trimmedName) {
      toast({
        status: "warning",
        title: "Color name required",
        description: "Give the swatch a name before saving to FASCO.",
      });
      return;
    }

    if (!HEX_REGEX.test(normalizedHex)) {
      toast({
        status: "warning",
        title: "Invalid HEX code",
        description: "Use a 6-digit HEX value like #D4AF37.",
      });
      return;
    }

    try {
      const created = await createColor({
        name: trimmedName,
        hex: normalizedHex,
      }).unwrap();

      setNewName("");
      setNewHex("#D4AF37");
      setComposerOpen(false);

      toast({
        status: "success",
        title: "Color added",
        description: `${created.name} (${created.hex.toUpperCase()}) is ready for product variants.`,
      });
    } catch {
      toast({
        status: "error",
        title: "Could not add color",
        description: "Check your connection or HEX format and try again.",
      });
    }
  }

  function handleSelectForEdit(color: AdminColor) {
    setComposerOpen(false);
    dispatch(setSelectedColor(color));
    setEditName(color.name);
    setEditHex(color.hex.toUpperCase());
  }

  async function handleUpdateSelected(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedColor) return;

    const trimmedName = editName.trim();
    const normalizedHex = editHex.trim().toUpperCase();

    if (!trimmedName || !HEX_REGEX.test(normalizedHex)) {
      toast({
        status: "warning",
        title: "Check color fields",
        description: "Provide a valid name and 6-digit HEX code.",
      });
      return;
    }

    try {
      const updated = await updateColor({
        id: selectedColor.id,
        body: {
          name: trimmedName,
          hex: normalizedHex,
        },
      }).unwrap();

      dispatch(setSelectedColor(null));

      toast({
        status: "success",
        title: "Color updated",
        description: `${updated.name} (${updated.hex.toUpperCase()}) saved.`,
      });
    } catch {
      toast({
        status: "error",
        title: "Could not save changes",
        description: "We couldn't update that color. Please try again.",
      });
    }
  }

  async function handleCopyHex(color: AdminColor) {
    const hex = color.hex.toUpperCase();

    try {
      await navigator.clipboard.writeText(hex);

      setCopiedId(color.id);

      toast({
        status: "info",
        title: "HEX copied",
        description: `${hex} copied to clipboard.`,
      });

      window.setTimeout(() => {
        setCopiedId((current) => (current === color.id ? null : current));
      }, 1400);
    } catch {
      toast({
        status: "warning",
        title: "Copy unavailable",
        description: `Select ${hex} manually to copy.`,
      });
    }
  }

  function handleOpenComposer() {
    dispatch(setSelectedColor(null));
    setComposerOpen((open) => !open);
  }

  return (
    <main className="min-h-screen space-y-7 bg-[#FAFAF9] px-4 py-6 sm:px-6 lg:px-8">

      {/* PAGE HEADER */}
      <section className="flex flex-col justify-between gap-5 border-b border-gray-200 pb-6 md:flex-row md:items-end">
        <div>

          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#171717] sm:text-4xl">
            Color Studio<span className="text-accent">.</span>
          </h1>

          <p className="mt-2 max-w-xl text-sm text-gray-500">
            Curate your brand&apos;s color library and manage the shades available
            across your product variations.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenComposer}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#171717] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-accent hover:text-[#171717]"
        >
          <span className="text-lg leading-none">+</span>
          {composerOpen ? "Close editor" : "Create color"}
        </button>
      </section>

      {/* OVERVIEW */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
            Total colors
          </p>
          <div className="mt-2 flex items-end gap-2">
            <span className="font-serif text-3xl font-semibold text-[#171717]">
              {activeColors.length}
            </span>
            <span className="mb-1 text-xs text-gray-400">in palette</span>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
            Displaying
          </p>
          <div className="mt-2 flex items-end gap-2">
            <span className="font-serif text-3xl font-semibold text-[#171717]">
              {filteredColors.length}
            </span>
            <span className="mb-1 text-xs text-gray-400">matching colors</span>
          </div>
        </div>

        <div className="col-span-2 rounded-xl border border-accent/30 bg-white p-4 sm:col-span-1 sm:p-5">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-gray-400">
            Brand accent
          </p>
          <div className="mt-2 flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg border border-black/5 bg-accent shadow-sm" />
            <div>
              <p className="text-sm font-semibold text-[#171717]">Royal Gold</p>
              <p className="font-mono text-xs text-gray-500">#D4AF37</p>
            </div>
          </div>
        </div>
      </section>

      {/* PALETTE OVERVIEW STRIP */}
      {activeColors.length > 0 && (
        <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-600">
              Palette overview
            </h2>
            <span className="text-[10px] text-gray-400">
              {activeColors.length} SWATCHES
            </span>
          </div>

          <div className="flex h-5 w-full overflow-hidden rounded-full bg-gray-100">
            {activeColors.map((color) => (
              <button
                key={color.id}
                type="button"
                title={`${color.name} · ${color.hex}`}
                onClick={() => handleSelectForEdit(color)}
                className="h-full flex-1 transition hover:opacity-70"
                style={{ backgroundColor: color.hex }}
                aria-label={`Edit ${color.name}`}
              />
            ))}
          </div>
        </section>
      )}

      {/* CREATE COLOR FORM */}
      {composerOpen && (
        <ColorEditor
          mode="create"
          name={newName}
          hex={newHex}
          isSaving={isCreating}
          onNameChange={setNewName}
          onHexChange={setNewHex}
          onSubmit={handleCreateColor}
          onCancel={() => setComposerOpen(false)}
        />
      )}

      {/* EDIT COLOR FORM */}
      {selectedColor && (
        <ColorEditor
          mode="edit"
          name={editName}
          hex={editHex}
          fallbackHex={selectedColor.hex}
          isSaving={isUpdating}
          onNameChange={setEditName}
          onHexChange={setEditHex}
          onSubmit={handleUpdateSelected}
          onCancel={() => dispatch(setSelectedColor(null))}
        />
      )}

      {/* COLOR COLLECTION */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#171717]">
              Your collection
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Select a swatch to copy its HEX code or edit its details.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <svg
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" />
            </svg>

            <input
              type="search"
              value={searchQuery}
              onChange={(e) => dispatch(setColorSearchQuery(e.target.value))}
              placeholder="Search colors or HEX..."
              aria-label="Search colors"
              className="h-11 w-full rounded-lg border border-gray-200 bg-white pl-10 pr-4 text-sm text-[#171717] outline-none transition placeholder:text-gray-400 focus:border-accent focus:ring-2 focus:ring-accent/10"
            />
          </div>
        </div>

        {/* LOADING SKELETON */}
        {loading && activeColors.length === 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-xl border border-gray-200 bg-white"
              >
                <div className="h-44 bg-gray-100" />
                <div className="space-y-3 p-4">
                  <div className="h-4 w-2/3 rounded bg-gray-100" />
                  <div className="h-3 w-1/3 rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredColors.length === 0 ? (
          /* EMPTY STATE */
          <div className="flex min-h-70 flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white px-5 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F8F6F0] text-2xl text-accent">
              ◈
            </div>

            <h3 className="font-serif text-xl font-semibold text-[#171717]">
              {searchQuery ? "No matching colors" : "Your palette is empty"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-gray-500">
              {searchQuery
                ? `We couldn't find any colors matching "${searchQuery}". Try another search.`
                : "Start building your FASCO color collection by adding your first swatch."}
            </p>

            {!searchQuery && (
              <button
                type="button"
                onClick={() => setComposerOpen(true)}
                className="mt-5 rounded-lg bg-[#171717] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent hover:text-[#171717]"
              >
                + Create first color
              </button>
            )}
          </div>
        ) : (
          /* COLOR CARDS */
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
            {filteredColors.map((color) => {
              const isSelected = selectedColor?.id === color.id;
              const hexUpper = color.hex.toUpperCase();
              const light = isLightHex(hexUpper);

              return (
                <article
                  key={color.id}
                  className={`group overflow-hidden rounded-xl border bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${
                    isSelected
                      ? "border-accent shadow-md shadow-accent/10"
                      : "border-gray-200 hover:border-accent/50"
                  }`}
                >
                  {/* SWATCH */}
                  <div
                    className="relative flex h-44 items-end justify-between p-4 transition-all duration-300"
                    style={{ backgroundColor: hexUpper }}
                  >
                    <span
                      className="rounded-md border border-current/20 px-3 py-1.5 font-mono text-xs font-semibold backdrop-blur-sm"
                      style={{
                        color: light ? "#171717" : "#ffffff",
                        backgroundColor: light
                          ? "rgba(255,255,255,0.25)"
                          : "rgba(0,0,0,0.18)",
                      }}
                    >
                      {hexUpper}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleCopyHex(color)}
                      title="Copy HEX code"
                      className="rounded-md border border-current/20 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm transition hover:scale-105"
                      style={{
                        color: light ? "#171717" : "#ffffff",
                        backgroundColor: light
                          ? "rgba(255,255,255,0.3)"
                          : "rgba(0,0,0,0.2)",
                      }}
                    >
                      {copiedId === color.id ? "✓ Copied" : "Copy"}
                    </button>

                    {isSelected && (
                      <span className="absolute right-3 top-3 rounded-full bg-white px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-[#171717] shadow-sm">
                        Editing
                      </span>
                    )}
                  </div>

                  {/* COLOR DETAILS */}
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate font-serif text-lg font-semibold text-[#171717]">
                          {color.name}
                        </h3>

                        <p className="mt-1 font-mono text-xs text-gray-400">
                          {hexUpper}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectForEdit(color)}
                        className="shrink-0 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:border-accent hover:bg-accent/10 hover:text-[#171717]"
                      >
                        Edit
                      </button>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                      <span className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
                        FASCO SWATCH
                      </span>

                      <span className="font-mono text-[10px] text-gray-400">
                        ID: {color.id.slice(0, 8)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* FOOTER STATUS */}
      <div className="flex items-center justify-between border-t border-gray-200 pt-4">
        <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
          FASCO / COLOR MANAGEMENT
        </p>

        <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isFetching ? "animate-pulse bg-accent" : "bg-green-500"
            }`}
          />
          {isFetching ? "Syncing palette" : "Palette synced"}
        </span>
      </div>
    </main>
  );
}
