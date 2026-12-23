import type { AdminDictionary } from "@/lib/admin/textos";

/** Textos del formulario de captura y edición de cotizaciones. */
export function quoteFormText(t: AdminDictionary, save: string) {
  const q = t.quotes;
  return {
    clientSection: q.clientSection,
    client: q.client,
    company: q.company,
    clientType: q.clientType,
    phone: q.phone,
    phoneCountry: q.phoneCountry,
    emailOptional: q.emailOptional,
    contactHelp: q.contactHelp,
    clientLang: q.clientLang,
    clientLangHelp: q.clientLangHelp,
    langNames: q.langNames,
    items: q.items,
    itemsHelp: q.itemsHelp,
    catalogItem: q.catalogItem,
    choose: q.choose,
    search: q.search,
    noResults: q.noResults,
    clear: q.clear,
    customName: q.customName,
    customSku: q.customSku,
    qty: q.qty,
    addItem: q.addItem,
    addCustom: q.addCustom,
    removeItem: q.removeItem,
    notesLabel: q.notesLabel,
    save,
    saving: t.common.saving,
  };
}
