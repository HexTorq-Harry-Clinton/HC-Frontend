"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch, currentUserId, unwrap } from "@/lib/api";
import "../account-pages.css";

const GARMENTS = [
  {
    key: "shirt", title: "Shirt", image: "/measurements/shirt.jpg",
    fields: [["shirt_body_length", "Body Length"], ["shirt_shoulder", "Shoulder"], ["shirt_sleeve_length", "Sleeve Length"], ["shirt_arm_loose", "Arm Loose"], ["shirt_chest", "Chest"], ["shirt_waist", "Waist"], ["shirt_hip", "Hip"], ["shirt_collar", "Collar"], ["shirt_cuff", "Cuff"]],
  },
  {
    key: "trouser", title: "Trouser", image: "/measurements/trouser.jpg",
    fields: [["trouser_full_length", "Full Length"], ["trouser_inseam", "Inseam"], ["trouser_fly", "Fly"], ["trouser_u_round", "U Round"], ["trouser_waist", "Waist"], ["trouser_hip", "Hip"], ["trouser_thigh", "Thigh"], ["trouser_knee", "Knee"], ["trouser_bottom", "Bottom"]],
  },
  {
    key: "coat", title: "Coat", image: "/measurements/coat.jpg",
    fields: [["coat_length", "Coat Length"], ["coat_shoulder", "Shoulder"], ["coat_sleeve_length", "Sleeve Length"], ["coat_chest", "Chest"], ["coat_waist", "Waist"], ["coat_hip", "Hip"], ["coat_bicep", "Bicep"], ["coat_cuff_opening", "Cuff Opening"], ["coat_across_back", "Across Back"]],
  },
  {
    key: "waistcoat", title: "Waistcoat", image: "/measurements/waistcoat.jpg",
    fields: [["waistcoat_front_length", "Front Length"], ["waistcoat_back_length", "Back Length"], ["waistcoat_shoulder", "Shoulder"], ["waistcoat_chest", "Chest"], ["waistcoat_waist", "Waist"], ["waistcoat_hip", "Hip"], ["waistcoat_armhole", "Armhole"], ["waistcoat_neck_depth", "Neck Depth"], ["waistcoat_across_back", "Across Back"]],
  },
];
const MEASUREMENT_KEYS = GARMENTS.flatMap((garment) => garment.fields.map(([key]) => key));
const EMPTY = { unit: "inches", notes: "" };

function convertedValue(value, from, to) {
  if (value === "" || value === null || value === undefined) return "";
  const number = Number(value);
  if (!Number.isFinite(number)) return value;
  const result = from === "inches" && to === "cm" ? number * 2.54 : number / 2.54;
  return String(Math.round(result * 100) / 100);
}

