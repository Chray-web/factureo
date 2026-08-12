import Layout from "../../lib/Layout";
import DocumentForm from "../../lib/DocumentForm";
import { useUser } from "../../lib/useUser";

export default function NewFacture() {
  const user = useUser();
  if (!user) return <Layout />;

  return (
    <Layout>
      <h1 className="text-lg font-semibold mb-4">Nouvelle facture</h1>
      <DocumentForm user={user} type="facture" />
    </Layout>
  );
}
