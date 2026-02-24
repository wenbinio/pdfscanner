/**
 * Tests for shareUtils
 */
import { Platform } from 'react-native';
import { sharePdf } from '../src/utils/shareUtils';

jest.mock('react-native-share', () => ({
  __esModule: true,
  default: {
    open: jest.fn().mockResolvedValue({ success: true }),
  },
}));

import Share from 'react-native-share';

describe('sharePdf', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Simulate Android environment for all tests in this suite
    Object.defineProperty(Platform, 'OS', { value: 'android', writable: true });
  });

  it('calls Share.open with the correct PDF mime type', async () => {
    await sharePdf('/data/user/0/com.pdfscanner/files/Scan.pdf', 'Scan');

    expect(Share.open).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'application/pdf',
        url: 'file:///data/user/0/com.pdfscanner/files/Scan.pdf',
      }),
    );
  });

  it('includes the document name as the share subject', async () => {
    await sharePdf('/documents/My_Scan.pdf', 'My_Scan');

    expect(Share.open).toHaveBeenCalledWith(
      expect.objectContaining({
        subject: 'My_Scan',
      }),
    );
  });

  it('does not throw when sharing is cancelled (failOnCancel: false)', async () => {
    (Share.open as jest.Mock).mockResolvedValueOnce({ dismissedAction: true });

    await expect(
      sharePdf('/documents/Scan.pdf', 'Scan'),
    ).resolves.not.toThrow();
  });
});
