export const IMAGE_ACCEPT = "image/png,image/jpeg,image/webp";
const MAX_BYTES = 5 * 1024 * 1024;

/** Returns why the file can't be uploaded, or null when it is fine. Matches the backend limits. */
export const imageError = (f: File): string | null => {
  if (!/^image\/(png|jpe?g|webp)$/.test(f.type)) return `${f.name}: only JPG, PNG or WEBP`;
  if (f.size > MAX_BYTES) return `${f.name} is larger than 5 MB`;
  return null;
};
