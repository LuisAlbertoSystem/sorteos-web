import { createContext, useContext } from "react";

export const NotitaCtx = createContext(() => {});
export const useNotita = () => useContext(NotitaCtx);
