import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { supabase } from "./supabaseClient";

function emptyItem() {
  return { description: "", quantity: 1, unit_price: 0, tva_rate: 20 };
}

export default function DocumentForm({ user, type }) {
  const router = useRouter();
  const [clients, setClients] = useState([]);
  const [clientId, setClientId] = useState("");
  const [number, setNumber] = useState("");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState([emptyItem()]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from("clients").select("*").order("name").then(({ data }) => setClients(data || []));
    // Numéro auto simple : PREFIX-AAAAMMJJ-XXX (l'utilisateur peut le modifier)
    const prefix = type === "facture" ? "FAC" : "DEV";
    const rand = Math.floor(Math.random() * 900 + 100);
    setNumber(`${prefix}-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${rand}`);
  }, [type]);

  function updateItem(index, field, value) {
    const copy = [...items];
    copy[index][field] = value;
    setItems(copy);
  }

  function addItem() {
    setItems([...items, emptyItem()]);
  }

  function removeItem(index) {
    setItems(items.filter((_, i) => i !== index));
  }

  const totalHT = items.reduce((sum, it) => sum + it.quantity * it.unit_price, 0);
  const totalTVA = items.reduce(
    (sum, it) => sum + it.quantity * it.unit_price * (it.tva_rate / 100),
    0
  );
  const totalTTC = totalHT + totalTVA;

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);

    const { data: doc, error } = await supabase
      .from("documents")
      .insert({
        user_id: user.id,
        client_id: clientId || null,
        type,
        number,
        issue_date: issueDate,
        due_date: dueDate || null,
        notes,
        total_ht: totalHT,
        total_tva: totalTVA,
        total_ttc: totalTTC,
      })
      .select()
      .single();

    if (error || !doc) {
      setSaving(false);
      alert("Erreur : " + error?.message);
      return;
    }

    const itemsPayload = items
      .filter((it) => it.description)
      .map((it, i) => ({ ...it, document_id: doc.id, position: i }));

    if (itemsPayload.length > 0) {
      await supabase.from("document_items").insert(itemsPayload);
    }

    setSaving(false);
    router.push(type === "facture" ? "/factures" : "/devis");
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="card space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-slate-500">Client</label>
            <select className="input" value={clientId} onChange={(e) => setClientId(e.target.value)}>
              <option value="">— Sélectionner —</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-slate-500">Numéro</label>
            <input className="input" value={number} onChange={(e) => setNumber(e.target.value)} />
          </div>
          <div>
            <label className="text-sm text-slate-500">Date d'émission</label>
            <input type="date" className="input" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} />
          </div>
          <div>
            <label className="text-sm text-slate-500">
              {type === "facture" ? "Date d'échéance" : "Valable jusqu'au"}
            </label>
            <input type="date" className="input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="font-medium mb-3">Lignes</h2>
        <div className="space-y-2">
          {items.map((it, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-center">
              <input
                className="input col-span-5"
                placeholder="Description"
                value={it.description}
                onChange={(e) => updateItem(i, "description", e.target.value)}
              />
              <input
                type="number" min="0" step="0.01"
                className="input col-span-2"
                placeholder="Qté"
                value={it.quantity}
                onChange={(e) => updateItem(i, "quantity", parseFloat(e.target.value) || 0)}
              />
              <input
                type="number" min="0" step="0.01"
                className="input col-span-2"
                placeholder="PU HT"
                value={it.unit_price}
                onChange={(e) => updateItem(i, "unit_price", parseFloat(e.target.value) || 0)}
              />
              <select
                className="input col-span-2"
                value={it.tva_rate}
                onChange={(e) => updateItem(i, "tva_rate", parseFloat(e.target.value))}
              >
                <option value={20}>20%</option>
                <option value={10}>10%</option>
                <option value={5.5}>5.5%</option>
                <option value={0}>0%</option>
              </select>
              <button type="button" className="col-span-1 text-red-500 text-sm" onClick={() => removeItem(i)}>
                ✕
              </button>
            </div>
          ))}
        </div>
        <button type="button" className="btn-secondary mt-3" onClick={addItem}>
          + Ajouter une ligne
        </button>

        <div className="flex justify-end mt-6">
          <div className="w-56 text-sm space-y-1">
            <div className="flex justify-between"><span>Total HT</span><span>{totalHT.toFixed(2)} €</span></div>
            <div className="flex justify-between"><span>Total TVA</span><span>{totalTVA.toFixed(2)} €</span></div>
            <div className="flex justify-between font-semibold text-base border-t pt-1 mt-1">
              <span>Total TTC</span><span>{totalTTC.toFixed(2)} €</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <label className="text-sm text-slate-500">Notes (conditions de paiement, mentions légales...)</label>
        <textarea
          className="input mt-1"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      <button className="btn" type="submit" disabled={saving}>
        {saving ? "Enregistrement..." : `Créer ${type === "facture" ? "la facture" : "le devis"}`}
      </button>
    </form>
  );
}
