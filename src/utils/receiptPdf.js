import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

/**
 * Renders the given DOM element to a canvas, then embeds that image into
 * a single-page A4 PDF and triggers a download. Used for all receipt
 * types — the receipt's on-screen HTML/CSS is the single source of truth
 * for layout; this just captures whatever is currently rendered.
 */
export async function downloadElementAsPdf(element, filename) {
  if (!element) {
    throw new Error("No receipt element to export.");
  }

  const canvas = await html2canvas(element, {
    scale: 2, // higher resolution than a 1:1 screenshot
    backgroundColor: "#ffffff",
  });

  const imageData = canvas.toDataURL("image/png");

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();

  // Scale the captured image to fit the page width, preserving aspect ratio.
  const imgWidthMm = pageWidth;
  const imgHeightMm = (canvas.height * imgWidthMm) / canvas.width;

  // If the content is taller than one page, shrink to fit on a single
  // page instead of cutting it off — pawn shop receipts are short enough
  // that this keeps everything on one sheet.
  let finalWidth = imgWidthMm;
  let finalHeight = imgHeightMm;
  if (finalHeight > pageHeight) {
    finalHeight = pageHeight;
    finalWidth = (canvas.width * finalHeight) / canvas.height;
  }

  const xOffset = (pageWidth - finalWidth) / 2;

  pdf.addImage(imageData, "PNG", xOffset, 0, finalWidth, finalHeight);
  pdf.save(filename);
}