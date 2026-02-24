import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ScannedDocument } from '../types';

interface DocumentCardProps {
  document: ScannedDocument;
  onShare: () => void;
  onDelete: () => void;
}

export default function DocumentCard({
  document,
  onShare,
  onDelete,
}: DocumentCardProps) {
  const formattedDate = new Date(document.createdAt).toLocaleDateString(
    undefined,
    { year: 'numeric', month: 'short', day: 'numeric' },
  );
  const formattedTime = new Date(document.createdAt).toLocaleTimeString(
    undefined,
    { hour: '2-digit', minute: '2-digit' },
  );

  return (
    <View style={styles.card}>
      {/* PDF icon placeholder */}
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>📄</Text>
        <Text style={styles.pageCount}>
          {document.pageCount} {document.pageCount === 1 ? 'page' : 'pages'}
        </Text>
      </View>

      {/* Document info */}
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>
          {document.name}
        </Text>
        <Text style={styles.date}>
          {formattedDate} · {formattedTime}
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.shareBtn}
          onPress={onShare}
          accessibilityRole="button"
          accessibilityLabel={`Share ${document.name}`}
        >
          <Text style={styles.shareBtnText}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={onDelete}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${document.name}`}
        >
          <Text style={styles.deleteBtnText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 10,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
  },
  iconContainer: {
    width: 56,
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 32,
  },
  pageCount: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#222',
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    color: '#888',
  },
  actions: {
    flexDirection: 'column',
    gap: 6,
  },
  shareBtn: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 6,
    alignItems: 'center',
  },
  shareBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  deleteBtn: {
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f44336',
  },
  deleteBtnText: {
    color: '#f44336',
    fontSize: 13,
    fontWeight: '600',
  },
});
