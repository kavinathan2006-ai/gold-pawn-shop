import { useContext } from "react";
import { PawnContext } from "../context/PawnContextObject";

function Navbar() {
  const { currentUser, logout } = useContext(PawnContext);
  return (
    <nav
      style={{
        backgroundColor: "#b8860b",
        color: "white",
        height: "60px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 25px",
        fontSize: "22px",
        fontWeight: "bold",
      }}
    >
      <div>🪙 Gold Pawn Shop</div>

      <div style={{ fontSize: "16px", display: "flex", alignItems: "center", gap: "16px" }}>
        <span>Welcome {currentUser?.name || "User"}</span>
        <button type="button" onClick={logout} style={{ border: "1px solid rgba(255,255,255,.7)", borderRadius: "6px", padding: "5px 10px", background: "transparent", color: "white", cursor: "pointer" }}>Sign out</button>
      </div>
    </nav>
  );
}

export default Navbar;
