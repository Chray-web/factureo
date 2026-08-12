import Link from "next/link";
import { useRouter } from "next/router";
import { supabase } from "./supabaseClient";
import { useUser } from "./useUser";

export default function Layout({ children }) {
  const user = useUser();
  const router = useRouter();

  if (user === undefined) {
    return <div className="min-h-screen flex items-center justify-center text-slate-400">Chargement...</div>;
  }

  if (user === null) {
    if (typeof window !== "undefined") router.push("/login");
    return null;
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
  }

  const nav = [
    { href: "/", label: "Tableau de bord" },
    { href: "/clients", label: "Clients" },
    { href: "/factures", label: "Factures" },
    { href: "/devis", label: "Devis" },
    { href: "/entreprise", label: "Mon entreprise" },
  ];

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <span className="font-semibold text-brand-700">Factureo</span>
          <nav className="flex gap-4 text-sm">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  router.pathname === item.href
                    ? "text-brand-600 font-medium"
                    : "text-slate-600 hover:text-brand-600"
                }
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <button onClick={handleLogout} className="text-sm text-slate-500 hover:text-slate-800">
            Déconnexion
          </button>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
