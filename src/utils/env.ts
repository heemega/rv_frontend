export const isTestEnv = import.meta.env.VITE_ENV === "test";

const rawGmailSendMode = String(import.meta.env.VITE_GMAIL_SEND_MODE || "oauth")
  .trim()
  .toLowerCase();

export const gmailSendMode =
  rawGmailSendMode === "link" ? "link" : "oauth";
