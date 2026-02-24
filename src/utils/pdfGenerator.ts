import RNHTMLtoPDF from 'react-native-html-to-pdf';
import RNFS from 'react-native-fs';

/**
 * Converts an array of scanned image URIs to a PDF file.
 * @param imageUris - Array of local image file URIs
 * @param fileName - Desired output filename (without extension)
 * @returns The absolute path to the generated PDF
 */
export async function imagesToPdf(
  imageUris: string[],
  fileName: string,
): Promise<string> {
  if (imageUris.length === 0) {
    throw new Error('No images provided to convert to PDF');
  }

  // Build HTML pages from each scanned image
  const pages = await Promise.all(
    imageUris.map(async uri => {
      // Convert image to base64 so it can be embedded in HTML
      const base64 = await RNFS.readFile(uri, 'base64');
      const mimeType = uri.toLowerCase().endsWith('.png')
        ? 'image/png'
        : 'image/jpeg';
      return `
        <div style="
          width: 100%;
          height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          page-break-after: always;
          margin: 0;
          padding: 0;
        ">
          <img
            src="data:${mimeType};base64,${base64}"
            style="max-width: 100%; max-height: 100vh; object-fit: contain;"
          />
        </div>
      `;
    }),
  );

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: sans-serif; }
          @page { margin: 0; }
        </style>
      </head>
      <body>
        ${pages.join('\n')}
      </body>
    </html>
  `;

  const outputDir = RNFS.DocumentDirectoryPath;
  const result = await RNHTMLtoPDF.convert({
    html: htmlContent,
    fileName,
    directory: outputDir,
    base64: false,
  });

  if (!result.filePath) {
    throw new Error('PDF generation failed: no output path returned');
  }

  return result.filePath;
}

/**
 * Returns a safe filename based on a timestamp.
 */
export function generatePdfFileName(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `Scan_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
}
