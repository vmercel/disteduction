import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { WizardStepProps } from './ExamWizard';
import { Card } from '../ui/Card';
import { Input } from '../ui/Input';
import { colors, spacing, typography, borderRadius } from '../../constants/theme';
import { useCourseStore } from '../../store/courseStore';
import { getCourseMaterials, Material } from '../../services/material.service';

interface Step1Data {
  courseId: string;
  examTitle: string;
  materialId: string;
  pageRanges: PageRange[];
}

interface PageRange {
  start: number;
  end: number;
}

export function Step1BasicConfig({ data, onDataChange, onValidationChange }: WizardStepProps) {
  const { courses } = useCourseStore();
  const [formData, setFormData] = useState<Step1Data>({
    courseId: data?.courseId || '',
    examTitle: data?.examTitle || '',
    materialId: data?.materialId || '',
    pageRanges: data?.pageRanges || [],
  });

  const [materials, setMaterials] = useState<Material[]>([]);
  const [loadingMaterials, setLoadingMaterials] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);
  const [pageStart, setPageStart] = useState('');
  const [pageEnd, setPageEnd] = useState('');

  const getPendingRange = (): PageRange | null => {
    if (!pageStart || !pageEnd) return null;
    const start = parseInt(pageStart, 10);
    const end = parseInt(pageEnd, 10);
    if (Number.isNaN(start) || Number.isNaN(end)) return null;
    if (start < 1 || end < start) return null;

    const totalPagesRaw = selectedMaterial?.total_pages;
    const totalPages =
      typeof totalPagesRaw === 'number'
        ? totalPagesRaw
        : totalPagesRaw != null
          ? parseInt(String(totalPagesRaw), 10)
          : null;

    if (typeof totalPages === 'number' && Number.isFinite(totalPages) && end > totalPages) {
      return null;
    }

    return { start, end };
  };

  const getEffectiveRanges = (): PageRange[] => {
    const pendingRange = getPendingRange();
    if (!pendingRange) return formData.pageRanges;
    const hasDuplicate = formData.pageRanges.some(
      (range) => range.start === pendingRange.start && range.end === pendingRange.end
    );
    return hasDuplicate ? formData.pageRanges : [...formData.pageRanges, pendingRange];
  };

  // Fetch materials when course is selected
  useEffect(() => {
    if (formData.courseId) {
      fetchMaterials(formData.courseId);
    } else {
      setMaterials([]);
      setSelectedMaterial(null);
    }
  }, [formData.courseId]);

  // Find selected material
  useEffect(() => {
    if (formData.materialId) {
      const material = materials.find((m) => m.id === formData.materialId);
      setSelectedMaterial(material || null);
    } else {
      setSelectedMaterial(null);
    }
  }, [formData.materialId, materials]);

  // Validate form
  useEffect(() => {
    const effectiveRanges = getEffectiveRanges();
    const isValid =
      formData.courseId !== '' &&
      formData.examTitle.trim() !== '' &&
      formData.materialId !== '' &&
      effectiveRanges.length > 0;

    onValidationChange(isValid);
  }, [formData, pageStart, pageEnd, selectedMaterial?.id, selectedMaterial?.total_pages, onValidationChange]);

  // Update parent whenever data changes
  useEffect(() => {
    onDataChange({ ...formData, pageRanges: getEffectiveRanges() });
  }, [formData, pageStart, pageEnd, selectedMaterial?.id, selectedMaterial?.total_pages, onDataChange]);

  const fetchMaterials = async (courseId: string) => {
    try {
      setLoadingMaterials(true);
      const data = await getCourseMaterials(courseId);
      setMaterials(data.filter((m) => m.processing_status === 'ready'));
    } catch (error) {
      console.error('Failed to fetch materials:', error);
      setMaterials([]);
    } finally {
      setLoadingMaterials(false);
    }
  };

  const updateFormData = (updates: Partial<Step1Data>) => {
    setFormData((prev) => ({ ...prev, ...updates }));
  };

  const handleAddPageRange = () => {
    const pendingRange = getPendingRange();
    if (!pendingRange) return;

    setFormData((prev) => {
      const hasDuplicate = prev.pageRanges.some(
        (range) => range.start === pendingRange.start && range.end === pendingRange.end
      );
      if (hasDuplicate) return prev;
      return { ...prev, pageRanges: [...prev.pageRanges, pendingRange] };
    });

    setPageStart('');
    setPageEnd('');
  };

  const handleRemovePageRange = (index: number) => {
    const newRanges = formData.pageRanges.filter((_, i) => i !== index);
    updateFormData({ pageRanges: newRanges });
  };

  const getTotalSelectedPages = () => {
    const effectiveRanges = getEffectiveRanges();
    return effectiveRanges.reduce((total, range) => {
      return total + (range.end - range.start + 1);
    }, 0);
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.container}>
        {/* Course Selection */}
        <Card style={styles.section}>
          <Text style={styles.sectionTitle}>Select Course *</Text>
          <View style={styles.courseList}>
            {courses.map((course) => (
              <TouchableOpacity
                key={course.id}
                style={[
                  styles.courseItem,
                  formData.courseId === course.id && styles.courseItemSelected,
                ]}
                onPress={() => {
                  setPageStart('');
                  setPageEnd('');
                  updateFormData({ courseId: course.id, materialId: '', pageRanges: [] });
                }}
              >
                <View style={styles.courseIcon}>
                  <Ionicons
                    name={formData.courseId === course.id ? 'checkmark-circle' : 'book-outline'}
                    size={24}
                    color={
                      formData.courseId === course.id
                        ? colors.primary[600]
                        : colors.text.light.secondary
                    }
                  />
                </View>
                <View style={styles.courseInfo}>
                  <Text style={styles.courseName}>{course.name}</Text>
                  <Text style={styles.courseCode}>{course.code}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Exam Title */}
        {formData.courseId && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Exam Title *</Text>
            <Input
              placeholder="e.g., Midterm Exam - Chapter 1-3"
              value={formData.examTitle}
              onChangeText={(value) => updateFormData({ examTitle: value })}
              maxLength={100}
            />
            <Text style={styles.helperText}>{formData.examTitle.length}/100 characters</Text>
          </Card>
        )}

        {/* Material Selection */}
        {formData.courseId && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Select Material *</Text>
            {loadingMaterials ? (
              <Text style={styles.loadingText}>Loading materials...</Text>
            ) : materials.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="document-outline" size={48} color={colors.gray[300]} />
                <Text style={styles.emptyText}>No materials available</Text>
                <Text style={styles.emptySubtext}>Upload materials first</Text>
              </View>
            ) : (
              <View style={styles.materialList}>
                {materials.map((material) => (
                  <TouchableOpacity
                    key={material.id}
                    style={[
                      styles.materialItem,
                      formData.materialId === material.id && styles.materialItemSelected,
                    ]}
                    onPress={() => {
                      setPageStart('');
                      setPageEnd('');
                      updateFormData({ materialId: material.id, pageRanges: [] });
                    }}
                  >
                    <Ionicons
                      name={
                        material.file_type.includes('pdf')
                          ? 'document-text'
                          : 'document'
                      }
                      size={32}
                      color={
                        formData.materialId === material.id
                          ? colors.primary[600]
                          : colors.text.light.secondary
                      }
                    />
                    <View style={styles.materialInfo}>
                      <Text style={styles.materialTitle}>{material.title}</Text>
                      <Text style={styles.materialMeta}>
                        {material.total_pages} pages
                      </Text>
                    </View>
                    {formData.materialId === material.id && (
                      <Ionicons
                        name="checkmark-circle"
                        size={24}
                        color={colors.primary[600]}
                      />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </Card>
        )}

        {/* Page Range Selection */}
        {selectedMaterial && (
          <Card style={styles.section}>
            <Text style={styles.sectionTitle}>Select Page Ranges *</Text>
            <Text style={styles.helperText}>
              Choose which pages to use for generating exam questions
            </Text>

            <View style={styles.pageRangeInput}>
              <Input
                label="From Page"
                placeholder="1"
                value={pageStart}
                onChangeText={setPageStart}
                keyboardType="number-pad"
                containerStyle={styles.pageInput}
              />
              <View style={styles.pageSeparator}>
                <Text style={styles.pageSeparatorText}>to</Text>
              </View>
              <Input
                label="To Page"
                placeholder={selectedMaterial.total_pages?.toString()}
                value={pageEnd}
                onChangeText={setPageEnd}
                keyboardType="number-pad"
                containerStyle={styles.pageInput}
              />
              <TouchableOpacity
                style={[
                  styles.addButton,
                  (!pageStart || !pageEnd) && styles.addButtonDisabled,
                ]}
                onPress={handleAddPageRange}
                disabled={!pageStart || !pageEnd}
              >
                <Ionicons name="add" size={24} color={colors.surface.light} />
              </TouchableOpacity>
            </View>

            {getEffectiveRanges().length > 0 && (
              <View style={styles.pageRangesList}>
                <Text style={styles.rangesTitle}>
                  Selected Ranges ({getTotalSelectedPages()} pages total):
                </Text>
                {getEffectiveRanges().map((range, index) => (
                  <View key={index} style={styles.rangeItem}>
                    <View style={styles.rangeInfo}>
                      <Ionicons name="document-text-outline" size={20} color={colors.primary[600]} />
                      <Text style={styles.rangeText}>
                        Pages {range.start} - {range.end} ({range.end - range.start + 1} pages)
                      </Text>
                    </View>
                    {index < formData.pageRanges.length ? (
                      <TouchableOpacity onPress={() => handleRemovePageRange(index)}>
                        <Ionicons name="trash-outline" size={20} color={colors.danger[600]} />
                      </TouchableOpacity>
                    ) : (
                      <Text style={styles.helperText}>Pending</Text>
                    )}
                  </View>
                ))}
              </View>
            )}
          </Card>
        )}

        {/* Preview */}
        {formData.examTitle && selectedMaterial && getEffectiveRanges().length > 0 && (
          <Card style={styles.section}>
            <View style={styles.previewHeader}>
              <Ionicons name="eye-outline" size={20} color={colors.primary[600]} />
              <Text style={styles.previewTitle}>Preview</Text>
            </View>
            <View style={styles.previewContent}>
              <Text style={styles.previewLabel}>Course:</Text>
              <Text style={styles.previewValue}>
                {courses.find((c) => c.id === formData.courseId)?.name}
              </Text>

              <Text style={styles.previewLabel}>Exam:</Text>
              <Text style={styles.previewValue}>{formData.examTitle}</Text>

              <Text style={styles.previewLabel}>Material:</Text>
              <Text style={styles.previewValue}>{selectedMaterial.title}</Text>

              <Text style={styles.previewLabel}>Total Pages:</Text>
              <Text style={styles.previewValue}>{getTotalSelectedPages()} pages</Text>
            </View>
          </Card>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: spacing.xl,
  },

  section: {
    marginBottom: spacing.base,
    padding: spacing.base,
  },

  sectionTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.md,
  },

  helperText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.tertiary,
    marginTop: spacing.sm,
  },

  courseList: {
    gap: spacing.sm,
  },

  courseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.base,
    borderWidth: 2,
    borderColor: colors.gray[200],
    backgroundColor: colors.surface.light,
  },

  courseItemSelected: {
    borderColor: colors.primary[600],
    backgroundColor: colors.primary[50],
  },

  courseIcon: {
    marginRight: spacing.md,
  },

  courseInfo: {
    flex: 1,
  },

  courseName: {
    fontSize: typography.sizes.base,
    fontWeight: '500',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },

  courseCode: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    fontFamily: 'monospace',
  },

  loadingText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },

  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },

  emptyText: {
    fontSize: typography.sizes.base,
    fontWeight: '500',
    color: colors.text.light.secondary,
    marginTop: spacing.md,
  },

  emptySubtext: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.tertiary,
    marginTop: spacing.xs,
  },

  materialList: {
    gap: spacing.sm,
  },

  materialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.base,
    borderWidth: 2,
    borderColor: colors.gray[200],
    backgroundColor: colors.surface.light,
    gap: spacing.md,
  },

  materialItemSelected: {
    borderColor: colors.primary[600],
    backgroundColor: colors.primary[50],
  },

  materialInfo: {
    flex: 1,
  },

  materialTitle: {
    fontSize: typography.sizes.base,
    fontWeight: '500',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },

  materialMeta: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  pageRangeInput: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.md,
  },

  pageInput: {
    flex: 1,
  },

  pageSeparator: {
    paddingBottom: spacing.md,
  },

  pageSeparatorText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  addButton: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.base,
    backgroundColor: colors.primary[600],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },

  addButtonDisabled: {
    backgroundColor: colors.gray[300],
  },

  pageRangesList: {
    marginTop: spacing.base,
    paddingTop: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
  },

  rangesTitle: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.md,
  },

  rangeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.primary[50],
    borderRadius: borderRadius.base,
    marginBottom: spacing.sm,
  },

  rangeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },

  rangeText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.primary,
  },

  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },

  previewTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
  },

  previewContent: {
    gap: spacing.sm,
  },

  previewLabel: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  previewValue: {
    fontSize: typography.sizes.base,
    fontWeight: '500',
    color: colors.text.light.primary,
    marginBottom: spacing.md,
  },
});
