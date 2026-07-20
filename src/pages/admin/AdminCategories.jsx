import { useEffect, useState } from "react";
import { categoryApi } from "../../api/endpoints";
import { imageUrl } from "../../api/client";
import { useToast } from "../../context/ToastContext";

export default function AdminCategories() {
  const toast = useToast();
  const [cats, setCats] = useState([]);
  const [form, setForm] = useState({ categoryName: "", categoryImage: "", description: "" });
  const [busy, setBusy] = useState(false);

  const load = () => categoryApi.list().then((r) => setCats(r.data.categories || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const f = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await categoryApi.create(form);
      toast.success("Category added.");
      setForm({ categoryName: "", categoryImage: "", description: "" });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add category.");
    } finally { setBusy(false); }
  };

  return (
    <>
      <h1>Categories</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 24, alignItems: "start" }}>
        <form onSubmit={save} className="order-card">
          <h3 style={{ fontSize: "1.3rem" }}>Add Category</h3>
          <div className="field"><label>Name</label><input required {...f("categoryName")} /></div>
          <div className="field"><label>Image URL</label><input {...f("categoryImage")} placeholder="https://…" /></div>
          <div className="field"><label>Description</label><textarea rows="2" {...f("description")} /></div>
          <button className="btn btn-gold" disabled={busy}>{busy ? "Saving…" : "Add Category"}</button>
        </form>

        <table className="admin-table">
          <thead><tr><th>Image</th><th>Name</th><th>Description</th></tr></thead>
          <tbody>
            {cats.map((c) => (
              <tr key={c._id}>
                <td><img src={c.categoryImage ? imageUrl(c.categoryImage) : "https://placehold.co/44x56/efe6d5/3f2317?text=S"} alt="" /></td>
                <td>{c.categoryName}</td>
                <td style={{ color: "var(--muted)" }}>{c.description || "—"}</td>
              </tr>
            ))}
            {cats.length === 0 && <tr><td colSpan="3" style={{ color: "var(--muted)" }}>No categories yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
