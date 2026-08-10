/**
 * Converts an uploaded image file into a compressed base64 data URL that's
 * safe to store in localStorage. Resizes to fit within maxDimension (px,
 * longest side) and re-encodes as JPEG at the given quality — a typical
 * phone photo (3-5MB) shrinks to roughly 30-80KB, keeping customer photos
 * from eating your ~5-10MB localStorage budget after a few dozen entries.
 *
 * Unlike URL.createObjectURL(), the returned string is fully self-contained
 * and survives being saved to localStorage and reloaded later.
 */
export function fileToCompressedDataURL(
  file,
  maxDimension = 500,
  quality = 0.75
) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Selected file is not an image."));
      return;
    }

    const reader = new FileReader();

    reader.onerror = () => reject(new Error("Could not read the file."));

    reader.onload = () => {
      const img = new Image();

      img.onerror = () => reject(new Error("Could not load the image."));

      img.onload = () => {
        let { width, height } = img;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL("image/jpeg", quality));
      };

      img.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}