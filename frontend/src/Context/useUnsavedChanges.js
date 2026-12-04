import { createContext, useContext } from "react";

export const UnsavedChangesContext = createContext({
  hasUnsavedChanges: false,
  setHasUnsavedChanges: () => {},
});

export function useUnsavedChanges() {
  return useContext(UnsavedChangesContext);
}
