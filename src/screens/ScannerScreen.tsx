import React, { useCallback, useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import DocumentScanner, {
  ResponseType,
} from 'react-native-document-scanner-plugin';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Scanner'>;

export default function ScannerScreen({ navigation }: Props) {
  const [isScanning, setIsScanning] = useState(false);

  const startScan = useCallback(async () => {
    if (isScanning) {
      return;
    }
    setIsScanning(true);
    try {
      const { scannedImages, status } = await DocumentScanner.scanDocument({
        croppedImageQuality: 90,
        maxNumDocuments: 20,
        responseType: ResponseType.ImageFilePath,
      });

      if (status === 'cancel') {
        // User cancelled – go back
        navigation.goBack();
        return;
      }

      if (!scannedImages || scannedImages.length === 0) {
        Alert.alert('No Document', 'No pages were scanned. Please try again.');
        return;
      }

      navigation.replace('Preview', { scannedImageUris: scannedImages });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'An unexpected error occurred.';
      Alert.alert('Scanner Error', message);
      navigation.goBack();
    } finally {
      setIsScanning(false);
    }
  }, [isScanning, navigation]);

  // Automatically launch the scanner when the screen mounts
  React.useEffect(() => {
    const timeout = setTimeout(() => {
      startScan();
    }, 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.message}>
        {isScanning ? 'Opening camera…' : 'Preparing scanner…'}
      </Text>
      {!isScanning && (
        <TouchableOpacity style={styles.retryButton} onPress={startScan}>
          <Text style={styles.retryText}>Tap to Scan</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    color: '#fff',
    fontSize: 18,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
