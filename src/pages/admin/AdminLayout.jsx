import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AdminLayout({ children }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const nav = [
    { to: "/admin", label: "Dashboard", end: true },
    { to: "/admin/products", label: "Products" },
    { to: "/admin/orders", label: "Orders" },
    { to: "/admin/users", label: "Customers" },
    { to: "/admin/categories", label: "Categories" },
    { to: "/admin/coupons", label: "Coupons" },
    { to: "/admin/banners", label: "Banners" },
  ];

  return (
    <div className="admin">
      <aside className="admin-side">
        <div className="logo">
          <img src="/logo.png" alt="Sharanee" />
          <b>ADMIN</b>
        </div>
        <nav className="admin-nav">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end}>{n.label}</NavLink>
          ))}
          <NavLink to="/">← View Store</NavLink>
        </nav>
        <button className="out" onClick={() => { logout(); navigate("/login"); }}>Logout</button>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
