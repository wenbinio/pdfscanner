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

  it('produces different names when called at different times', () => {
    // Mock Date to return two different timestamps (1 second apart)
    const realDate = Date;
    let callCount = 0;
    const mockDates = [
      new realDate('2024-01-01T12:00:00.000Z'),
      new realDate('2024-01-01T12:00:01.000Z'),
    ];
    jest
      .spyOn(global, 'Date')
      .mockImplementation(() => mockDates[callCount++ % 2] as unknown as string);

    const name1 = generatePdfFileName();
    const name2 = generatePdfFileName();
    expect(name1).not.toBe(name2);

    jest.restoreAllMocks();
  });
});
