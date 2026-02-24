import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, ScannedDocument } from '../types';
import { deleteDocument, loadDocuments } from '../utils/storage';
import { sharePdf } from '../utils/shareUtils';
import DocumentCard from '../components/DocumentCard';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const [documents, setDocuments] = useState<ScannedDocument[]>([]);

  const refresh = useCallback(async () => {
    const docs = await loadDocuments();
    setDocuments(docs);
  }, []);

  useFocusEffect(refresh);

  const handleDelete = useCallback(
    (doc: ScannedDocument) => {
      Alert.alert(
        'Delete Document',
        `Are you sure you want to delete "${doc.name}"?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              await deleteDocument(doc.id);
              await refresh();
            },
          },
        ],
      );
    },
    [refresh],
  );

  const handleShare = useCallback(async (doc: ScannedDocument) => {
    try {
      await sharePdf(doc.pdfPath, doc.name);
    } catch (err) {
      Alert.alert('Share Failed', 'Unable to share the document.');
    }
  }, []);

  return (
    <View style={styles.container}>
      {documents.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📄</Text>
          <Text style={styles.emptyTitle}>No scans yet</Text>
          <Text style={styles.emptySubtitle}>
            Tap the button below to scan your first document
          </Text>
        </View>
      ) : (
        <FlatList
          data={documents}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <DocumentCard
              document={item}
              onShare={() => handleShare(item)}
              onDelete={() => handleDelete(item)}
            />
          )}
        />
      )}
      <TouchableOpacity
        style={styles.scanButton}
        onPress={() => navigation.navigate('Scanner')}
        accessibilityRole="button"
        accessibilityLabel="Scan new document"
      >
        <Text style={styles.scanButtonText}>＋ Scan Document</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#666',
    textAlign: 'center',
    lineHeight: 22,
  },
  list: {
    padding: 12,
  },
  scanButton: {
    backgroundColor: '#2196F3',
    margin: 16,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  scanButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
});
