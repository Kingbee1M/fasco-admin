"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AdminProductGrid } from "../../components/products/product-grids";
import PageHeading from "../../components/page-heading";
import {
  useLazyGetAdminProductLikesQuery,
  type AdminProductLikes,
} from "@/shared/service/engagement.services";
import { useGetAdminProductsQuery } from "@/shared/service/product.services";
import { filterProducts } from "@/shared/store/productSlice";
import type { AdminProduct } from "@/types/product.types";

interface LikeResult {
  productKey: string;
  products: AdminProduct[];
  error: boolean;
}

export default function LikedProductsPage() {
  const [search, setSearch] = useState("");
  const [likeResult, setLikeResult] = useState<LikeResult | null>(null);
  const {
    data: products = [],
    isLoading: isProductsLoading,
    isError: isProductsError,
  } = useGetAdminProductsQuery();
  const [getLikes] = useLazyGetAdminProductLikesQuery();
  const productKey = JSON.stringify(products.map(({ id }) => id));

  useEffect(() => {
    let isCurrent = true;

    if (isProductsLoading || isProductsError) {
      return () => {
        isCurrent = false;
      };
    }

    void (async () => {
      try {
        const results: { product: AdminProduct; likes: AdminProductLikes }[] =
          [];

        for (let index = 0; index < products.length; index += 8) {
          const batch = products.slice(index, index + 8);
          const batchResults = await Promise.all(
            batch.map(async (product) => ({
              product,
              likes: await getLikes(product.id).unwrap(),
            })),
          );
          results.push(...batchResults);
        }

        if (isCurrent) {
          setLikeResult({
            productKey,
            products: results
              .filter(({ likes }) => likes.totalLikes > 0)
              .map(({ product }) => product),
            error: false,
          });
        }
      } catch (error: unknown) {
        console.error("[liked-products] Failed to load product likes.", error);
        if (isCurrent) {
          setLikeResult({ productKey, products: [], error: true });
        }
      }
    })();

    return () => {
      isCurrent = false;
    };
  }, [getLikes, isProductsError, isProductsLoading, productKey, products]);

  const currentLikeResult =
    likeResult?.productKey === productKey ? likeResult : null;
  const visibleProducts = filterProducts(currentLikeResult?.products ?? [], {
    searchQuery: search,
  });
  const isLoading =
    isProductsLoading || (!isProductsError && currentLikeResult === null);

  return (
    <>
      <PageHeading
        title="Liked products"
        description="The pieces your customers love most."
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
        <span className="toolbar-count">
          {visibleProducts.length} products
        </span>
      </div>
      {isLoading ? (
        <div className="empty-state">Loading products…</div>
      ) : isProductsError || currentLikeResult?.error ? (
        <div className="empty-state" role="alert">
          Could not load liked products. Please try again.
        </div>
      ) : (
        <AdminProductGrid products={visibleProducts} />
      )}
    </>
  );
}
