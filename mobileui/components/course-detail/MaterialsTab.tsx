import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { colors, spacing, typography, borderRadius } from '../../constants/theme';
import { useUIStore } from '../../store/uiStore';
import {
  uploadMaterial,
  getCourseMaterials,
  deleteMaterial,
  Material,
} from '../../services/material.service';

interface MaterialsTabProps {
  courseId: string;
}

export default function MaterialsTab({ courseId }: MaterialsTabProps) {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [totalPages, setTotalPages] = useState('');
  const [selectedFile, setSelectedFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const { showToast, setGlobalLoading } = useUIStore();

  useEffect(() => {
    fetchMaterials();
  }, [courseId]);

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const data = await getCourseMaterials(courseId);
      setMaterials(data);
    } catch (error) {
      console.error('Failed to fetch materials:', error);
      showToast('Failed to load materials', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        setSelectedFile(file);

        // Auto-fill title from filename
        if (!title) {
          const fileName = file.name.replace(/\.[^/.]+$/, ''); // Remove extension
          setTitle(fileName);
        }
      }
    } catch (error) {
      console.error('Error picking document:', error);
      showToast('Failed to pick document', 'error');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !title.trim()) {
      showToast('Please select a file and enter a title', 'error');
      return;
    }

    const pages = parseInt(totalPages);
    if (!totalPages || isNaN(pages) || pages < 1) {
      showToast('Please enter a valid number of pages', 'error');
      return;
    }

    try {
      setUploading(true);

      const material = await uploadMaterial(
        courseId,
        title.trim(),
        {
          uri: selectedFile.uri,
          name: selectedFile.name,
          type: selectedFile.mimeType || 'application/octet-stream',
        },
        pages,
        (progress) => {
          setUploadProgress(progress);
        }
      );

      setMaterials([material, ...materials]);
      showToast('Material uploaded successfully', 'success');

      // Reset form
      setUploadModalVisible(false);
      setTitle('');
      setTotalPages('');
      setSelectedFile(null);
      setUploadProgress(0);
    } catch (error: any) {
      console.error('Upload failed:', error);
      showToast(error.message || 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (materialId: string, materialTitle: string) => {
    Alert.alert(
      'Delete Material',
      `Are you sure you want to delete "${materialTitle}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setDeleting(true);
              await deleteMaterial(materialId);
              setMaterials(materials.filter(m => m.id !== materialId));
              showToast('Material deleted successfully', 'success');
            } catch (error) {
              console.error('Delete failed:', error);
              showToast('Failed to delete material', 'error');
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  const getFileIcon = (fileType: string): keyof typeof Ionicons.glyphMap => {
    if (fileType.includes('pdf')) return 'document-text';
    if (fileType.includes('word') || fileType.includes('docx')) return 'document';
    if (fileType.includes('presentation') || fileType.includes('pptx')) return 'easel';
    return 'document-outline';
  };

  const getFileTypeColor = (fileType: string): string => {
    if (fileType.includes('pdf')) return colors.danger[600];
    if (fileType.includes('word') || fileType.includes('docx')) return colors.primary[600];
    if (fileType.includes('presentation') || fileType.includes('pptx')) return colors.warning[600];
    return colors.gray[600];
  };

  const getStatusColor = (status: Material['processing_status']): string => {
    switch (status) {
      case 'ready': return colors.success[600];
      case 'processing': return colors.warning[600];
      case 'failed': return colors.danger[600];
      default: return colors.gray[600];
    }
  };

  const getStatusLabel = (status: Material['processing_status']): string => {
    switch (status) {
      case 'ready': return 'Ready';
      case 'processing': return 'Processing...';
      case 'failed': return 'Failed';
      case 'pending': return 'Pending';
      default: return status;
    }
  };

  const renderMaterial = ({ item }: { item: Material }) => {
    const fileIcon = getFileIcon(item.file_type);
    const fileColor = getFileTypeColor(item.file_type);
    const statusColor = getStatusColor(item.processing_status);

    return (
      <Card style={styles.materialCard}>
        <View style={styles.materialContent}>
          <View style={[styles.fileIcon, { backgroundColor: fileColor + '20' }]}>
            <Ionicons name={fileIcon} size={28} color={fileColor} />
          </View>

          <View style={styles.materialInfo}>
            <Text style={styles.materialTitle}>{item.title}</Text>
            <View style={styles.materialMeta}>
              <Text style={styles.metaText}>
                {new Date(item.upload_date).toLocaleDateString()}
              </Text>
              {item.total_pages && (
                <>
                  <Text style={styles.metaDot}>•</Text>
                  <Text style={styles.metaText}>{item.total_pages} pages</Text>
                </>
              )}
              <Text style={styles.metaDot}>•</Text>
              <Text style={[styles.statusText, { color: statusColor }]}>
                {getStatusLabel(item.processing_status)}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => handleDelete(item.id, item.title)}
            style={styles.deleteButton}
          >
            <Ionicons name="trash-outline" size={20} color={colors.danger[600]} />
          </TouchableOpacity>
        </View>
      </Card>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>Loading materials...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Upload Button */}
      <Button
        title="Upload Material"
        onPress={() => setUploadModalVisible(true)}
        icon="cloud-upload-outline"
        style={styles.uploadButton}
      />

      {/* Materials List */}
      {materials.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="document-text-outline" size={64} color={colors.gray[300]} />
          <Text style={styles.emptyText}>No materials yet</Text>
          <Text style={styles.emptySubtext}>Upload course materials to get started</Text>
        </Card>
      ) : (
        <FlatList
          data={materials}
          renderItem={renderMaterial}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          scrollEnabled={false}
        />
      )}

      {/* Upload Modal */}
      <Modal
        visible={uploadModalVisible}
        onClose={() => {
          if (!uploading) {
            setUploadModalVisible(false);
            setTitle('');
            setTotalPages('');
            setSelectedFile(null);
            setUploadProgress(0);
          }
        }}
        title="Upload Material"
      >
        <View style={styles.uploadForm}>
          <Input
            label="Material Title *"
            placeholder="e.g., Chapter 1: Introduction"
            value={title}
            onChangeText={setTitle}
            editable={!uploading}
          />

          <Input
            label="Total Pages *"
            placeholder="e.g., 50"
            value={totalPages}
            onChangeText={setTotalPages}
            keyboardType="number-pad"
            editable={!uploading}
          />

          {/* File Picker */}
          <View style={styles.filePickerContainer}>
            <Text style={styles.label}>Select File *</Text>
            <TouchableOpacity
              style={styles.filePicker}
              onPress={handlePickDocument}
              disabled={uploading}
            >
              {selectedFile ? (
                <View style={styles.selectedFileInfo}>
                  <Ionicons
                    name={getFileIcon(selectedFile.mimeType || '')}
                    size={24}
                    color={getFileTypeColor(selectedFile.mimeType || '')}
                  />
                  <View style={styles.fileDetails}>
                    <Text style={styles.fileName}>{selectedFile.name}</Text>
                    <Text style={styles.fileSize}>
                      {(selectedFile.size! / 1024 / 1024).toFixed(2)} MB
                    </Text>
                  </View>
                  {!uploading && (
                    <TouchableOpacity onPress={() => setSelectedFile(null)}>
                      <Ionicons name="close-circle" size={24} color={colors.danger[600]} />
                    </TouchableOpacity>
                  )}
                </View>
              ) : (
                <View style={styles.filePickerPlaceholder}>
                  <Ionicons name="cloud-upload-outline" size={32} color={colors.primary[600]} />
                  <Text style={styles.filePickerText}>Tap to select a PDF or DOCX file</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Upload Progress */}
          {uploading && (
            <View style={styles.progressContainer}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${uploadProgress}%` }]} />
              </View>
              <Text style={styles.progressText}>{uploadProgress}%</Text>
            </View>
          )}

          {/* Actions */}
          <View style={styles.modalActions}>
            <Button
              title="Cancel"
              onPress={() => {
                setUploadModalVisible(false);
                setTitle('');
                setTotalPages('');
                setSelectedFile(null);
                setUploadProgress(0);
              }}
              variant="outline"
              style={styles.actionButton}
              disabled={uploading}
            />
            <Button
              title="Upload"
              onPress={handleUpload}
              loading={uploading}
              disabled={!title.trim() || !totalPages.trim() || !selectedFile}
              style={styles.actionButton}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: spacing.xl,
  },

  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },

  loadingText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
  },

  uploadButton: {
    marginBottom: spacing.base,
  },

  materialCard: {
    marginBottom: spacing.base,
  },

  materialContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  fileIcon: {
    width: 56,
    height: 56,
    borderRadius: borderRadius.base,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },

  materialInfo: {
    flex: 1,
  },

  materialTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },

  materialMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },

  metaText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  metaDot: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.tertiary,
  },

  statusText: {
    fontSize: typography.sizes.sm,
    fontWeight: '500',
  },

  deleteButton: {
    padding: spacing.sm,
  },

  emptyCard: {
    alignItems: 'center',
    padding: spacing['3xl'],
  },

  emptyText: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.secondary,
    marginTop: spacing.lg,
  },

  emptySubtext: {
    fontSize: typography.sizes.base,
    color: colors.text.light.tertiary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },

  listContent: {
    paddingBottom: spacing.xl,
  },

  uploadForm: {
    gap: spacing.base,
  },

  filePickerContainer: {
    marginTop: spacing.sm,
  },

  label: {
    fontSize: typography.sizes.base,
    fontWeight: '500',
    color: colors.text.light.primary,
    marginBottom: spacing.sm,
  },

  filePicker: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.gray[300],
    borderRadius: borderRadius.base,
    padding: spacing.base,
    minHeight: 100,
  },

  filePickerPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.base,
  },

  filePickerText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
    marginTop: spacing.sm,
  },

  selectedFileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },

  fileDetails: {
    flex: 1,
  },

  fileName: {
    fontSize: typography.sizes.base,
    fontWeight: '500',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },

  fileSize: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  progressContainer: {
    marginTop: spacing.base,
  },

  progressBar: {
    height: 8,
    backgroundColor: colors.gray[200],
    borderRadius: borderRadius.sm,
    overflow: 'hidden',
    marginBottom: spacing.sm,
  },

  progressFill: {
    height: '100%',
    backgroundColor: colors.primary[600],
  },

  progressText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    textAlign: 'center',
  },

  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },

  actionButton: {
    flex: 1,
  },
});
