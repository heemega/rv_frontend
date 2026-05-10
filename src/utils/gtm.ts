type GTMEvent = { event: string; [k: string]: unknown };

declare global {
  interface Window {
    dataLayer?: GTMEvent[];
  }
}

/**
 * Pushes an event and optional payload into the Google Tag Manager `dataLayer`.
 *
 * On the client, this ensures `window.dataLayer` is initialized and then pushes
 * an object containing the `event` name and any additional properties from `data`.
 * On the server (when `window` is undefined), this function is a no-op.
 *
 * @param event - Name of the GTM event to push to the data layer.
 * @param data - Additional key-value pairs to include alongside the event.
 */
export const pushToDataLayer = (event: string, data: Record<string, unknown> = {}): void => {
  if (typeof window !== 'undefined') {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...data } as GTMEvent);
  }
};