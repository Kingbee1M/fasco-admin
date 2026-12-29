import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { productApi } from "../service/product.services";
import type { AdminProduct } from "@/types/product.types";

export type ProductStockStatus = "in_stock" | "low_stock" | "out_of_stock" | "archived";

interface ProductState {
  products: AdminProduct[];
  selectedProduct: AdminProduct | null;
  activeProductId: string | null;
  includeDeleted: boolean;
  searchQuery: string;
  loading: boolean;
  error: string | null;
}

const initialState: ProductState = {
  products: [],
  selectedProduct: null,
  activeProductId: null,
  includeDeleted: false,
  searchQuery: "",
  loading: false,
  error: null,
};

export const productSlice = createSlice({
  name: "product",
  initialState,
  reducers: {
    setProducts: (state, action: PayloadAction<AdminProduct[]>) => {
      state.products = action.payload;
    },
    setSelectedProduct: (state, action: PayloadAction<AdminProduct | null>) => {
      state.selectedProduct = action.payload;
      state.activeProductId = action.payload?.id ?? null;
    },
    replaceProduct: (state, action: PayloadAction<AdminProduct>) => {
      const index = state.products.findIndex((p) => p.id === action.payload.id);
      if (index >= 0) {
        state.products[index] = action.payload;
      } else {
        state.products.unshift(action.payload);
      }
      if (state.selectedProduct?.id === action.payload.id) {
        state.selectedProduct = action.payload;
      }
    },
    markProductDeleted: (
      state,
      action: PayloadAction<{ id: string; deletedAt?: string }>
    ) => {
      const deletedAt = action.payload.deletedAt ?? new Date().toISOString();
      const target = state.products.find((p) => p.id === action.payload.id);
      if (target) {
        if (state.includeDeleted) {
          target.deletedAt = deletedAt;
        } else {
          state.products = state.products.filter((p) => p.id !== action.payload.id);
        }
      }
      if (state.selectedProduct?.id === action.payload.id) {
        state.selectedProduct = state.includeDeleted
          ? { ...state.selectedProduct, deletedAt }
          : null;
      }
    },
    setActiveProductId: (state, action: PayloadAction<string | null>) => {
      state.activeProductId = action.payload;
    },
    setProductFilters: (
      state,
      action: PayloadAction<{
        includeDeleted?: boolean;
        searchQuery?: string;
      }>
    ) => {
      if (action.payload.includeDeleted !== undefined) {
        state.includeDeleted = action.payload.includeDeleted;
      }
      if (action.payload.searchQuery !== undefined) {
        state.searchQuery = action.payload.searchQuery;
      }
    },
    clearSelectedProduct: (state) => {
      state.selectedProduct = null;
      state.activeProductId = null;
    },
    resetProductState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(productApi.endpoints.getAdminProducts.matchPending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addMatcher(
        productApi.endpoints.getAdminProducts.matchFulfilled,
        (state, action) => {
          state.loading = false;
          state.products = action.payload;
        }
      )
      .addMatcher(
        productApi.endpoints.getAdminProducts.matchRejected,
        (state, action) => {
          state.loading = false;
          state.error = action.error.message ?? "Failed to fetch products";
        }
      )
      .addMatcher(
        productApi.endpoints.getAdminProductById.matchFulfilled,
        (state, action) => {
          state.selectedProduct = action.payload;
          state.activeProductId = action.payload.id;
        }
      )
      .addMatcher(
        productApi.endpoints.createAdminProduct.matchFulfilled,
        (state, action) => {
          state.products.unshift(action.payload);
          state.selectedProduct = action.payload;
        }
      )
      .addMatcher(
        productApi.endpoints.updateAdminProduct.matchFulfilled,
        (state, action) => {
          const idx = state.products.findIndex((p) => p.id === action.payload.id);
          if (idx >= 0) state.products[idx] = action.payload;
          if (state.selectedProduct?.id === action.payload.id) {
            state.selectedProduct = action.payload;
          }
        }
      )
      .addMatcher(
        productApi.endpoints.deleteAdminProduct.matchFulfilled,
        (state, action) => {
          const deletedAt = new Date().toISOString();
          const target = state.products.find((p) => p.id === action.payload.id);
          if (target) {
            if (state.includeDeleted) {
              target.deletedAt = deletedAt;
            } else {
              state.products = state.products.filter((p) => p.id !== action.payload.id);
            }
          }
          if (state.selectedProduct?.id === action.payload.id) {
            state.selectedProduct = state.includeDeleted
              ? { ...state.selectedProduct, deletedAt }
              : null;
          }
        }
      )
      .addMatcher(
        productApi.endpoints.restoreAdminProduct.matchFulfilled,
        (state, action) => {
          const idx = state.products.findIndex((p) => p.id === action.payload.id);
          if (idx >= 0) state.products[idx] = action.payload;
          else state.products.unshift(action.payload);
          if (state.selectedProduct?.id === action.payload.id) {
            state.selectedProduct = action.payload;
          }
        }
      );
  },
});

export const {
  setProducts,
  setSelectedProduct,
  replaceProduct,
  markProductDeleted,
  setActiveProductId,
  setProductFilters,
  clearSelectedProduct,
  resetProductState,
} = productSlice.actions;

export default productSlice.reducer;

export const isProductDeleted = (product: Pick<AdminProduct, "deletedAt">): boolean =>
  Boolean(product.deletedAt);

export const getProductStockStatus = (
  product: Pick<AdminProduct, "numberInStock" | "deletedAt">,
  lowStockThreshold = 5
): ProductStockStatus => {
  if (product.deletedAt) return "archived";
  if (product.numberInStock <= 0) return "out_of_stock";
  if (product.numberInStock <= lowStockThreshold) return "low_stock";
  return "in_stock";
};

export const formatPriceFromKobo = (priceInKobo: number): string =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(priceInKobo / 100);

export const filterProducts = (
  products: AdminProduct[],
  options: { includeDeleted?: boolean; searchQuery?: string }
): AdminProduct[] => {
  const q = (options.searchQuery ?? "").trim().toLowerCase();
  return products.filter((product) => {
    if (!options.includeDeleted && product.deletedAt) return false;
    if (!q) return true;
    const matchesTitle = product.title.toLowerCase().includes(q);
    const matchesSku = product.sku.toLowerCase().includes(q);
    const matchesTag = product.tags.some((t) => t.tagName.toLowerCase().includes(q));
    return matchesTitle || matchesSku || matchesTag;
  });
};
