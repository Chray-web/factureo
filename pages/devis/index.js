import Layout from "../../lib/Layout";
import DocumentList from "../../lib/DocumentList";
import { useUser } from "../../lib/useUser";

export default function Devis() {
  const user = useUser();
  if (!user) return <Layout />;

  return (
    <Layout>
      <DocumentList type="devis" title="Devis" newHref="/devis/new" />
    </Layout>
  );
}
