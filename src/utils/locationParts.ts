
export interface LocationParts {
  city?: string;
  state?: string;
  country?: string;
}

/**
 * Formats location information from city, state, and country into a readable string
 * @param lead - Lead object containing location properties
 * @returns Formatted location string or empty string if no location data
 */
export const formatLeadLocation = (lead: LocationParts): string => {
  const locationParts = [lead?.city, lead?.country].filter(
    (p) => p != null && String(p).trim() !== ""
  );
  return locationParts.length ? locationParts.join(", ") : "";
};

/**
 * Alternative version that includes state
 * @param lead - Lead object containing location properties
 * @returns Formatted location string with state included
 */
export const formatFullLeadLocation = (lead: LocationParts): string => {
  const locationParts = [lead?.city, lead?.state, lead?.country].filter(
    (p) => p != null && String(p).trim() !== ""
  );
  return locationParts.length ? locationParts.join(", ") : "";
};