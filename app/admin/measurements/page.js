"use client";

import { useEffect, useState } from "react";
import { apiFetch, unwrap } from "@/lib/api";

const GARMENTS = [
  { key: "shirt", title: "Shirt", image: "/measurements/shirt.jpg", fields: [["shirt_body_length", "Body Length"], ["shirt_shoulder", "Shoulder"], ["shirt_sleeve_length", "Sleeve Length"], ["shirt_arm_loose", "Arm Loose"], ["shirt_chest", "Chest"], ["shirt_waist", "Waist"], ["shirt_hip", "Hip"], ["shirt_collar", "Collar"], ["shirt_cuff", "Cuff"]] },
  { key: "trouser", title: "Trouser", image: "/measurements/trouser.jpg", fields: [["trouser_full_length", "Full Length"], ["trouser_inseam", "Inseam"], ["trouser_fly", "Fly"], ["trouser_u_round", "U Round"], ["trouser_waist", "Waist"], ["trouser_hip", "Hip"], ["trouser_thigh", "Thigh"], ["trouser_knee", "Knee"], ["trouser_bottom", "Bottom"]] },
  { key: "coat", title: "Coat", image: "/measurements/coat.jpg", fields: [["coat_length", "Coat Length"], ["coat_shoulder", "Shoulder"], ["coat_sleeve_length", "Sleeve Length"], ["coat_chest", "Chest"], ["coat_waist", "Waist"], ["coat_hip", "Hip"], ["coat_bicep", "Bicep"], ["coat_cuff_opening", "Cuff Opening"], ["coat_across_back", "Across Back"]] },
  { key: "waistcoat", title: "Waistcoat", image: "/measurements/waistcoat.jpg", fields: [["waistcoat_front_length", "Front Length"], ["waistcoat_back_length", "Back Length"], ["waistcoat_shoulder", "Shoulder"], ["waistcoat_chest", "Chest"], ["waistcoat_waist", "Waist"], ["waistcoat_hip", "Hip"], ["waistcoat_armhole", "Armhole"], ["waistcoat_neck_depth", "Neck Depth"], ["waistcoat_across_back", "Across Back"]] },
];

function convertedValue(value, fromUnit, toUnit) {
  if (value === "" || value === null || value === undefined) return "—";
  const number = Number(value);
  if (!Number.isFinite(number) || fromUnit === toUnit) return value;
  const converted = fromUnit === "inches" ? number * 2.54 : number / 2.54;
  return String(Math.round(converted * 100) / 100);
}

