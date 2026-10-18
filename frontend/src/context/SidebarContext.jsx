import { createContext, useContext } from 'react';

export const SidebarContext = createContext({ open: true, setOpen: () => {} });

export function useSidebar() {
  return useContext(SidebarContext);
}
