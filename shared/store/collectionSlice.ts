import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { collectionApi } from "@/shared/service/collection.services";
import type { AdminCollection, AdminCollectionTheme } from "@/types/collection.types";

interface CollectionState {
  collections: AdminCollection[];
  themes: AdminCollectionTheme[];
  selectedCollection: AdminCollection | null;
  searchQuery: string;
  includeDeleted: boolean;
  loading: boolean;
  error: string | null;
}

const initialState: CollectionState = {
  collections: [],
  themes: [],
  selectedCollection: null,
  searchQuery: "",
  includeDeleted: false,
  loading: false,
  error: null,
};

export const collectionSlice = createSlice({
  name: "collection",
  initialState,
  reducers: {
    setSelectedCollection: (state, action: PayloadAction<AdminCollection | null>) => {
      state.selectedCollection = action.payload;
    },
    setCollectionSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setCollectionsIncludeDeleted: (state, action: PayloadAction<boolean>) => {
      state.includeDeleted = action.payload;
    },
    resetCollectionState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(collectionApi.endpoints.getAdminCollections.matchPending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addMatcher(collectionApi.endpoints.getAdminCollections.matchFulfilled, (state, action) => {
        state.loading = false;
        state.collections = action.payload;
      })
      .addMatcher(collectionApi.endpoints.getAdminCollections.matchRejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Could not load collections.";
      })
      .addMatcher(collectionApi.endpoints.getAdminCollectionThemes.matchFulfilled, (state, action) => {
        state.themes = action.payload;
      })
      .addMatcher(collectionApi.endpoints.getAdminCollectionById.matchFulfilled, (state, action) => {
        state.selectedCollection = action.payload;
      })
      .addMatcher(collectionApi.endpoints.createAdminCollection.matchFulfilled, (state, action) => {
        state.collections.unshift(action.payload);
      })
      .addMatcher(collectionApi.endpoints.updateAdminCollection.matchFulfilled, (state, action) => {
        const index = state.collections.findIndex(({ id }) => id === action.payload.id);
        if (index >= 0) state.collections[index] = action.payload;
        if (state.selectedCollection?.id === action.payload.id) state.selectedCollection = action.payload;
      })
      .addMatcher(collectionApi.endpoints.deleteAdminCollection.matchFulfilled, (state, action) => {
        state.collections = state.collections.filter(({ id }) => id !== action.payload.id);
        if (state.selectedCollection?.id === action.payload.id) state.selectedCollection = null;
      })
      .addMatcher(collectionApi.endpoints.createAdminCollectionTheme.matchFulfilled, (state, action) => {
        state.themes.unshift(action.payload);
      })
      .addMatcher(collectionApi.endpoints.deleteAdminCollectionTheme.matchFulfilled, (state, action) => {
        state.themes = state.themes.filter(({ id }) => id !== action.payload.id);
      });
  },
});

export const {
  setSelectedCollection,
  setCollectionSearchQuery,
  setCollectionsIncludeDeleted,
  resetCollectionState,
} = collectionSlice.actions;

export default collectionSlice.reducer;
