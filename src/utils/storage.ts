import AsyncStorage from '@react-native-async-storage/async-storage';
import RNFS from 'react-native-fs';
import { ScannedDocument } from '../types';

const STORAGE_KEY = 'scanned_documents';

/**
 * Loads all saved documents from async storage.
 */
export async function loadDocuments(): Promise<ScannedDocument[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return [];
  }
  return JSON.parse(raw) as ScannedDocument[];
}

/**
 * Saves a new document entry to async storage.
 */
export async function saveDocument(doc: ScannedDocument): Promise<void> {
  const existing = await loadDocuments();
  const updated = [doc, ...existing];
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

/**
 * Deletes a document (removes from storage and deletes the PDF file).
 */
export async function deleteDocument(docId: string): Promise<void> {
  const existing = await loadDocuments();
  const doc = existing.find(d => d.id === docId);
  if (doc) {
    const fileExists = await RNFS.exists(doc.pdfPath);
    if (fileExists) {
      await RNFS.unlink(doc.pdfPath);
    }
  }
  const updated = existing.filter(d => d.id !== docId);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}
