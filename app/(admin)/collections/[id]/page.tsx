"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Dropdown from "../../../components/dropdown";
import PageHeading from "../../../components/page-heading";
import { useToast } from "../../../components/toast-provider";
import {
  useAssignProductsToCollectionMutation,
  useGetAdminCollectionByIdQuery,
  useRemoveProductFromCollectionMutation,
} from "@/shared/service/collection.services";
import { useGetAdminProductsQuery } from "@/shared/service/product.services";
import { formatPriceFromKobo } from "@/shared/store/productSlice";

export default function CollectionDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const { data: collection, isLoading, isError, refetch } = useGetAdminCollectionByIdQuery({ id });
  const { data: products = [] } = useGetAdminProductsQuery();
  const [assignProducts, { isLoading: isAssigning }] = useAssignProductsToCollectionMutation();
  const [removeProduct, { isLoading: isRemoving }] = useRemoveProductFromCollectionMutation();
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);

  if (isLoading) return <div className="empty-state">Loading collection…</div>;

  if (isError || !collection) {
    return <section className="rounded-lg border border-gray-200 bg-white p-8 text-center"><h1 className="font-serif text-xl font-semibold">Collection unavailable</h1><p className="mt-2 text-sm text-gray-500">This collection could not be loaded.</p><div className="mt-5 flex justify-center gap-3"><button type="button" onClick={() => void refetch()} className="button button-dark">Try again</button><Link href="/collections" className="button">Back to collections</Link></div></section>;
  }

  const currentProductIds = new Set((collection.products ?? []).map((product) => product.id));
  const availableProducts = products.filter((product) => !product.deletedAt && !currentProductIds.has(product.id));

  async function handleAssign() {
    if (!selectedProductIds.length) return;
    try {
      await assignProducts({ id, productIds: selectedProductIds }).unwrap();
      setSelectedProductIds([]);
      toast({ status: "success", title: "Products added", description: "The collection has been updated." });
    } catch {
      toast({ status: "error", title: "Could not add products", description: "Try again in a moment." });
    }
  }

  async function handleRemove(productId: string, title: string) {
    try {
      await removeProduct({ id, productId }).unwrap();
      toast({ status: "success", title: "Product removed", description: `${title} was removed from this collection.` });
    } catch {
      toast({ status: "error", title: "Could not remove product", description: "Try again in a moment." });
    }
  }

  return (
    <>
      <div className="mb-5"><Link href="/collections" className="text-sm text-gray-500 hover:text-[#171717]">← Back to collections</Link></div>
      <PageHeading title={collection.title} description={collection.theme?.name ? `Theme · ${collection.theme.name}` : "Collection details"} />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section>
          <div className="overflow-hidden rounded-lg bg-[#f3f0ea]">
            {collection.coverImage?.url ? <img src={collection.coverImage.url} alt={collection.title} className="max-h-[520px] w-full object-cover" /> : <div className="grid min-h-64 place-items-center text-sm text-gray-400">No cover image</div>}
          </div>
          {collection.description && <p className="mt-5 max-w-3xl whitespace-pre-wrap text-sm leading-6 text-gray-600">{collection.description}</p>}

          <div className="mt-8">
            <div className="mb-3 flex items-end justify-between gap-3"><h2 className="font-serif text-xl font-semibold">Products</h2><span className="text-sm text-gray-500">{collection.productsCount} total</span></div>
            {collection.products?.length ? <div className="divide-y divide-gray-200 border-y border-gray-200">{collection.products.map((product) => <div key={product.id} className="flex items-center gap-3 py-3">
              <Link href={`/products/${encodeURIComponent(product.id)}`} className="flex min-w-0 flex-1 items-center gap-3 text-inherit no-underline">
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded bg-[#f3f0ea]">{product.coverImage?.url && <img src={product.coverImage.url} alt="" className="h-full w-full object-cover" />}</div>
                <span className="min-w-0"><span className="block truncate text-sm font-medium">{product.title}</span><span className="mt-1 block text-xs text-gray-400">{product.sku} · {product.numberInStock} in stock</span></span>
              </Link>
              <span className="text-sm font-medium">{formatPriceFromKobo(product.priceInKobo)}</span>
              <button type="button" disabled={isRemoving} onClick={() => void handleRemove(product.id, product.title)} className="ml-2 text-xs text-gray-500 hover:text-red-600 disabled:opacity-50">Remove</button>
            </div>)}</div> : <p className="border-y border-gray-200 py-6 text-sm text-gray-500">No products have been added yet.</p>}
          </div>
        </section>

        <aside className="h-fit border-t border-gray-200 pt-4 lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
          <h2 className="font-serif text-lg font-semibold">Collection details</h2>
          <dl className="mt-4 divide-y divide-gray-100 text-sm">
            <div className="flex justify-between gap-4 py-3"><dt className="text-gray-500">Theme</dt><dd className="flex items-center gap-2 text-right font-medium"><span className="h-3.5 w-3.5 rounded-full border border-black/10" style={{ backgroundColor: collection.theme?.themeColor?.hex ?? "transparent" }} />{collection.theme?.name ?? "None"}</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-gray-500">Theme color</dt><dd className="text-right font-medium">{collection.theme?.themeColor?.name ?? "None"}</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-gray-500">Created</dt><dd className="text-right font-medium">{new Date(collection.createdAt).toLocaleDateString()}</dd></div>
            <div className="flex justify-between gap-4 py-3"><dt className="text-gray-500">Products</dt><dd className="font-medium">{collection.productsCount}</dd></div>
          </dl>

          <div className="mt-6 border-t border-gray-200 pt-5">
            <h3 className="text-sm font-semibold">Add products</h3>
            <p className="mt-1 text-xs text-gray-500">Choose products that are not already in this collection.</p>
            <div className="mt-3"><Dropdown label="Products" placeholder="Choose products" options={availableProducts.map((product) => ({ id: product.id, label: `${product.title} · ${product.sku}` }))} selectedIds={selectedProductIds} onToggle={(productId) => setSelectedProductIds((current) => current.includes(productId) ? current.filter((item) => item !== productId) : [...current, productId])} /></div>
            <button type="button" disabled={!selectedProductIds.length || isAssigning} onClick={() => void handleAssign()} className="mt-3 w-full rounded-lg bg-[#171717] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{isAssigning ? "Adding…" : "Add selected products"}</button>
          </div>
        </aside>
      </div>
    </>
  );
}