function MeasurementPreview({ customer, onClose }) {
  const savedUnit = customer.unit === "cm" ? "cm" : "inches";
  const [displayUnit, setDisplayUnit] = useState(savedUnit);
  const unit = displayUnit === "cm" ? "cm" : "in";
  return <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-4 lg:p-8" onClick={onClose}>
    <section className="mx-auto max-w-[1500px] bg-[#f9f7f2] p-5 shadow-2xl lg:p-8" onClick={(event) => event.stopPropagation()}>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs uppercase tracking-[.18em] text-[#9a7538]">Customer measurement profile</p><h2 className="mt-1 font-display text-3xl font-normal text-neutral-950">{customer.guest_name || customer.full_name || "Customer"}</h2><p className="mt-1 text-sm text-neutral-500">{customer.email || "No email"} · Last updated {customer.lcm || customer.rcm ? new Date(customer.lcm || customer.rcm).toLocaleDateString("en-IN") : "—"}</p></div><button type="button" onClick={onClose} className="border border-[#9c7435] px-4 py-2 text-xs font-bold uppercase tracking-wider text-neutral-800">Close</button></div>
      <div className="mb-5 flex flex-wrap items-center gap-3"><div className="inline-flex overflow-hidden border border-[#a8803d]" role="group" aria-label="Display measurement unit"><button type="button" onClick={() => setDisplayUnit("inches")} className="px-7 py-2 font-display text-xl" style={{ backgroundColor: displayUnit === "inches" ? "#211e19" : "#fffdf8", color: displayUnit === "inches" ? "#fff9ed" : "#171310" }}>Inches</button><button type="button" onClick={() => setDisplayUnit("cm")} className="border-l border-[#a8803d] px-7 py-2 font-display text-xl" style={{ backgroundColor: displayUnit === "cm" ? "#211e19" : "#fffdf8", color: displayUnit === "cm" ? "#fff9ed" : "#171310" }}>cm</button></div><p className="text-xs text-neutral-500">Display only — saved values remain in {savedUnit === "cm" ? "centimetres" : "inches"}.</p></div>
      <div className="grid gap-5 lg:grid-cols-2">{GARMENTS.map((garment) => <section className="overflow-hidden border border-[#a77d37] bg-[#fffdf8]" key={garment.key}><div className="relative h-48 bg-cover bg-center p-7 md:h-56" style={{ backgroundImage: `url(${garment.image})` }}><div className="absolute inset-0 bg-gradient-to-r from-black/25 to-transparent" /><h3 className="relative font-display text-5xl font-normal text-[#fff9ed]">{garment.title}</h3></div><div className="grid grid-cols-3 px-3">{garment.fields.map(([key, label], index) => <div className={`min-w-0 border-b border-[#a77d37] px-3 py-4 ${index > 5 ? "border-b-0" : ""}`} key={key}><p className="mb-2 text-[10px] font-bold uppercase tracking-wide text-neutral-800">{label}</p><p className="font-display text-2xl leading-none text-neutral-950 md:text-3xl">{convertedValue(customer[key], savedUnit, displayUnit)} <span className="text-xl">{unit}</span></p></div>)}</div></section>)}</div>
      {customer.notes && <div className="mt-5 border border-[#b9a177] bg-[#fffdf8] p-4"><p className="text-xs font-bold uppercase tracking-wide">Notes for tailoring team</p><p className="mt-2 text-sm text-neutral-700">{customer.notes}</p></div>}
    </section>
  </div>;
}

export default function AdminMeasurementsPage() {
  const [rows, setRows] = useState([]); const [selected, setSelected] = useState(null); const [message, setMessage] = useState("");
  const load = () => apiFetch("/Measurements").then(unwrap).then((value) => setRows(Array.isArray(value) ? value : [])).catch(() => setMessage("Could not load measurements."));
  useEffect(() => { load(); }, []);
  return <div><p className="eyebrow text-gold-deep">Harry Clinton</p><h1 className="mt-1 font-display text-3xl font-bold">Customer Measurements</h1><p className="mt-1 text-sm text-neutral-500">Select a customer to view their shirt, trouser, coat, and waistcoat measurements in the full garment-card layout.</p>{message && <p className="mt-3 text-sm text-red-700">{message}</p>}<div className="mt-5 overflow-x-auto border border-neutral-200 bg-white shadow-sm"><table className="w-full text-left text-sm"><thead className="bg-[#17161a] text-xs uppercase text-white"><tr><th className="p-3">Customer</th><th className="p-3">Email</th><th className="p-3">Product</th><th className="p-3">Unit</th><th className="p-3">Updated</th><th className="p-3" /></tr></thead><tbody>{rows.map((row) => <tr key={row.measurement_id} className="border-b"><td className="p-3 font-medium">{row.guest_name || row.full_name || "—"}</td><td className="p-3">{row.email || "—"}</td><td className="p-3">{row.product_name || "—"}</td><td className="p-3">{row.unit}</td><td className="p-3">{row.lcm || row.rcm ? new Date(row.lcm || row.rcm).toLocaleDateString("en-IN") : "—"}</td><td className="p-3"><button className="font-semibold underline" onClick={() => setSelected(row)}>View profile</button></td></tr>)}{rows.length === 0 && <tr><td colSpan="6" className="p-6 text-center text-neutral-500">No measurements saved yet.</td></tr>}</tbody></table></div>{selected && <MeasurementPreview customer={selected} onClose={() => setSelected(null)} />}</div>;
}