export default function MeasurementsPage() {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const unitLabel = form.unit === "cm" ? "cm" : "in";

  useEffect(() => {
    const userId = currentUserId();
    if (!userId) { router.replace("/login"); return; }
    apiFetch(`/Measurements?user_id=${encodeURIComponent(userId)}`)
      .then(unwrap)
      .then((rows) => { if (Array.isArray(rows) && rows[0]) setForm((current) => ({ ...current, ...rows[0], unit: rows[0].unit === "cm" ? "cm" : "inches" })); })
      .catch(() => setMessage("Could not load measurements."))
      .finally(() => setLoading(false));
  }, [router]);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const changeUnit = (unit) => setForm((current) => {
    if (unit === current.unit) return current;
    const next = { ...current, unit };
    MEASUREMENT_KEYS.forEach((key) => { next[key] = convertedValue(current[key], current.unit, unit); });
    return next;
  });
  const save = async (event) => {
    event.preventDefault();
    setSaving(true); setMessage("");
    try {
      await apiFetch("/Measurements", { method: "POST", body: { ...form, user_id: currentUserId(), rcu: "WEBSITE", luu: "WEBSITE" } });
      setMessage("Measurements saved successfully.");
    } catch (error) { setMessage(error.message || "Could not save measurements."); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="account-page text-center py-16">Loading measurements...</div>;
  return <main className="measurement-page">
    <div className="measurement-heading"><div><p className="measurement-crumb">My profile <span>/</span> My measurements</p><h1>My Measurements</h1></div><div className="unit-switch" role="group" aria-label="Measurement unit"><button type="button" className={form.unit === "inches" ? "active" : ""} onClick={() => changeUnit("inches")}>Inches</button><button type="button" className={form.unit === "cm" ? "active" : ""} onClick={() => changeUnit("cm")}>cm</button></div></div>
    <p className="measurement-intro">Enter your garment measurements below. Changing the unit instantly converts every value; review and save when ready.</p>
    {message && <div className="account-alert account-alert-success">{message}</div>}
    <form onSubmit={save}>
      <div className="garment-grid">
        {GARMENTS.map((garment) => <section className="garment-card" key={garment.key}>
          <div className="garment-banner" style={{ backgroundImage: `url(${garment.image})` }}><h2>{garment.title}</h2></div>
          <div className="garment-fields">{garment.fields.map(([key, label], index) => <div className={`garment-field ${index > 0 && index % 3 === 0 ? "row-start" : ""}`} key={key}><label htmlFor={key}>{label}</label><div className="measurement-input"><input id={key} type="number" min="0" max="200" step="0.01" inputMode="decimal" value={form[key] || ""} onChange={set(key)} placeholder="—" /><span>{unitLabel}</span></div></div>)}</div>
        </section>)}
      </div>
      <label className="measurement-notes"><span>Notes for our tailoring team (optional)</span><textarea value={form.notes || ""} onChange={set("notes")} rows={3} placeholder="Fit preferences, alterations, or other requirements" /></label>
      <div className="measurement-actions"><p>Values are saved in the selected unit.</p><button type="submit" disabled={saving}>{saving ? "Saving..." : "Save Measurements"}</button></div>
    </form>
    <style jsx>{`
      .measurement-page{max-width:1500px;margin:0 auto;padding:42px 28px 72px;background:#f9f7f2;color:#151310}.measurement-heading{display:flex;justify-content:space-between;gap:24px;align-items:end}.measurement-crumb{margin:0 0 20px;color:#9a7538;font-size:15px}.measurement-crumb span{color:#5f574c;margin:0 12px}.measurement-heading h1{margin:0;font-family:var(--font-mainlux),Georgia,serif;font-size:clamp(42px,5vw,70px);font-weight:400;line-height:.95}.measurement-intro{margin:18px 0 28px;color:#625c52;font-size:14px}.unit-switch{display:flex;width:272px;border:1px solid #a8803d;border-radius:3px;overflow:hidden}.unit-switch button{flex:1;border:0;background:transparent;padding:11px 18px;color:#17130e;font:400 25px var(--font-mainlux),Georgia,serif;cursor:pointer}.unit-switch button.active{background:#211e19;color:#fff9ed}.garment-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:30px}.garment-card{overflow:hidden;border:1px solid #a77d37;background:#fffdf8}.garment-banner{height:280px;background-size:cover;background-position:center;position:relative;display:flex;align-items:center;padding:40px}.garment-banner:before{position:absolute;inset:0;background:linear-gradient(90deg,rgba(0,0,0,.25),transparent 75%);content:""}.garment-banner h2{position:relative;margin:0;color:#fff9ed;font:400 clamp(44px,5vw,75px) var(--font-mainlux),Georgia,serif}.garment-fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));padding:10px 18px}.garment-field{min-width:0;padding:22px 26px;border-bottom:1px solid #a77d37}.garment-field:nth-last-child(-n+3){border-bottom:0}.garment-field label{display:block;margin-bottom:8px;color:#181512;font-size:12px;font-weight:700;letter-spacing:.03em;text-transform:uppercase}.measurement-input{display:flex;align-items:center;gap:5px}.measurement-input input{min-width:0;width:100%;border:0;border-bottom:1px solid transparent;outline:0;background:transparent;color:#171310;font:400 clamp(26px,3vw,45px) var(--font-mainlux),Georgia,serif}.measurement-input input:focus{border-bottom-color:#a77d37}.measurement-input span{font:400 25px var(--font-mainlux),Georgia,serif;white-space:nowrap}.measurement-notes{display:block;margin-top:30px}.measurement-notes span{display:block;margin-bottom:8px;font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}.measurement-notes textarea{box-sizing:border-box;width:100%;resize:vertical;border:1px solid #b9a177;background:#fffdf8;padding:14px;font:14px inherit}.measurement-actions{display:flex;align-items:center;justify-content:space-between;gap:20px;margin-top:22px}.measurement-actions p{margin:0;color:#625c52;font-size:13px}.measurement-actions button{border:1px solid #9c7435;background:#221f1b;padding:13px 28px;color:#fff;font-weight:700;letter-spacing:.05em;text-transform:uppercase}.measurement-actions button:disabled{opacity:.6}@media(max-width:850px){.garment-grid{grid-template-columns:1fr}.garment-banner{height:230px}.garment-fields{padding:8px}.garment-field{padding:18px 13px}.measurement-heading{align-items:flex-start;flex-direction:column}.unit-switch{width:100%}}@media(max-width:480px){.measurement-page{padding:30px 14px 50px}.garment-banner{height:185px;padding:25px}.garment-fields{grid-template-columns:repeat(2,minmax(0,1fr))}.garment-field:nth-last-child(-n+3){border-bottom:1px solid #a77d37}.garment-field:nth-last-child(-n+2){border-bottom:0}.measurement-input input{font-size:29px}.measurement-input span{font-size:19px}.measurement-actions{align-items:stretch;flex-direction:column}.measurement-actions button{width:100%}}
    `}</style>
  </main>;
}
