/**
 * Jest setup file - mocks for React Native native modules
 */

// Mock react-native-html-to-pdf
jest.mock('react-native-html-to-pdf', () => ({
  __esModule: true,
  default: {
    convert: jest.fn().mockResolvedValue({ filePath: '/mock/docs/output.pdf' }),
  },
}));

// Mock react-native-fs
jest.mock('react-native-fs', () => ({
  DocumentDirectoryPath: '/mock/documents',
  CachesDirectoryPath: '/mock/caches',
  exists: jest.fn().mockResolvedValue(true),
  readFile: jest.fn().mockResolvedValue('base64encodedcontent'),
  writeFile: jest.fn().mockResolvedValue(undefined),
  unlink: jest.fn().mockResolvedValue(undefined),
  mkdir: jest.fn().mockResolvedValue(undefined),
}));

// Mock react-native-share
jest.mock('react-native-share', () => ({
  __esModule: true,
  default: {
    open: jest.fn().mockResolvedValue({ success: true }),
  },
}));

// Mock react-native-document-scanner-plugin
jest.mock('react-native-document-scanner-plugin', () => ({
  __esModule: true,
  default: {
    scanDocument: jest.fn().mockResolvedValue({
      scannedImages: ['/mock/scan1.jpg'],
      status: 'success',
    }),
  },
  ResponseType: { ImageFilePath: 'ImageFilePath' },
}));

// Mock @react-native-async-storage/async-storage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(undefined),
  removeItem: jest.fn().mockResolvedValue(undefined),
  clear: jest.fn().mockResolvedValue(undefined),
}));
