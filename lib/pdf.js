import PdfPrinter from "pdfmake";

// pdfmake côté serveur a besoin de polices définies via fichiers .ttf.
// On utilise ici les polices standard intégrées (Helvetica) pour rester
// simple et zéro-dépendance supplémentaire.
const printer = new PdfPrinter({
  Roboto: {
    normal: "Helvetica",
    bold: "Helvetica-Bold",
    italics: "Helvetica-Oblique",
    bolditalics: "Helvetica-BoldOblique",
  },
});

function formatEUR(n) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
  }).format(n || 0);
}

/**
 * Construit et retourne un Buffer PDF pour un document (facture ou devis).
 * @param {object} doc - la ligne "documents" de Supabase
 * @param {object} company - la ligne "companies" de l'utilisateur
 * @param {object} client - la ligne "clients" concernée
 * @param {array} items - les lignes "document_items"
 */
export function buildInvoicePdf({ doc, company, client, items }) {
  const isFacture = doc.type === "facture";
  const title = isFacture ? "FACTURE" : "DEVIS";

  const tableBody = [
    [
      { text: "Description", bold: true },
      { text: "Qté", bold: true, alignment: "right" },
      { text: "PU HT", bold: true, alignment: "right" },
      { text: "TVA", bold: true, alignment: "right" },
      { text: "Total HT", bold: true, alignment: "right" },
    ],
    ...items.map((it) => [
      it.description,
      { text: String(it.quantity), alignment: "right" },
      { text: formatEUR(it.unit_price), alignment: "right" },
      { text: `${it.tva_rate}%`, alignment: "right" },
      { text: formatEUR(it.quantity * it.unit_price), alignment: "right" },
    ]),
  ];

  const docDefinition = {
    content: [
      {
        columns: [
          [
            { text: company?.name || "Votre entreprise", style: "companyName" },
            company?.address ? { text: company.address, style: "small" } : {},
            company?.postal_code || company?.city
              ? { text: `${company?.postal_code || ""} ${company?.city || ""}`, style: "small" }
              : {},
            company?.siret ? { text: `SIRET : ${company.siret}`, style: "small" } : {},
            company?.tva_number ? { text: `TVA : ${company.tva_number}`, style: "small" } : {},
          ],
          {
            text: title,
            style: "docTitle",
            alignment: "right",
          },
        ],
      },
      { text: `N° ${doc.number}`, alignment: "right", margin: [0, 0, 0, 20] },

      {
        columns: [
          [
            { text: "Facturé à :", bold: true, margin: [0, 0, 0, 4] },
            { text: client?.name || "" },
            client?.address ? { text: client.address, style: "small" } : {},
            client?.postal_code || client?.city
              ? { text: `${client?.postal_code || ""} ${client?.city || ""}`, style: "small" }
              : {},
          ],
          [
            { text: `Date d'émission : ${doc.issue_date}`, alignment: "right" },
            doc.due_date
              ? { text: `Échéance : ${doc.due_date}`, alignment: "right" }
              : {},
          ],
        ],
        margin: [0, 0, 0, 24],
      },

      {
        table: {
          headerRows: 1,
          widths: ["*", "auto", "auto", "auto", "auto"],
          body: tableBody,
        },
        layout: {
          fillColor: (rowIndex) => (rowIndex === 0 ? "#eef2ff" : null),
          hLineColor: () => "#e2e8f0",
          vLineColor: () => "#e2e8f0",
        },
      },

      {
        columns: [
          { text: "" },
          {
            width: 200,
            table: {
              body: [
                ["Total HT", { text: formatEUR(doc.total_ht), alignment: "right" }],
                ["Total TVA", { text: formatEUR(doc.total_tva), alignment: "right" }],
                [
                  { text: "Total TTC", bold: true },
                  { text: formatEUR(doc.total_ttc), bold: true, alignment: "right" },
                ],
              ],
            },
            layout: "noBorders",
            margin: [0, 16, 0, 0],
          },
        ],
      },

      doc.notes
        ? { text: doc.notes, style: "small", margin: [0, 24, 0, 0] }
        : {},

      company?.iban
        ? {
            text: `IBAN pour règlement : ${company.iban}`,
            style: "small",
            margin: [0, 20, 0, 0],
          }
        : {},
    ],
    styles: {
      companyName: { fontSize: 14, bold: true },
      docTitle: { fontSize: 22, bold: true, color: "#1d4ed8" },
      small: { fontSize: 9, color: "#475569" },
    },
    defaultStyle: { fontSize: 10 },
  };

  const pdfDoc = printer.createPdfKitDocument(docDefinition);
  return new Promise((resolve, reject) => {
    const chunks = [];
    pdfDoc.on("data", (chunk) => chunks.push(chunk));
    pdfDoc.on("end", () => resolve(Buffer.concat(chunks)));
    pdfDoc.on("error", reject);
    pdfDoc.end();
  });
}
