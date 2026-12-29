"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminProductGrid } from "../../components/products/product-grids";
import PageHeading from "../../components/page-heading";
import { useGetAdminProductsQuery } from "@/shared/service/product.services";
import { filterProducts } from "@/shared/store/productSlice";

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const { data = [], isLoading, isError, error } = useGetAdminProductsQuery();
  const products = filterProducts(data, { searchQuery: search });
  const errorMessage =
    error && "error" in error
      ? error.error
      : "Could not load products. Please try again.";

  return (
    <>
      <PageHeading
        title="All products"
        description="Everything in your store, looking lovely."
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
          {errorMessage}
        </div>
      ) : (
        <AdminProductGrid products={products} />
      )}
    </>
  );
}
