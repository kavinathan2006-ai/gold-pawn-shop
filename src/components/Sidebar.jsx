import { Link, useLocation } from "react-router-dom";

function Sidebar() {
  const location = useLocation();

  const menuStyle = (path) => ({
    display: "block",
    padding: "15px 20px",
    color: "white",
    textDecoration: "none",
    backgroundColor:
      location.pathname === path ? "#1abc9c" : "transparent",
    borderBottom: "1px solid #3f5873",
    fontWeight: location.pathname === path ? "bold" : "normal",
  });

  return (
    <div
      style={{
        width: "220px",
        minHeight: "100vh",
        backgroundColor: "#2c3e50",
      }}
    >
      <Link to="/" style={menuStyle("/")}>
        🏠 Dashboard
      </Link>

      <Link to="/gold" style={menuStyle("/gold")}>
        🪙 Gold Loan
      </Link>

      <Link to="/silver" style={menuStyle("/silver")}>
        🥈 Silver Loan
      </Link>

      <Link to="/customers" style={menuStyle("/customers")}>
        👤 Customers
      </Link>

      <Link to="/reports" style={menuStyle("/reports")}>
        📊 Reports
      </Link>

      <Link to="/settings" style={menuStyle("/settings")}>
        ⚙️ Settings
      </Link>
    </div>
  );
}

export default Sidebar;