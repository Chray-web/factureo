import { useEffect, useState } from "react";
import Link from "next/link";
import Layout from "../lib/Layout";
import { supabase } from "../lib/supabaseClient";
import { useUser } from "../lib/useUser";

export default function Dashboard() {
  const user = useUser();
  const [stats, setStats] = useState({ ca: 0, impayes: 0, nbFactures: 0, nbDevis: 0 });

  useEffect(() => {
    if (!user) return;
    supabase
      .from("documents")
      .select("type, status, total_ttc")
      .then(({ data }) => {
        if (!data) return;
        const factures = data.filter((d) => d.type === "facture");
        const devis = data.filter((d) => d.type === "devis");
        const ca = factures.filter((f) => f.status === "paye").reduce((s, f) => s + Number(f.total_ttc), 0);
        const impayes = factures
          .filter((f) => f.status === "envoye" || f.status === "en_retard")
          .reduce((s, f) => s + Number(f.total_ttc), 0);
        setStats({ ca, impayes, nbFactures: factures.length, nbDevis: devis.length });
      });
  }, [user]);

  if (!user) return <Layout />;

  const cards = [
    { label: "Chiffre d'affaires encaissé", value: `${stats.ca.toFixed(2)} €` },
    { label: "En attente de paiement", value: `${stats.impayes.toFixed(2)} €` },
    { label: "Factures créées", value: stats.nbFactures },
    { label: "Devis créés", value: stats.nbDevis },
  ];

  return (
    <Layout>
      <h1 className="text-lg font-semibold mb-6">Tableau de bord</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {cards.map((c) => (
          <div key={c.label} className="card">
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className="text-2xl font-semibold mt-1">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <Link href="/factures/new" className="btn">+ Nouvelle facture</Link>
        <Link href="/devis/new" className="btn-secondary">+ Nouveau devis</Link>
      </div>
    </Layout>
  );
}
