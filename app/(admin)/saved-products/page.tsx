"use client";

import { useState } from "react";
import Link from "next/link";
import { AdminProductGrid } from "../../components/products/product-grids";
import PageHeading from "../../components/page-heading";
import { useGetSavedProductsQuery } from "@/shared/service/engagement.services";
import { filterProducts } from "@/shared/store/productSlice";

export default function SavedProductsPage() {
  const [search, setSearch] = useState("");
  const { data = [], isLoading, isError } = useGetSavedProductsQuery();
  const products = filterProducts(data, { searchQuery: search });

  return (
    <>
      <PageHeading
        title="Saved products"
        description="A little inspiration for your next collection."
        action={
          <Link className="button button-dark" href="/products/create">
            ＋ &nbsp; Add product
          </Link>
        }
      />
      <div className="toolbar">
        <div className="searchbox">
          <span>⌕</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products..."
          />
        </div>
        <span className="toolbar-count">{products.length} products</span>
      </div>
      {isLoading ? (
        <div className="empty-state">Loading products…</div>
      ) : isError ? (
        <div className="empty-state" role="alert">
          Could not load saved products. Please try again.
        </div>
      ) : (
        <AdminProductGrid products={products} />
      )}
    </>
  );
}
