import Layout from "../../lib/Layout";
import DocumentList from "../../lib/DocumentList";
import { useUser } from "../../lib/useUser";

export default function Factures() {
  const user = useUser();
  if (!user) return <Layout />;

  return (
    <Layout>
      <DocumentList type="facture" title="Factures" newHref="/factures/new" />
    </Layout>
  );
}
