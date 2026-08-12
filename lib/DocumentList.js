import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "./supabaseClient";

const statusLabels = {
  brouillon: "Brouillon",
  envoye: "Envoyé",
  paye: "Payé",
  en_retard: "En retard",
  accepte: "Accepté",
  refuse: "Refusé",
};

const statusColors = {
  brouillon: "bg-slate-100 text-slate-600",
  envoye: "bg-blue-100 text-blue-700",
  paye: "bg-green-100 text-green-700",
  en_retard: "bg-red-100 text-red-700",
  accepte: "bg-green-100 text-green-700",
  refuse: "bg-red-100 text-red-700",
};

export default function DocumentList({ type, title, newHref }) {
  const [docs, setDocs] = useState([]);

  async function load() {
    const { data } = await supabase
      .from("documents")
      .select("*, clients(name)")
      .eq("type", type)
      .order("created_at", { ascending: false });
    setDocs(data || []);
  }

  useEffect(() => {
    load();
  }, [type]);

  async function updateStatus(id, status) {
    await supabase.from("documents").update({ status }).eq("id", id);
    load();
  }

  async function downloadPdf(id) {
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;

    const res = await fetch(`/api/pdf/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      alert("Impossible de générer le PDF.");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-semibold">{title}</h1>
        <Link href={newHref} className="btn">+ Nouveau</Link>
      </div>

      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-2">Numéro</th>
              <th className="px-4 py-2">Client</th>
              <th className="px-4 py-2">Date</th>
              <th className="px-4 py-2">Total TTC</th>
              <th className="px-4 py-2">Statut</th>
              <th className="px-4 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {docs.map((d) => (
              <tr key={d.id} className="border-t border-slate-100">
                <td className="px-4 py-2 font-medium">{d.number}</td>
                <td className="px-4 py-2 text-slate-500">{d.clients?.name || "—"}</td>
                <td className="px-4 py-2 text-slate-500">{d.issue_date}</td>
                <td className="px-4 py-2">{Number(d.total_ttc).toFixed(2)} €</td>
                <td className="px-4 py-2">
                  <select
                    className={`text-xs rounded px-2 py-1 border-0 ${statusColors[d.status]}`}
                    value={d.status}
                    onChange={(e) => updateStatus(d.id, e.target.value)}
                  >
                    {Object.entries(statusLabels).map(([val, label]) => (
                      <option key={val} value={val}>{label}</option>
                    ))}
                  </select>
                </td>
                <td className="px-4 py-2 text-right">
                  <button className="text-brand-600 hover:underline" onClick={() => downloadPdf(d.id)}>
                    PDF
                  </button>
                </td>
              </tr>
            ))}
            {docs.length === 0 && (
              <tr><td className="px-4 py-6 text-slate-400" colSpan={6}>Rien pour l'instant.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
