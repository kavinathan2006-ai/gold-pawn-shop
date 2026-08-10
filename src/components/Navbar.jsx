function Navbar() {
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

      <div style={{ fontSize: "16px" }}>
        Welcome Admin
      </div>
    </nav>
  );
}

export default Navbar;