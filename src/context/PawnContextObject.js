import { createContext } from "react";

// The raw context lives here, separate from PawnContext.jsx, so that
// PawnContext.jsx only exports the PawnProvider component. Mixing a
// component export with a non-component export (like this context object)
// in the same file breaks React Fast Refresh, which is what the
// react-refresh/only-export-components lint rule was flagging.
export const PawnContext = createContext();