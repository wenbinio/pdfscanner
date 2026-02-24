/**
 * Tests for PDF file name generation utility
 */
import { generatePdfFileName } from '../src/utils/pdfGenerator';

describe('generatePdfFileName', () => {
  it('returns a string starting with "Scan_"', () => {
    const name = generatePdfFileName();
    expect(name).toMatch(/^Scan_/);
  });

  it('includes a valid date component (YYYYMMDD)', () => {
    const name = generatePdfFileName();
    // Format: Scan_YYYYMMDD_HHmmss
    expect(name).toMatch(/^Scan_\d{8}_\d{6}$/);
  });

  it('produces different names when called at different times', async () => {
    const name1 = generatePdfFileName();
    await new Promise(resolve => setTimeout(resolve, 1100));
    const name2 = generatePdfFileName();
    expect(name1).not.toBe(name2);
  });
});
