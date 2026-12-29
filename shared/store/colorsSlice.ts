import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { colorApi } from "../service/color.services";
import type { AdminColor } from "@/types/color.types";

interface ColorState {
  colors: AdminColor[];
  selectedColor: AdminColor | null;
  selectedColorIds: string[];
  searchQuery: string;
  loading: boolean;
  error: string | null;
}

const initialState: ColorState = {
  colors: [],
  selectedColor: null,
  selectedColorIds: [],
  searchQuery: "",
  loading: false,
  error: null,
};

export const colorSlice = createSlice({
  name: "color",
  initialState,
  reducers: {
    setColors: (state, action: PayloadAction<AdminColor[]>) => {
      state.colors = action.payload;
    },
    setSelectedColor: (state, action: PayloadAction<AdminColor | null>) => {
      state.selectedColor = action.payload;
    },
    toggleColorSelection: (state, action: PayloadAction<string>) => {
      const id = action.payload;
      if (state.selectedColorIds.includes(id)) {
        state.selectedColorIds = state.selectedColorIds.filter((item) => item !== id);
      } else {
        state.selectedColorIds.push(id);
      }
    },
    setSelectedColorIds: (state, action: PayloadAction<string[]>) => {
      state.selectedColorIds = action.payload;
    },
    clearSelectedColors: (state) => {
      state.selectedColorIds = [];
      state.selectedColor = null;
    },
    setColorSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    resetColorState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(colorApi.endpoints.getAdminColors.matchPending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addMatcher(colorApi.endpoints.getAdminColors.matchFulfilled, (state, action) => {
        state.loading = false;
        state.colors = action.payload;
      })
      .addMatcher(colorApi.endpoints.getAdminColors.matchRejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? "Failed to fetch colors";
      })
      .addMatcher(colorApi.endpoints.getAdminColorById.matchFulfilled, (state, action) => {
        state.selectedColor = action.payload;
      })
      .addMatcher(colorApi.endpoints.createAdminColor.matchFulfilled, (state, action) => {
        state.colors.unshift(action.payload);
        state.selectedColor = action.payload;
      })
      .addMatcher(colorApi.endpoints.updateAdminColor.matchFulfilled, (state, action) => {
        const idx = state.colors.findIndex((c) => c.id === action.payload.id);
        if (idx >= 0) state.colors[idx] = action.payload;
        if (state.selectedColor?.id === action.payload.id) {
          state.selectedColor = action.payload;
        }
      });
  },
});

export const {
  setColors,
  setSelectedColor,
  toggleColorSelection,
  setSelectedColorIds,
  clearSelectedColors,
  setColorSearchQuery,
  resetColorState,
} = colorSlice.actions;

export default colorSlice.reducer;

export const getColorVariationPayload = (
  colors: AdminColor[],
  selectedColorIds: string[]
): { color: boolean; colorValues: string[]; colorIds: string[] } => {
  const matched = colors.filter((c) => selectedColorIds.includes(c.id));
  return {
    color: matched.length > 0,
    colorValues: matched.map((c) => c.hex),
    colorIds: matched.map((c) => c.id),
  };
};
