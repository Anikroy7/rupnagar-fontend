export const IMAGE_ACCEPT = "image/png,image/jpeg,image/webp";
const MAX_BYTES = 5 * 1024 * 1024;

/** Returns why the file can't be uploaded, or null when it is fine. Matches the backend limits. */
export const imageError = (f: File): string | null => {
  if (!/^image\/(png|jpe?g|webp)$/.test(f.type)) return `${f.name}: only JPG, PNG or WEBP`;
  if (f.size > MAX_BYTES) return `${f.name} is larger than 5 MB`;
  return null;
};

/**
 * Scales a picture down for use as an avatar. Phone photos are several MB, more than the API host
 * accepts in one request, and the largest place it is shown is about 100px.
 */
export const shrinkImage = async (file: File, maxSide = 512): Promise<File> => {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => { throw new Error("This image could not be read. Please try another one."); });
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    // webp keeps transparent logos; browsers that cannot write it return a png, which also does
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.9));
    if (!blob) throw new Error("This image could not be read. Please try another one.");
    return new File([blob], "profile", { type: blob.type });
  } finally {
    URL.revokeObjectURL(url);
  }
};
