/** Une los correos de las cuentas del panel con los correos extra de Ajustes, sin repetir. */
export function mergeRecipients(userEmails: string[], extra: string[]): string[] {
  const all = [...userEmails, ...extra].map((e) => e.trim().toLowerCase()).filter(Boolean);
  return [...new Set(all)];
}
