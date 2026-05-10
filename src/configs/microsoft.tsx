const clientId = import.meta.env.VITE_MICROSOFT_CLIENT_ID;
// const tenantId = import.meta.env.VITE_MICROSOFT_TENANT_ID;
export const msalConfig = {
  auth: {
    clientId: `${clientId}`, // Replace with your Azure AD client ID
    authority: `https://login.microsoftonline.com/common`, // For multi-tenant apps
    redirectUri: `${import.meta.env.VITE_DOMAIN_URL}`,
  },
};
