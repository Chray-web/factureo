import { useEffect, useState } from "react";
import Layout from "../../lib/Layout";
import { supabase } from "../../lib/supabaseClient";
import { useUser } from "../../lib/useUser";

export default function Clients() {
  const user = useUser();
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", address: "", postal_code: "", city: "" });
  const [showForm, setShowForm] = useState(false);

  async function loadClients() {
    const { data } = await supabase
      .from("clients")
      .select("*")
      .order("created_at", { ascending: false });
    setClients(data || []);
  }

  useEffect(() => {
    if (user) loadClients();
  }, [user]);

  async function handleSubmit(e) {
    e.preventDefault();
    const { error } = await supabase.from("clients").insert({ ...form, user_id: user.id });
    if (!error) {
      setForm({ name: "", email: "", address: "", postal_code: "", city: "" });
      setShowForm(false);
      loadClients();
    }
  }

  if (!user) return <Layout />;

  return (
    <Layout>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-lg font-semibold">Clients</h1>
        <button className="btn" onClick={() => setShowForm(!showForm)}>
          {showForm ? "Annuler" : "+ Nouveau client"}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card space-y-3 max-w-lg mb-6">
          <input className="input" placeholder="Nom du client / entreprise" required
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input" placeholder="Email" value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="input" placeholder="Adresse" value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <div className="flex gap-2">
            <input className="input" placeholder="Code postal" value={form.postal_code}
              onChange={(e) => setForm({ ...form, postal_code: e.target.value })} />
            <input className="input" placeholder="Ville" value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <button className="btn" type="submit">Ajouter</button>
        </form>
      )}

      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-2">Nom</th>
              <th className="px-4 py-2">Email</th>
              <th className="px-4 py-2">Ville</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((c) => (
              <tr key={c.id} className="border-t border-slate-100">
                <td className="px-4 py-2">{c.name}</td>
                <td className="px-4 py-2 text-slate-500">{c.email}</td>
                <td className="px-4 py-2 text-slate-500">{c.city}</td>
              </tr>
            ))}
            {clients.length === 0 && (
              <tr><td className="px-4 py-6 text-slate-400" colSpan={3}>Aucun client pour l'instant.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
