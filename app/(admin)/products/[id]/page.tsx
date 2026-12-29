"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import PageHeading from "../../../components/page-heading";
import { useGetAdminProductByIdQuery } from "@/shared/service/product.services";
import {
  formatPriceFromKobo,
  getProductStockStatus,
} from "@/shared/store/productSlice";

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: product, isLoading, isError, refetch } =
    useGetAdminProductByIdQuery({ id });

  if (isLoading) {
    return <div className="empty-state">Loading product details…</div>;
  }

  if (isError || !product) {
    return (
      <section className="rounded-xl border border-gray-200 bg-white p-8 text-center">
        <h1 className="font-serif text-xl font-semibold">Product unavailable</h1>
        <p className="mt-2 text-sm text-gray-500">
          We couldn’t load this product. It may have been removed, or the request may have failed.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <button type="button" onClick={() => void refetch()} className="button button-dark">Try again</button>
          <Link href="/products" className="button">Back to products</Link>
        </div>
      </section>
    );
  }

  const stockStatus = getProductStockStatus(product);
  const statusLabel = stockStatus === "archived"
    ? "Archived"
    : stockStatus === "out_of_stock"
      ? "Out of stock"
      : stockStatus === "low_stock"
        ? "Low stock"
        : "In stock";
  const images = [product.coverImage, ...(product.gallery ?? [])].filter(
    (image) => image?.url,
  );

  return (
    <>
      <div className="mb-5">
        <Link href="/products" className="text-sm font-medium text-gray-500 hover:text-[#171717]">
          ← Back to products
        </Link>
      </div>
      <PageHeading
        title={product.title}
        description={`Product details · ${product.sku}`}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
        <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
          <div className="overflow-hidden rounded-lg bg-[#f3f0ea]">
            {product.coverImage?.url ? (
              <img
                src={product.coverImage.url}
                alt={product.title}
                className="max-h-[560px] w-full object-contain"
              />
            ) : (
              <div className="grid min-h-72 place-items-center text-sm text-gray-400">No product image</div>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
              {images.map((image, index) => (
                <div key={image.id || `${image.url}-${index}`} className="overflow-hidden rounded-md border border-gray-100 bg-[#f3f0ea]">
                  <img src={image.url} alt={`${product.title} image ${index + 1}`} className="aspect-square w-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="space-y-5">
          <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-400">SKU {product.sku}</p>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-[#171717]">{product.title}</h2>
              </div>
              <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${stockStatus === "in_stock" ? "bg-emerald-50 text-emerald-700" : stockStatus === "low_stock" ? "bg-amber-50 text-amber-700" : "bg-gray-100 text-gray-600"}`}>
                {statusLabel}
              </span>
            </div>
            <p className="mt-5 text-2xl font-semibold text-[#171717]">{formatPriceFromKobo(product.priceInKobo)}</p>
            <p className="mt-2 text-sm text-gray-500">{product.numberInStock} {product.numberInStock === 1 ? "unit" : "units"} in stock</p>
            {product.description && <p className="mt-5 whitespace-pre-wrap border-t border-gray-100 pt-5 text-sm leading-6 text-gray-600">{product.description}</p>}
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
            <h2 className="font-serif text-lg font-semibold">Product attributes</h2>
            <div className="mt-4 space-y-5">
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Colors</h3>
                {product.colors?.length ? <div className="flex flex-wrap gap-2">{product.colors.map((color) => <span key={color.id} className="inline-flex items-center gap-2 rounded-full bg-[#f6f5f2] px-3 py-1.5 text-xs text-gray-700"><span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: color.hex }} />{color.name}</span>)}</div> : <p className="text-sm text-gray-400">No colors assigned</p>}
              </div>
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Tags</h3>
                {product.tags?.length ? <div className="flex flex-wrap gap-2">{product.tags.map((tag) => <span key={tag.id} className="rounded-full bg-[#f6f5f2] px-3 py-1.5 text-xs text-gray-700">{tag.tagName}</span>)}</div> : <p className="text-sm text-gray-400">No tags assigned</p>}
              </div>
              {product.variation && (product.variation.color || product.variation.size) && (
                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Variations</h3>
                  <div className="space-y-2 text-sm text-gray-600">
                    {product.variation.color && <p>Color: {product.variation.colorValues.join(", ") || "Available"}</p>}
                    {product.variation.size && <p>Size: {product.variation.sizeValues.join(", ") || "Available"}</p>}
                  </div>
                </div>
              )}
            </div>
          </section>

          <p className="px-1 text-xs text-gray-400">Created {new Date(product.createdAt).toLocaleDateString()}</p>
        </div>
      </div>
    </>
  );
}
