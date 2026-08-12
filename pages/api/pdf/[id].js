import { supabaseAdmin } from "../../../lib/supabaseAdmin";
import { buildInvoicePdf } from "../../../lib/pdf";
import { createClient } from "@supabase/supabase-js";

// Vérifie le token de l'utilisateur envoyé dans le header Authorization
async function getUserFromRequest(req) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.replace("Bearer ", "");
  if (!token) return null;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
  const { data, error } = await supabase.auth.getUser(token);
  if (error) return null;
  return data.user;
}

export default async function handler(req, res) {
  const { id } = req.query;

  const user = await getUserFromRequest(req);
  if (!user) {
    return res.status(401).json({ error: "Non authentifié" });
  }

  const { data: doc, error: docError } = await supabaseAdmin
    .from("documents")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (docError || !doc) {
    return res.status(404).json({ error: "Document introuvable" });
  }

  const [{ data: company }, { data: client }, { data: items }] = await Promise.all([
    supabaseAdmin.from("companies").select("*").eq("user_id", user.id).maybeSingle(),
    supabaseAdmin.from("clients").select("*").eq("id", doc.client_id).maybeSingle(),
    supabaseAdmin
      .from("document_items")
      .select("*")
      .eq("document_id", id)
      .order("position", { ascending: true }),
  ]);

  try {
    const pdfBuffer = await buildInvoicePdf({ doc, company, client, items: items || [] });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${doc.type}-${doc.number}.pdf"`
    );
    res.status(200).send(pdfBuffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur génération PDF" });
  }
}
