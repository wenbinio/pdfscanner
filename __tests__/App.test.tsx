/**
 * Smoke test for the App component.
 * Validates that the navigation container and home screen render.
 */
import 'react-native';
import React from 'react';
import { render, waitFor } from '@testing-library/react-native';

// Mock all native modules used by the app
jest.mock('@react-navigation/native', () => {
  const actual = jest.requireActual('@react-navigation/native');
  return {
    ...actual,
    NavigationContainer: ({ children }: { children: React.ReactNode }) =>
      children,
    useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn() }),
    // Don't auto-call the effect callback to avoid async state-update issues
    useFocusEffect: (_cb: () => void) => {},
  };
});

jest.mock('@react-navigation/native-stack', () => ({
  createNativeStackNavigator: () => ({
    Navigator: ({
      children,
    }: {
      children: React.ReactNode;
      initialRouteName?: string;
    }) => children,
    // Render only the Home screen to avoid missing route.params on other screens
    Screen: ({
      name,
      component: Component,
    }: {
      name: string;
      component: React.ComponentType<unknown>;
    }) => (name === 'Home' ? <Component /> : null),
  }),
}));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('react-native-document-scanner-plugin', () => ({
  __esModule: true,
  default: { scanDocument: jest.fn() },
  ResponseType: { ImageFilePath: 'ImageFilePath' },
}));

jest.mock('react-native-html-to-pdf', () => ({
  __esModule: true,
  default: { convert: jest.fn() },
}));

jest.mock('react-native-share', () => ({
  __esModule: true,
  default: { open: jest.fn() },
}));

jest.mock('react-native-fs', () => ({
  DocumentDirectoryPath: '/mock/documents',
  exists: jest.fn().mockResolvedValue(false),
  readFile: jest.fn().mockResolvedValue(''),
  unlink: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn().mockResolvedValue(null),
  setItem: jest.fn().mockResolvedValue(undefined),
}));

import App from '../App';

describe('App', () => {
  it('renders without crashing', async () => {
    const { getByText } = render(<App />);
    // Home screen should show the scan button
    await waitFor(() => {
      expect(getByText('＋ Scan Document')).toBeTruthy();
    });
  });
});

