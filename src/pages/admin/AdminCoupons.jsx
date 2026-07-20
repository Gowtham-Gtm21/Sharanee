import { useEffect, useState } from "react";
import { couponApi } from "../../api/endpoints";
import { useToast } from "../../context/ToastContext";

export default function AdminCoupons() {
  const toast = useToast();
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({
    code: "", discountType: "Percentage", discountValue: "",
    minimumOrderAmount: "", expiryDate: "",
  });
  const [busy, setBusy] = useState(false);

  const load = () => couponApi.list().then((r) => setCoupons(r.data.coupons || [])).catch(() => {});
  useEffect(() => { load(); }, []);

  const f = (k) => ({ value: form[k], onChange: (e) => setForm({ ...form, [k]: e.target.value }) });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await couponApi.create(form);
      toast.success("Coupon created.");
      setForm({ code: "", discountType: "Percentage", discountValue: "", minimumOrderAmount: "", expiryDate: "" });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not create coupon.");
    } finally { setBusy(false); }
  };

  return (
    <>
      <h1>Coupons</h1>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 24, alignItems: "start" }}>
        <form onSubmit={save} className="order-card">
          <h3 style={{ fontSize: "1.3rem" }}>Create Coupon</h3>
          <div className="field"><label>Code</label><input required {...f("code")} placeholder="SHARANEE10" style={{ textTransform: "uppercase" }} /></div>
          <div className="field">
            <label>Discount Type</label>
            <select {...f("discountType")}><option>Percentage</option><option>Flat</option></select>
          </div>
          <div className="field"><label>Discount Value</label><input type="number" required {...f("discountValue")} /></div>
          <div className="field"><label>Minimum Order (Rs.)</label><input type="number" {...f("minimumOrderAmount")} /></div>
          <div className="field"><label>Expiry Date</label><input type="date" required {...f("expiryDate")} /></div>
          <button className="btn btn-gold" disabled={busy}>{busy ? "Saving…" : "Create Coupon"}</button>
        </form>

        <table className="admin-table">
          <thead><tr><th>Code</th><th>Type</th><th>Value</th><th>Min Order</th><th>Expires</th><th>Active</th></tr></thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c._id}>
                <td><b>{c.code}</b></td>
                <td>{c.discountType}</td>
                <td>{c.discountType === "Percentage" ? `${c.discountValue}%` : `Rs. ${c.discountValue}`}</td>
                <td>Rs. {c.minimumOrderAmount}</td>
                <td>{new Date(c.expiryDate).toLocaleDateString("en-IN")}</td>
                <td><span className="tag">{c.isActive ? "Yes" : "No"}</span></td>
              </tr>
            ))}
            {coupons.length === 0 && <tr><td colSpan="6" style={{ color: "var(--muted)" }}>No coupons yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
