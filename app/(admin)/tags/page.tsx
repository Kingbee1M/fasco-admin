"use client";

import { useMemo, useState, type FormEvent } from "react";
import PageHeading from "../../components/page-heading";
import { useToast } from "../../components/toast-provider";
import {
  useCreateAdminTagMutation,
  useDeleteAdminTagMutation,
  useGetAdminTagsQuery,
  useUpdateAdminTagMutation,
} from "@/shared/service/tag.services";
import type { AdminTag } from "@/types/tag.types";

export default function TagsPage() {
  const toast = useToast();
  const { data: tags = [], isFetching } = useGetAdminTagsQuery();
  const [createTag, { isLoading: isCreating }] = useCreateAdminTagMutation();
  const [updateTag, { isLoading: isUpdating }] = useUpdateAdminTagMutation();
  const [deleteTag, { isLoading: isDeleting }] = useDeleteAdminTagMutation();
  const [search, setSearch] = useState("");
  const [newTagName, setNewTagName] = useState("");
  const [editing, setEditing] = useState<AdminTag | null>(null);
  const [editName, setEditName] = useState("");
  const [formError, setFormError] = useState("");

  const filteredTags = useMemo(() => {
    const query = search.trim().toLowerCase();
    return tags.filter((tag) => !tag.deletedAt && tag.tagName.toLowerCase().includes(query));
  }, [search, tags]);

  async function submitCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const tagName = newTagName.trim();
    if (!tagName) return;
    setFormError("");
    try {
      await createTag({ tagName }).unwrap();
      setNewTagName("");
      toast({ status: "success", title: "Tag added", description: `${tagName} is ready to use on products.` });
    } catch {
      setFormError("Could not create this tag. Check the name and try again.");
    }
  }

  function beginEdit(tag: AdminTag) {
    setEditing(tag);
    setEditName(tag.tagName);
  }

  async function submitEdit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing || !editName.trim()) return;
    try {
      await updateTag({ id: editing.id, body: { tagName: editName.trim() } }).unwrap();
      toast({ status: "success", title: "Tag updated", description: "The tag name has been updated." });
      setEditing(null);
    } catch {
      toast({ status: "error", title: "Could not update tag", description: "Try again in a moment." });
    }
  }

  async function removeTag(tag: AdminTag) {
    if (!window.confirm(`Delete the “${tag.tagName}” tag?`)) return;
    try {
      await deleteTag(tag.id).unwrap();
      toast({ status: "success", title: "Tag deleted", description: `${tag.tagName} is no longer active.` });
    } catch {
      toast({ status: "error", title: "Could not delete tag", description: "Try again in a moment." });
    }
  }

  return (
    <>
      <PageHeading title="Admin Tags" description="Create and manage tags available for product mapping." />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4">
            <div><h2 className="font-serif text-lg font-semibold">Product tags</h2><p className="mt-1 text-sm text-gray-500">{filteredTags.length} active {filteredTags.length === 1 ? "tag" : "tags"}</p></div>
            <input aria-label="Search tags" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tags" className="h-10 w-full rounded-lg border border-gray-200 px-3 text-sm outline-none focus:border-accent sm:w-56" />
          </div>
          {isFetching && tags.length === 0 ? <p className="p-6 text-sm text-gray-500">Loading tags…</p> : filteredTags.length ? (
            <div className="divide-y divide-gray-100">
              {filteredTags.map((tag) => <div key={tag.id} className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="min-w-0"><p className="truncate text-sm font-semibold">{tag.tagName}</p><p className="mt-1 text-xs text-gray-400">Created {new Date(tag.createdAt).toLocaleDateString()}</p></div>
                <div className="flex shrink-0 gap-2"><button type="button" onClick={() => beginEdit(tag)} className="rounded-md border border-gray-200 px-3 py-1.5 text-xs font-medium hover:border-gray-400">Edit</button><button type="button" disabled={isDeleting} onClick={() => void removeTag(tag)} className="rounded-md border border-red-100 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50">Delete</button></div>
              </div>)}
            </div>
          ) : <div className="p-8 text-center"><p className="text-sm font-medium">No tags found</p><p className="mt-1 text-sm text-gray-500">Create a tag to make it available on products.</p></div>}
        </section>

        <aside className="h-fit rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">Tag management</p>
          <h2 className="mt-1 font-serif text-xl font-semibold">{editing ? "Rename tag" : "Create a tag"}</h2>
          <p className="mt-1 text-sm text-gray-500">Tags help group and map products in your catalog.</p>
          {editing ? <form onSubmit={(event) => void submitEdit(event)} className="mt-5 space-y-3"><label className="block text-xs font-semibold text-gray-600">Tag name<input autoFocus value={editName} onChange={(event) => setEditName(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm font-normal text-[#171717] outline-none focus:border-accent" /></label><div className="flex justify-end gap-2"><button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-gray-200 px-4 py-2 text-sm">Cancel</button><button disabled={!editName.trim() || isUpdating} className="rounded-lg bg-[#171717] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{isUpdating ? "Saving…" : "Save changes"}</button></div></form> : <form onSubmit={(event) => void submitCreate(event)} className="mt-5 space-y-3"><label className="block text-xs font-semibold text-gray-600">Tag name<input value={newTagName} onChange={(event) => setNewTagName(event.target.value)} placeholder="e.g. Linen" className="mt-2 h-11 w-full rounded-lg border border-gray-200 px-3 text-sm font-normal text-[#171717] outline-none focus:border-accent" /></label>{formError && <p role="alert" className="text-xs text-red-600">{formError}</p>}<button disabled={!newTagName.trim() || isCreating} className="w-full rounded-lg bg-[#171717] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{isCreating ? "Creating…" : "Create tag"}</button></form>}
        </aside>
      </div>
    </>
  );
}
