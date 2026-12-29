"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import PageHeading from "../../components/page-heading";
import Dropdown from "../../components/dropdown";
import { useToast } from "../../components/toast-provider";
import {
  useCreateAdminCollectionMutation,
  useCreateAdminCollectionThemeMutation,
  useDeleteAdminCollectionMutation,
  useDeleteAdminCollectionThemeMutation,
  useGetAdminCollectionThemesQuery,
  useGetAdminCollectionsQuery,
  useUpdateAdminCollectionMutation,
} from "@/shared/service/collection.services";
import { useGetAdminColorsQuery } from "@/shared/service/color.services";
import { useGetAdminProductsQuery } from "@/shared/service/product.services";
import { useUploadMediaMutation, uploadMediaAndExtractRef } from "@/shared/service/media.services";
import { useAppDispatch, useAppSelector } from "@/shared/store/hooks";
import {
  setCollectionSearchQuery,
  setCollectionsIncludeDeleted,
  setSelectedCollection,
} from "@/shared/store/collectionSlice";
import type { AdminCollection } from "@/types/collection.types";

export default function CollectionsPage() {
  const toast = useToast();
  const dispatch = useAppDispatch();
  const { searchQuery, includeDeleted } = useAppSelector((state) => state.collection);
  const { data: collections = [], isLoading, isError, refetch } = useGetAdminCollectionsQuery({ includeDeleted });
  const { data: themes = [] } = useGetAdminCollectionThemesQuery();
  const { data: colors = [] } = useGetAdminColorsQuery();
  const { data: products = [] } = useGetAdminProductsQuery();
  const [createCollection, { isLoading: isCreating }] = useCreateAdminCollectionMutation();
  const [updateCollection, { isLoading: isUpdating }] = useUpdateAdminCollectionMutation();
  const [deleteCollection, { isLoading: isDeleting }] = useDeleteAdminCollectionMutation();
  const [createTheme, { isLoading: isCreatingTheme }] = useCreateAdminCollectionThemeMutation();
  const [deleteTheme, { isLoading: isDeletingTheme }] = useDeleteAdminCollectionThemeMutation();
  const [uploadMedia, { isLoading: isUploading }] = useUploadMediaMutation();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCollection | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [themeId, setThemeId] = useState("");
  const [productIds, setProductIds] = useState<string[]>([]);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [formError, setFormError] = useState("");
  const [themeFormOpen, setThemeFormOpen] = useState(false);
  const [themeName, setThemeName] = useState("");
  const [themeColorId, setThemeColorId] = useState("");
  const [themeError, setThemeError] = useState("");

  const activeThemes = useMemo(() => themes.filter((theme) => !theme.deletedAt), [themes]);
  const visibleCollections = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return collections.filter((collection) => {
      if (!includeDeleted && collection.deletedAt) return false;
      return !query || collection.title.toLowerCase().includes(query) || collection.description.toLowerCase().includes(query);
    });
  }, [collections, includeDeleted, searchQuery]);

  function resetForm() {
    setFormOpen(false);
    setEditing(null);
    setTitle("");
    setDescription("");
    setThemeId("");
    setProductIds([]);
    setCoverFile(null);
    setFormError("");
    dispatch(setSelectedCollection(null));
  }

  function beginEdit(collection: AdminCollection) {
    setEditing(collection);
    dispatch(setSelectedCollection(collection));
    setTitle(collection.title);
    setDescription(collection.description);
    setThemeId(collection.themeId);
    setProductIds((collection.products ?? []).map((product) => product.id));
    setCoverFile(null);
    setFormError("");
    setFormOpen(true);
  }

  function beginCreate() {
    setEditing(null);
    dispatch(setSelectedCollection(null));
    setTitle("");
    setDescription("");
    setThemeId("");
    setProductIds([]);
    setCoverFile(null);
    setFormError("");
    setFormOpen(true);
  }

  async function submitCollection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    if (!editing && !coverFile) {
      setFormError("Choose a cover image for this collection.");
      return;
    }
    try {
      const uploadedCover = coverFile ? await uploadMediaAndExtractRef(uploadMedia, coverFile) : null;
      const body = {
        title: title.trim(),
        description: description.trim(),
        themeId,
        productIds,
        ...(uploadedCover ? { coverImage: uploadedCover.id } : {}),
      };
      if (editing) {
        await updateCollection({ id: editing.id, body }).unwrap();
        toast({ status: "success", title: "Collection updated", description: `${title.trim()} has been updated.` });
      } else {
        await createCollection({ ...body, coverImage: uploadedCover!.id }).unwrap();
        toast({ status: "success", title: "Collection created", description: `${title.trim()} is now in your catalog.` });
      }
      resetForm();
    } catch {
      setFormError("Could not save this collection. Check the fields and try again.");
    }
  }

  async function submitTheme(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setThemeError("");
    try {
      const created = await createTheme({ name: themeName.trim(), themeColorId }).unwrap();
      setThemeId(created.id);
      setThemeName("");
      setThemeColorId("");
      setThemeError("");
      setThemeFormOpen(false);
      toast({ status: "success", title: "Theme created", description: `${created.name} is ready for collections.` });
    } catch {
      setThemeError("Could not create this theme. Try again.");
    }
  }

  async function removeCollection(collection: AdminCollection) {
    if (!window.confirm(`Delete the “${collection.title}” collection?`)) return;
    try {
      await deleteCollection(collection.id).unwrap();
      toast({ status: "success", title: "Collection deleted", description: `${collection.title} was soft-deleted.` });
    } catch {
      toast({ status: "error", title: "Could not delete collection", description: "Try again in a moment." });
    }
  }

  async function removeTheme(id: string, name: string) {
    if (!window.confirm(`Delete the “${name}” theme?`)) return;
    try {
      await deleteTheme(id).unwrap();
      toast({ status: "success", title: "Theme deleted", description: `${name} is no longer active.` });
    } catch {
      toast({ status: "error", title: "Could not delete theme", description: "The theme may still be in use." });
    }
  }

  const isSaving = isCreating || isUpdating || isUploading;

  return (
    <>
      <PageHeading
        title="Collections"
        description="Organize products into collections for your store."
        action={
          <div className="flex flex-wrap gap-2">
            <button type="button" className="button" onClick={() => { setThemeFormOpen(true); setThemeError(""); }}>
              New theme
            </button>
            <button type="button" className="button button-dark" onClick={beginCreate}>
              New collection
            </button>
          </div>
        }
      />

      <details className="mb-5 border-b border-gray-200 pb-4">
        <summary className="cursor-pointer text-sm font-medium text-gray-600">Manage themes <span className="ml-1 text-gray-400">({activeThemes.length})</span></summary>
        {activeThemes.length ? <div className="mt-3 divide-y divide-gray-100">{activeThemes.map((theme) => <div key={theme.id} className="flex items-center justify-between gap-3 py-2.5 text-sm"><span className="flex items-center gap-2"><span className="h-3.5 w-3.5 rounded-full border border-black/10" style={{ backgroundColor: theme.themeColor.hex }} />{theme.name}<span className="text-gray-400">· {theme.themeColor.name}</span></span><button type="button" disabled={isDeletingTheme} onClick={() => void removeTheme(theme.id, theme.name)} className="text-xs text-gray-500 hover:text-red-600">Delete</button></div>)}</div> : <p className="mt-3 text-sm text-gray-400">No themes yet.</p>}
      </details>

      {formOpen && <section className="mb-6 rounded-lg border border-gray-200 bg-white p-5">
        <div className="mb-5 flex items-center justify-between"><h2 className="font-serif text-xl font-semibold">{editing ? "Edit collection" : "New collection"}</h2><button type="button" onClick={resetForm} className="text-sm text-gray-500 hover:text-[#171717]">Cancel</button></div>
        <form onSubmit={(event) => void submitCollection(event)} className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4">
            <label className="field-label">Collection title<input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Lagos Resort Drop" /></label>
            <label className="field-label">Description<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} placeholder="Describe the pieces in this edit." /></label>
            <Dropdown
              label="Theme"
              placeholder="Choose a theme"
              options={activeThemes.map((theme) => ({ id: theme.id, label: `${theme.name} · ${theme.themeColor.name}`, color: theme.themeColor.hex }))}
              selectedIds={themeId ? [themeId] : []}
              onToggle={setThemeId}
              multiple={false}
            />
            <label className="group relative block cursor-pointer overflow-hidden rounded-2xl border border-dashed border-[#272723]/25 bg-gradient-to-br from-[#FAF8F5] via-[#F4EFE8] to-[#EAE1D3]/60 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#272723]/60 hover:shadow-md">
  <div className="flex items-center justify-between gap-4">
    <div className="flex min-w-0 items-center gap-3.5">
      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#272723] text-[#FAF8F5] shadow-xs transition-transform duration-200 group-hover:scale-105 group-hover:rotate-[-3deg]">
        <span className="text-lg leading-none">⇪</span>
        <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#C2A78B] ring-2 ring-[#FAF8F5]" />
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="field-label text-sm font-semibold tracking-tight text-[#272723]">
            Cover image
          </span>
          <span className="rounded-full bg-[#272723]/8 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#272723]/70">
            {coverFile ? coverFile.name : editing ? "Optional" : "Required"}
          </span>
        </div>

        <p className="mt-0.5 truncate text-xs text-neutral-500">
          {coverFile
            ? `${(coverFile.size / 1024).toFixed(0)} KB queued — tap to swap`
            : editing
              ? "Leave empty to keep the current cover."
              : "Drop a hero shot or click to browse"}
        </p>
      </div>
    </div>

    <span className="shrink-0 rounded-full border border-[#272723]/15 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-[#272723] shadow-2xs transition-colors duration-150 group-hover:bg-[#272723] group-hover:text-[#FAF8F5]">
      {coverFile ? "Change" : "Select"}
    </span>
  </div>

  <input
    type="file"
    accept="image/*"
    required={!editing && !coverFile}
    onChange={(event) => setCoverFile(event.target.files?.[0] ?? null)}
    className="sr-only"
  />
</label>

          </div>
          <div>
            <Dropdown
              label="Products"
              placeholder="Choose products"
              options={products.filter((product) => !product.deletedAt).map((product) => ({ id: product.id, label: `${product.title} · ${product.sku}` }))}
              selectedIds={productIds}
              onToggle={(id) => setProductIds((current) => current.includes(id) ? current.filter((currentId) => currentId !== id) : [...current, id])}
            />
            <p className="mt-2 text-xs text-gray-400">{productIds.length} selected</p>
          </div>
          {formError && <p role="alert" className="text-sm text-red-600 lg:col-span-2">{formError}</p>}
          <div className="flex justify-end gap-2 lg:col-span-2"><button type="button" onClick={resetForm} disabled={isSaving} className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm">Cancel</button><button disabled={isSaving || !title.trim() || !themeId} className="rounded-lg bg-[#171717] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{isUploading ? "Uploading cover…" : isCreating || isUpdating ? "Saving…" : editing ? "Save changes" : "Create collection"}</button></div>
        </form>
      </section>}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <input aria-label="Search collections" value={searchQuery} onChange={(event) => dispatch(setCollectionSearchQuery(event.target.value))} placeholder="Search collections" className="h-10 w-full max-w-sm rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-accent" />
        <label className="flex items-center gap-2 text-sm text-gray-500"><input type="checkbox" checked={includeDeleted} onChange={(event) => dispatch(setCollectionsIncludeDeleted(event.target.checked))} />Show deleted</label>
      </div>

      {isLoading ? <div className="empty-state">Loading collections…</div> : isError ? <div className="empty-state" role="alert"><p>Could not load collections.</p><button type="button" onClick={() => void refetch()} className="button mt-3">Try again</button></div> : visibleCollections.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{visibleCollections.map((collection) => <article key={collection.id} className={`overflow-hidden border-b border-gray-200 pb-4 ${collection.deletedAt ? "opacity-60" : ""}`}>
        <Link href={`/collections/${encodeURIComponent(collection.id)}`} className="block text-inherit no-underline">
          <div className="relative h-48 bg-[#f3f0ea]">{collection.coverImage?.url ? <img src={collection.coverImage.url} alt={collection.title} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-sm text-gray-400">No cover image</div>}</div>
          <div className="pt-3"><h2 className="truncate text-base font-semibold">{collection.title}</h2><p className="mt-1 line-clamp-2 text-sm text-gray-500">{collection.description || "No description"}</p></div>
        </Link>
        <div className="mt-3 flex items-center justify-between gap-3 text-xs text-gray-500"><span className="flex min-w-0 items-center gap-2"><span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: collection.theme?.themeColor?.hex ?? "#D4AF37" }} /> <span className="truncate">{collection.theme?.name ?? "No theme"}</span></span><span className="shrink-0">{collection.productsCount} products</span></div>
        <div className="mt-3 flex justify-end gap-3">{!collection.deletedAt && <><button type="button" onClick={() => beginEdit(collection)} className="text-xs text-gray-500 hover:text-[#171717]">Edit</button><button type="button" disabled={isDeleting} onClick={() => void removeCollection(collection)} className="text-xs text-gray-500 hover:text-red-600">Delete</button></>}</div>
      </article>)}</div> : <div className="empty-state">{searchQuery ? "No collections match your search." : "No collections yet. Create a theme, then add your first collection."}</div>}

      {themeFormOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setThemeFormOpen(false); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="theme-dialog-title" className="w-full max-w-md rounded-lg bg-white p-5 shadow-xl sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-4"><div><h2 id="theme-dialog-title" className="font-serif text-xl font-semibold">New theme</h2><p className="mt-1 text-sm text-gray-500">Choose a name and link it to a palette color.</p></div><button type="button" onClick={() => setThemeFormOpen(false)} aria-label="Close theme dialog" className="text-xl leading-none text-gray-400 hover:text-[#171717]">×</button></div>
          <form onSubmit={(event) => void submitTheme(event)} className="space-y-4">
            <label className="field-label">Theme name<input required value={themeName} onChange={(event) => setThemeName(event.target.value)} placeholder="e.g. Summer Linen Edit" /></label>
            <Dropdown label="Linked color" placeholder="Choose a color" options={colors.filter((color) => !color.deletedAt).map((color) => ({ id: color.id, label: `${color.name} (${color.hex})`, color: color.hex }))} selectedIds={themeColorId ? [themeColorId] : []} onToggle={setThemeColorId} multiple={false} />
            {themeError && <p role="alert" className="text-sm text-red-600">{themeError}</p>}
            {colors.length === 0 && <p className="text-sm text-gray-500">Add a color in <Link href="/colors" className="underline">Color palette</Link> first.</p>}
            <div className="flex justify-end gap-2 border-t border-gray-100 pt-4"><button type="button" onClick={() => setThemeFormOpen(false)} className="rounded-lg border border-gray-200 px-4 py-2 text-sm">Cancel</button><button disabled={!themeName.trim() || !themeColorId || isCreatingTheme} className="rounded-lg bg-[#171717] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{isCreatingTheme ? "Creating…" : "Create theme"}</button></div>
          </form>
        </section>
      </div>}
    </>
  );
}
