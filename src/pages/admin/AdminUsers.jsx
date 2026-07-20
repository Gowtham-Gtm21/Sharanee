import { useEffect, useState } from "react";
import { adminApi } from "../../api/endpoints";
import { useToast } from "../../context/ToastContext";

export default function AdminUsers() {
  const toast = useToast();
  const [users, setUsers] = useState([]);

  const load = () => adminApi.users().then((r) => setUsers(r.data.users || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    if (!confirm("Delete this customer?")) return;
    try { await adminApi.deleteUser(id); toast.success("Customer deleted."); load(); }
    catch { toast.error("Could not delete."); }
  };

  const makeAdmin = async (id, role) => {
    try { await adminApi.updateUser(id, { role: role === "admin" ? "customer" : "admin" }); toast.success("Role updated."); load(); }
    catch { toast.error("Could not update role."); }
  };

  return (
    <>
      <h1>Customers</h1>
      <table className="admin-table">
        <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th></th></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td>{u.fullName}</td>
              <td>{u.email}</td>
              <td>{u.phone || "—"}</td>
              <td><span className="tag">{u.role}</span></td>
              <td style={{ whiteSpace: "nowrap" }}>
                <button className="mini-btn" onClick={() => makeAdmin(u._id, u.role)}>
                  {u.role === "admin" ? "Make User" : "Make Admin"}
                </button>
                <button className="mini-btn danger" onClick={() => remove(u._id)}>Delete</button>
              </td>
            </tr>
          ))}
          {users.length === 0 && <tr><td colSpan="5" style={{ color: "var(--muted)" }}>No customers yet.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
