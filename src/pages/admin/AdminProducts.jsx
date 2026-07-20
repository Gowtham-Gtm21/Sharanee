import { useEffect, useState } from "react";
import { productApi, categoryApi } from "../../api/endpoints";
import { imageUrl } from "../../api/client";
import { useToast } from "../../context/ToastContext";

const EMPTY = {
  productName: "", description: "", category: "", price: "", discountPrice: "",
  stock: "", fabric: "", color: "", occasion: "", size: "", featured: false,
};

export default function AdminProducts() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [cats, setCats] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);

  const load = () => productApi.list().then((r) => setProducts(r.data.products || [])).catch(() => {});
  useEffect(() => {
    load();
    categoryApi.list().then((r) => setCats(r.data.categories || [])).catch(() => {});
  }, []);

  const f = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  const openNew = () => { setForm(EMPTY); setEditing(null); setFiles([]); setOpen(true); };
  const openEdit = (p) => {
    setForm({
      productName: p.productName || "", description: p.description || "",
      category: p.category?._id || p.category || "", price: p.price || "",
      discountPrice: p.discountPrice || "", stock: p.stock || "",
      fabric: p.fabric || "", color: p.color || "", occasion: p.occasion || "",
      size: (p.size || []).join(", "), featured: !!p.featured,
    });
    setEditing(p._id); setFiles([]); setOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === "size") {
          v.split(",").map((s) => s.trim()).filter(Boolean).forEach((s) => fd.append("size", s));
        } else {
          fd.append(k, v);
        }
      });
      files.forEach((file) => fd.append("images", file));

      if (editing) { await productApi.update(editing, fd); toast.success("Product updated."); }
      else { await productApi.create(fd); toast.success("Product created."); }
      setOpen(false); load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save product.");
    } finally { setBusy(false); }
  };

  const remove = async (id) => {
    if (!confirm("Delete this product?")) return;
    try { await productApi.remove(id); toast.success("Product deleted."); load(); }
    catch { toast.error("Could not delete."); }
  };

  return (
    <>
      <div className="admin-toolbar">
        <h1 style={{ margin: 0 }}>Products</h1>
        <button className="btn btn-gold" onClick={openNew}>+ Add Product</button>
      </div>

      <table className="admin-table">
        <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th></tr></thead>
        <tbody>
          {products.map((p) => (
            <tr key={p._id}>
              <td><img src={p.images?.[0] ? imageUrl(p.images[0]) : "https://placehold.co/44x56/efe6d5/3f2317?text=S"} alt="" /></td>
              <td>{p.productName}{p.featured && <span className="tag" style={{ marginLeft: 6 }}>Featured</span>}</td>
              <td>{p.category?.categoryName || "—"}</td>
              <td>Rs. {p.price?.toLocaleString("en-IN")}</td>
              <td>{p.stock}</td>
              <td><span className="tag">{p.stockStatus}</span></td>
              <td style={{ whiteSpace: "nowrap" }}>
                <button className="mini-btn" onClick={() => openEdit(p)}>Edit</button>
                <button className="mini-btn danger" onClick={() => remove(p._id)}>Delete</button>
              </td>
            </tr>
          ))}
          {products.length === 0 && <tr><td colSpan="7" style={{ color: "var(--muted)" }}>No products yet.</td></tr>}
        </tbody>
      </table>

      {open && (
        <div className="modal-back" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="modal">
            <h2>{editing ? "Edit" : "Add"} Product</h2>
            <form onSubmit={save}>
              <div className="field"><label>Product Name</label><input required {...f("productName")} /></div>
              <div className="field"><label>Description</label><textarea rows="3" {...f("description")} /></div>
              <div className="form-2col">
                <div className="field">
                  <label>Category</label>
                  <select required {...f("category")}>
                    <option value="">Select category</option>
                    {cats.map((c) => <option key={c._id} value={c._id}>{c.categoryName}</option>)}
                  </select>
                </div>
                <div className="field"><label>Occasion</label><input {...f("occasion")} /></div>
              </div>
              <div className="form-2col">
                <div className="field"><label>Price (Rs.)</label><input type="number" required {...f("price")} /></div>
                <div className="field"><label>Discount Price (Rs.)</label><input type="number" {...f("discountPrice")} /></div>
              </div>
              <div className="form-2col">
                <div className="field"><label>Stock</label><input type="number" required {...f("stock")} /></div>
                <div className="field"><label>Fabric</label><input {...f("fabric")} /></div>
              </div>
              <div className="form-2col">
                <div className="field"><label>Color</label><input {...f("color")} /></div>
                <div className="field"><label>Sizes (comma separated)</label><input {...f("size")} placeholder="S, M, L, XL" /></div>
              </div>
              <div className="field">
                <label>Images (up to 5)</label>
                <input type="file" accept="image/*" multiple onChange={(e) => setFiles([...e.target.files])} />
                {editing && <small style={{ color: "var(--muted)" }}>Leave empty to keep existing images.</small>}
              </div>
              <label className="filter-opt" style={{ marginBottom: 16 }}>
                <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
                Mark as Featured
              </label>
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn btn-gold" disabled={busy}>{busy ? "Saving…" : "Save Product"}</button>
                <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
