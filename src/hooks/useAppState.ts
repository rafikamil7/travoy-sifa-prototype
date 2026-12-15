import { useSyncExternalStore } from "react";
import { store } from "../features/store";
export function useAppState() {
  return useSyncExternalStore(store.subscribe, store.getSnapshot);
}
