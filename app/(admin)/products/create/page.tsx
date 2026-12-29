"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import PageHeading from "../../../components/page-heading";
import { useToast } from "../../../components/toast-provider";
import Dropdown, { type DropdownOption } from "../../../components/dropdown";
import { useCreateAdminProductMutation } from "@/shared/service/product.services";
import { useCreateAdminColorMutation, useGetAdminColorsQuery } from "@/shared/service/color.services";
import { useCreateAdminTagMutation, useGetAdminTagsQuery } from "@/shared/service/tag.services";
import {
  uploadMediaAndExtractRef,
  useUploadMediaMutation,
} from "@/shared/service/media.services";
import type { CreateAdminProductPayload } from "@/types/product.types";

export default function CreateProductPage() {
  const toast = useToast();
  const [createProduct, { isLoading }] = useCreateAdminProductMutation();
  const [uploadMedia, { isLoading: isUploading }] = useUploadMediaMutation();
  const { data: colors = [] } = useGetAdminColorsQuery();
  const { data: tags = [] } = useGetAdminTagsQuery();
  const [createColor] = useCreateAdminColorMutation();
  const [createTag] = useCreateAdminTagMutation();
  const [colorIds, setColorIds] = useState<string[]>([]);
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const previewUrls = useRef<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isBusy = isLoading || isUploading;

  function toggleId(setIds: (updater: (current: string[]) => string[]) => void, id: string) {
    setIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  async function createColorOption(name: string, hex?: string): Promise<DropdownOption> {
    const created = await createColor({ name, hex: hex ?? "#D4AF37" }).unwrap();
    return { id: created.id, label: created.name, color: created.hex };
  }

  async function createTagOption(name: string): Promise<DropdownOption> {
    const created = await createTag({ tagName: name }).unwrap();
    return { id: created.id, label: created.tagName };
  }

  useEffect(() => {
    return () =>
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function addFiles(incoming: FileList | File[]) {
    const received = Array.from(incoming);
    const accepted = received.filter(
      (file) => file.type.startsWith("image/") && file.size <= 10 * 1024 * 1024,
    );
    const acceptedFiles = accepted.slice(0, Math.max(0, 8 - files.length));
    const urls = acceptedFiles.map((file) => URL.createObjectURL(file));
    previewUrls.current = [...previewUrls.current, ...urls];
    setFiles((current) => [...current, ...acceptedFiles]);
    setPreviews((current) => [...current, ...urls]);

    if (
      accepted.length < received.length ||
      files.length + accepted.length > 8
    ) {
      setError("Choose images up to 10 MB each, with a maximum of 8 images.");
    } else {
      setError(null);
    }
  }

  function removeFile(index: number) {
    const [removedUrl] = previewUrls.current.splice(index, 1);
    if (removedUrl) URL.revokeObjectURL(removedUrl);
    setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index));
    setPreviews((current) =>
      current.filter((_, previewIndex) => previewIndex !== index),
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    try {
      const uploaded = await Promise.all(
        files.map((file) => uploadMediaAndExtractRef(uploadMedia, file)),
      );
      const payload: CreateAdminProductPayload = {
        sku: sku.trim() || `SKU-${Date.now()}`,
        title: title.trim(),
        description: description.trim(),
        priceInKobo: Math.round(Number(price) * 100),
        numberInStock: Number(stock),
        coverImage: uploaded[0]?.id ?? "",
        gallery: uploaded.slice(1).map((media) => media.id),
        variation: {
          color: false,
          colorValues: [],
          size: false,
          sizeValues: [],
        },
        colorIds,
        tagIds,
      };

      await createProduct(payload).unwrap();
      toast({
        status: "success",
        title: "Product created",
        description: `${title} has been added to your catalog.`,
      });
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.current = [];
      setTitle("");
      setDescription("");
      setSku("");
      setPrice("");
      setStock("");
      setColorIds([]);
      setTagIds([]);
      setFiles([]);
      setPreviews([]);
      setDragging(false);
      setError(null);
    } catch {
      setError("We couldn’t save this product. Check the details and try again.");
    }
  }

  return (
    <>
      <div className="back-link">
        <Link href="/products">← &nbsp; Back to products</Link>
      </div>
      <PageHeading
        title="Create a product"
        description="A new favorite is just around the corner."
      />
      <form className="form-layout" onSubmit={submit}>
        <div className="form-main">
          <section className="panel form-card">
            <h2>Product details</h2>
            <p className="form-hint">
              Give your product a name and tell its story.
            </p>
            <label className="field-label">
              Product name
              <input
                required
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. The Sunday linen shirt"
              />
            </label>
            <label className="field-label">
              SKU
              <input
                value={sku}
                onChange={(event) => setSku(event.target.value)}
                placeholder="Generated automatically if blank"
              />
            </label>
            <label className="field-label">
              Description
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What makes this piece special?"
                rows={5}
              />
            </label>
          </section>

          <section className="panel form-card">
            <h2>Product images</h2>
            <p className="form-hint">
              Add up to 8 images. The first image will be the cover.
            </p>
            <div
              className={`media-dropzone${dragging ? " is-dragging" : ""}`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                addFiles(event.dataTransfer.files);
              }}
            >
              <input
                aria-label="Choose product images"
                accept="image/*"
                className="media-file-input"
                multiple
                type="file"
                onChange={(event) => {
                  if (event.target.files) addFiles(event.target.files);
                  event.target.value = "";
                }}
              />
              <span className="media-upload-icon">↑</span>
              <strong>Drag your images here</strong>
              <span>
                or <span className="media-browse">browse files</span>
              </span>
              <small>PNG, JPG, WEBP · up to 10 MB each</small>
            </div>
            {files.length > 0 && (
              <div className="media-preview-grid">
                {files.map((file, index) => (
                  <div
                    className="media-preview"
                    key={`${file.name}-${file.lastModified}`}
                  >
                    <img src={previews[index]} alt={file.name} />
                    <span>{index === 0 ? "Cover" : "Image"}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${file.name}`}
                      onClick={() => removeFile(index)}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="panel form-card">
            <h2>Product attributes</h2>
            <p className="form-hint">Choose colors and tags, or create new options without leaving this form.</p>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <Dropdown
                label="Colors"
                placeholder="Choose colors"
                options={colors.filter((color) => !color.deletedAt).map((color) => ({ id: color.id, label: color.name, color: color.hex }))}
                selectedIds={colorIds}
                onToggle={(id) => toggleId(setColorIds, id)}
                onCreate={createColorOption}
                colorOptions
                disabled={isBusy}
              />
              <Dropdown
                label="Tags"
                placeholder="Choose tags"
                options={tags.filter((tag) => !tag.deletedAt).map((tag) => ({ id: tag.id, label: tag.tagName }))}
                selectedIds={tagIds}
                onToggle={(id) => toggleId(setTagIds, id)}
                onCreate={createTagOption}
                disabled={isBusy}
              />
            </div>
          </section>
        </div>

        <div className="form-side">
          <section className="panel form-card">
            <h2>Pricing & inventory</h2>
            <label className="field-label">
              Price (NGN)
              <input
                required
                min="0.01"
                step="0.01"
                type="number"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="0.00"
              />
            </label>
            <label className="field-label">
              Quantity in stock
              <input
                required
                min="0"
                step="1"
                type="number"
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                placeholder="0"
              />
            </label>
          </section>
          {error && (
            <p role="alert" className="form-hint">
              {error}
            </p>
          )}
          <button
  type="submit"
  disabled={isBusy}
  className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#272723] bg-[#272723] px-5 text-sm font-medium text-[#FAF8F5] shadow-sm transition-all duration-150 hover:border-[#3A3A34] hover:bg-[#3A3A34] active:translate-y-px disabled:cursor-not-allowed disabled:border-[#272723]/40 disabled:bg-[#272723]/40 disabled:text-[#FAF8F5]/70"
>
  {isBusy && (
    <span
      aria-hidden="true"
      className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#FAF8F5]/30 border-t-[#FAF8F5]"
    />
  )}
  <span>
    {isUploading
      ? "Uploading images…"
      : isLoading
        ? "Creating…"
        : "Create product"}
  </span>
  {!isBusy && (
    <span
      aria-hidden="true"
      className="transition-transform duration-150 group-hover:translate-x-0.5"
    >
      →
    </span>
  )}
</button>

        </div>
      </form>
    </>
  );
}
