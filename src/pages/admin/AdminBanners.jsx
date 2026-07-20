import { useEffect, useState } from "react";
import { bannerApi } from "../../api/endpoints";
import { imageUrl } from "../../api/client";
import { useToast } from "../../context/ToastContext";

export default function AdminBanners() {
  const toast = useToast();
  const [banners, setBanners] = useState([]);
  const [form, setForm] = useState({
    title: "", subtitle: "", image: "", buttonText: "Shop Now", buttonLink: "/shop",
  });
  const [busy, setBusy] = useState(false);

  const load = () => bannerApi.all().then((r) => setBanners(r.data.banners || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const f = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await bannerApi.create(form);
      toast.success("Banner created.");
      setForm({ title: "", subtitle: "", image: "", buttonText: "Shop Now", buttonLink: "/shop" });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not create banner.");
    } finally { setBusy(false); }
  };

  const remove = async (id) => {
    if (!confirm("Delete this banner?")) return;
    try { await bannerApi.remove(id); toast.success("Banner deleted."); load(); }
    catch { toast.error("Could not delete."); }
  };

  return (
    <>
      <h1>Banners</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 24, alignItems: "start" }}>
        <form onSubmit={save} className="order-card">
          <h3 style={{ fontSize: "1.3rem" }}>Add Banner</h3>
          <div className="field"><label>Title</label><input required {...f("title")} /></div>
          <div className="field"><label>Subtitle</label><input {...f("subtitle")} /></div>
          <div className="field"><label>Image URL</label><input required {...f("image")} placeholder="https://…" /></div>
          <div className="form-2col">
            <div className="field"><label>Button Text</label><input {...f("buttonText")} /></div>
            <div className="field"><label>Button Link</label><input {...f("buttonLink")} /></div>
          </div>
          <button className="btn btn-gold" disabled={busy}>{busy ? "Saving…" : "Add Banner"}</button>
        </form>

        <table className="admin-table">
          <thead><tr><th>Image</th><th>Title</th><th>Active</th><th></th></tr></thead>
          <tbody>
            {banners.map((b) => (
              <tr key={b._id}>
                <td><img src={b.image?.startsWith("http") ? b.image : imageUrl(b.image)} alt="" style={{ width: 80, height: 44 }} /></td>
                <td>{b.title}<br /><small style={{ color: "var(--muted)" }}>{b.subtitle}</small></td>
                <td><span className="tag">{b.isActive ? "Yes" : "No"}</span></td>
                <td><button className="mini-btn danger" onClick={() => remove(b._id)}>Delete</button></td>
              </tr>
            ))}
            {banners.length === 0 && <tr><td colSpan="4" style={{ color: "var(--muted)" }}>No banners yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
