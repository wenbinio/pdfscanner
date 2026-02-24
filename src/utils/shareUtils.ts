import Share from 'react-native-share';
import { Platform } from 'react-native';

/**
 * Shares a PDF file using the native Android share sheet.
 * On Android this triggers ACTION_SEND with the FileProvider URI,
 * allowing any installed app (email, Drive, WhatsApp, etc.) to receive the PDF.
 *
 * @param pdfPath - Absolute path to the PDF file on device storage
 * @param fileName - Display name shown in the share sheet
 */
export async function sharePdf(
  pdfPath: string,
  fileName: string,
): Promise<void> {
  const fileUri =
    Platform.OS === 'android' ? `file://${pdfPath}` : pdfPath;

  await Share.open({
    url: fileUri,
    type: 'application/pdf',
    title: 'Share PDF',
    subject: fileName,
    failOnCancel: false,
  });
}
