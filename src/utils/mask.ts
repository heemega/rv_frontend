
export function maskFullName(fullname: string): string {
  if (!fullname) return "";
  // Replace each group of non-space characters (a "word")
  // with its first character + '*' repeated for the rest of the word.
  return fullname.replace(/\S+/g, (word) =>
    word.length > 0 ? word[0] + "*".repeat(Math.max(0, word.length - 1)) : word
  );
}

export function maskEmail(email?: string): string {
  if (email === undefined) return "N/A";
  if (!email) return "";
  const parts = email.split("@");
  if (parts.length !== 2) return "*".repeat(Math.max(3, email.length));
  const [local, domain] = parts;
  if (!local) return `***@${domain}`;
  if (local.length <= 2) {
    return `${local[0]}*@${domain}`;
  }
  const first = local[0];
  const last = local[local.length - 1];
  const middle = "*".repeat(Math.max(1, local.length - 2));
  return `${first}${middle}${last}@${domain}`;
}

export function maskPhone(phone?: string, visible = 4): string {
  if (phone === undefined) return "N/A";
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "";
  const keep = Math.min(visible, digits.length);
  const maskedDigits = "*".repeat(Math.max(0, digits.length - keep)) + digits.slice(-keep);
  // Optionally preserve simple formatting by prefixing masked part with same separators as original
  return maskedDigits;
}