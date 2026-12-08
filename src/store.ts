import AsyncStorage from "@react-native-async-storage/async-storage";
import { createLandlordStore } from "@croonster/landlord-store";
import { FLUSH, PAUSE, PERSIST, persistReducer, persistStore, PURGE, REGISTER, REHYDRATE } from "redux-persist";
import { getAccessToken } from "./auth/session";

export const store = createLandlordStore(
  { baseUrl: process.env.EXPO_PUBLIC_API_URL!, getAccessToken },
  {
    // Only UI choices are saved on the device. Financial data stays on the server and
    // in memory, so nothing sensitive sits unencrypted in AsyncStorage.
    wrapReducer: (reducer) => persistReducer({ key: "root", storage: AsyncStorage, whitelist: ["ui"] }, reducer),
    serializableIgnoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
  },
);

export const persistor = persistStore(store);
