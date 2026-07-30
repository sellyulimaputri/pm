import { NavLink } from "react-router-dom";

export default function Sidebar() {
  const menuStyle = ({ isActive }: { isActive: boolean }) => ({
    display: "block",
    padding: "14px 20px",
    textDecoration: "none",
    color: isActive ? "#fff" : "#d1d5db",
    background: isActive ? "#2563eb" : "transparent",
    borderRadius: "8px",
    marginBottom: "8px",
    fontWeight: 500,
    transition: ".3s",
  });

  return (
    <aside
      style={{
        width: "250px",
        background: "#1f2937",
        color: "#fff",
        minHeight: "calc(100vh - 70px)",
        padding: "25px 15px",
      }}
    >
      <div
        style={{
          marginBottom: 30,
        }}
      >
        <h3
          style={{
            margin: 0,
          }}
        >
          Menu
        </h3>
      </div>

      <nav>
        <NavLink
          to="/dashboard"
          style={menuStyle}
        >
          📊 Dashboard
        </NavLink>

        <NavLink
          to="/clients"
          style={menuStyle}
        >
          👥 Clients
        </NavLink>

        <NavLink
          to="/projects"
          style={menuStyle}
        >
          📁 Projects
        </NavLink>

        <NavLink
          to="/notifications"
          style={menuStyle}
        >
          🔔 Notifications
        </NavLink>
      </nav>
    </aside>
  );
}