import { useEffect, useState } from "react";
import Layout from "../lib/Layout";
import { supabase } from "../lib/supabaseClient";
import { useUser } from "../lib/useUser";

const emptyForm = {
  name: "", siret: "", address: "", postal_code: "", city: "",
  email: "", phone: "", iban: "", tva_number: "",
};

export default function Entreprise() {
  const user = useUser();
  const [form, setForm] = useState(emptyForm);
  const [companyId, setCompanyId] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("companies")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setForm(data);
          setCompanyId(data.id);
        }
      });
  }, [user]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaved(false);
    const payload = { ...form, user_id: user.id };

    const { error } = companyId
      ? await supabase.from("companies").update(payload).eq("id", companyId)
      : await supabase.from("companies").insert(payload);

    if (!error) setSaved(true);
  }

  if (!user) return <Layout />;

  return (
    <Layout>
      <h1 className="text-lg font-semibold mb-4">Mon entreprise</h1>
      <p className="text-sm text-slate-500 mb-6">
        Ces informations apparaissent sur tes factures et devis.
      </p>

      <form onSubmit={handleSubmit} className="card space-y-3 max-w-lg">
        <input className="input" placeholder="Nom de l'entreprise" value={form.name || ""}
          onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input className="input" placeholder="SIRET" value={form.siret || ""}
          onChange={(e) => setForm({ ...form, siret: e.target.value })} />
        <input className="input" placeholder="Numéro de TVA intracommunautaire" value={form.tva_number || ""}
          onChange={(e) => setForm({ ...form, tva_number: e.target.value })} />
        <input className="input" placeholder="Adresse" value={form.address || ""}
          onChange={(e) => setForm({ ...form, address: e.target.value })} />
        <div className="flex gap-2">
          <input className="input" placeholder="Code postal" value={form.postal_code || ""}
            onChange={(e) => setForm({ ...form, postal_code: e.target.value })} />
          <input className="input" placeholder="Ville" value={form.city || ""}
            onChange={(e) => setForm({ ...form, city: e.target.value })} />
        </div>
        <input className="input" placeholder="Email" value={form.email || ""}
          onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="input" placeholder="Téléphone" value={form.phone || ""}
          onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input className="input" placeholder="IBAN" value={form.iban || ""}
          onChange={(e) => setForm({ ...form, iban: e.target.value })} />

        <button className="btn" type="submit">Enregistrer</button>
        {saved && <span className="text-sm text-green-600 ml-3">Enregistré ✓</span>}
      </form>
    </Layout>
  );
}
