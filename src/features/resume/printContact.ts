export function getPrintContact(token: string | undefined) {
  const expected = process.env.PDF_TOKEN;
  if (!expected || token !== expected) return null;

  return {
    email: process.env.PDF_CONTACT_EMAIL ?? "",
    phone: process.env.PDF_CONTACT_PHONE ?? "",
  };
}
