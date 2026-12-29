import {
  combineReducers,
  configureStore,
  type UnknownAction,
} from "@reduxjs/toolkit";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  persistReducer,
  persistStore,
  type Storage,
} from "redux-persist";
import createWebStorage from "redux-persist/es/storage/createWebStorage";
import { apiSlice } from "@/utils/apiSlice";
import authReducer from "./authSlice";
import productReducer from "./productSlice";
import colorReducer from "./colorsSlice"
import collectionReducer from "./collectionSlice";

const RESET_STORE = "store/resetAll";

export const resetStoreAction = (): UnknownAction => ({
  type: RESET_STORE,
});

const createNoopStorage = (): Storage => ({
  getItem(_key: string): Promise<string | null> {
    return Promise.resolve(null);
  },
  setItem(_key: string, _value: string): Promise<void> {
    return Promise.resolve();
  },
  removeItem(_key: string): Promise<void> {
    return Promise.resolve();
  },
});

const storage: Storage =
  typeof window !== "undefined"
    ? createWebStorage("local")
    : createNoopStorage();

const appReducer = combineReducers({
  [apiSlice.reducerPath]: apiSlice.reducer,
  auth: authReducer,
  product: productReducer,
  color: colorReducer,
  collection: collectionReducer,
});

const rootReducer = (
  state: ReturnType<typeof appReducer> | undefined,
  action: UnknownAction
) => {
  if (action.type === RESET_STORE) {
    // Reset all slice states back to their initialState
    return appReducer(undefined, action);
  }
  return appReducer(state, action);
};

const persistConfig = {
  key: "fasco-root-v1",
  storage,
  whitelist: ["auth", "product", "color", "collection"],
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(apiSlice.middleware),
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
