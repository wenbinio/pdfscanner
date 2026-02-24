import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { generatePdfFileName, imagesToPdf } from '../utils/pdfGenerator';
import { saveDocument } from '../utils/storage';
import { sharePdf } from '../utils/shareUtils';

// Simple UUID v4 using Math.random (sufficient for document IDs)
function uuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.floor(Math.random() * 16);
    const v = c === 'x' ? r : (r % 4) + 8;
    return v.toString(16);
  });
}

type Props = NativeStackScreenProps<RootStackParamList, 'Preview'>;

export default function PreviewScreen({ navigation, route }: Props) {
  const { scannedImageUris } = route.params;
  const [pdfName, setPdfName] = useState<string>(generatePdfFileName());
  const [generating, setGenerating] = useState<boolean>(false);
  const [pdfPath, setPdfPath] = useState<string | null>(null);
  const inputRef = useRef<TextInput>(null);

  const handleGeneratePdf = useCallback(async () => {
    if (generating) {
      return;
    }
    const trimmedName = pdfName.trim() || generatePdfFileName();
    setGenerating(true);
    try {
      const path = await imagesToPdf(scannedImageUris, trimmedName);
      setPdfPath(path);
      await saveDocument({
        id: uuid(),
        name: trimmedName,
        pdfPath: path,
        pageCount: scannedImageUris.length,
        createdAt: Date.now(),
        thumbnailUri: scannedImageUris[0],
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'PDF generation failed.';
      Alert.alert('Error', message);
    } finally {
      setGenerating(false);
    }
  }, [generating, pdfName, scannedImageUris]);

  const handleShare = useCallback(async () => {
    if (!pdfPath) {
      return;
    }
    try {
      await sharePdf(pdfPath, pdfName.trim() || generatePdfFileName());
    } catch (err) {
      Alert.alert('Share Failed', 'Unable to share the document.');
    }
  }, [pdfPath, pdfName]);

  const handleSaveDone = useCallback(() => {
    navigation.popToTop();
  }, [navigation]);

  return (
    <View style={styles.container}>
      {/* Scanned pages preview */}
      <ScrollView
        horizontal
        style={styles.imageStrip}
        contentContainerStyle={styles.imageStripContent}
        showsHorizontalScrollIndicator={false}
      >
        {scannedImageUris.map((uri, index) => (
          <View key={uri} style={styles.pageWrapper}>
            <Image
              source={{ uri }}
              style={styles.pageThumb}
              resizeMode="cover"
            />
            <Text style={styles.pageLabel}>
              Page {index + 1}/{scannedImageUris.length}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Document name input */}
      <View style={styles.nameRow}>
        <Text style={styles.nameLabel}>Document name:</Text>
        <TextInput
          ref={inputRef}
          style={styles.nameInput}
          value={pdfName}
          onChangeText={setPdfName}
          placeholder="Enter document name"
          placeholderTextColor="#aaa"
          maxLength={80}
          returnKeyType="done"
          onSubmitEditing={() => inputRef.current?.blur()}
        />
      </View>

      {/* Action buttons */}
      <View style={styles.actions}>
        {!pdfPath ? (
          <TouchableOpacity
            style={[styles.primaryButton, generating && styles.disabledButton]}
            onPress={handleGeneratePdf}
            disabled={generating}
            accessibilityRole="button"
            accessibilityLabel="Create PDF"
          >
            {generating ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText}>📄 Create PDF</Text>
            )}
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity
              style={styles.shareButton}
              onPress={handleShare}
              accessibilityRole="button"
              accessibilityLabel="Share PDF"
            >
              <Text style={styles.shareButtonText}>⬆ Share PDF</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={handleSaveDone}
              accessibilityRole="button"
              accessibilityLabel="Save and go home"
            >
              <Text style={styles.secondaryButtonText}>✓ Save & Done</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {pdfPath && (
        <Text style={styles.savedNote} numberOfLines={2}>
          Saved: {pdfPath}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  imageStrip: {
    maxHeight: 260,
    backgroundColor: '#1a1a1a',
  },
  imageStripContent: {
    padding: 12,
    gap: 12,
  },
  pageWrapper: {
    alignItems: 'center',
  },
  pageThumb: {
    width: 160,
    height: 210,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#444',
  },
  pageLabel: {
    color: '#ccc',
    fontSize: 12,
    marginTop: 4,
  },
  nameRow: {
    padding: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ddd',
  },
  nameLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 4,
  },
  nameInput: {
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fafafa',
  },
  actions: {
    padding: 16,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.6,
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  shareButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  shareButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#f0f0f0',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  secondaryButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  savedNote: {
    fontSize: 11,
    color: '#888',
    textAlign: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
});
