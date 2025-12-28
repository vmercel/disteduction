import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { colors, spacing, typography, borderRadius } from '../../constants/theme';
import { useUIStore } from '../../store/uiStore';
import { supabase } from '../../services/supabase';
import * as Crypto from 'expo-crypto';

interface Student {
  id: string;
  student_number: string;
  name: string;
  phone: string;
  email?: string;
  pin_expiry: string;
  status: string;
  created_at: string;
}

interface StudentsTabProps {
  courseId: string;
}

export default function StudentsTab({ courseId }: StudentsTabProps) {
  const { showToast } = useUIStore();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setStudentsLoading] = useState(true);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [enrollModalVisible, setEnrollModalVisible] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [regeneratingPIN, setRegeneratingPIN] = useState(false);
  const [removingStudent, setRemovingStudent] = useState(false);
  const [selectedFile, setSelectedFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);

  const [enrollForm, setEnrollForm] = useState({
    studentNumber: '',
    name: '',
    phone: '',
    email: '',
  });

  useEffect(() => {
    fetchStudents();
  }, [courseId]);

  const fetchStudents = async () => {
    try {
      setStudentsLoading(true);
      const { data, error } = await supabase
        .from('enrollments')
        .select(`
          id,
          students (
            id,
            student_number,
            name,
            phone,
            email,
            pin_expiry,
            status,
            created_at
          )
        `)
        .eq('course_id', courseId);

      if (error) throw error;

      // Extract student data from enrollments
      const studentList = (data || [])
        .map((enrollment: any) => enrollment.students)
        .filter(Boolean);

      setStudents(studentList);
    } catch (error: any) {
      console.error('Failed to fetch students:', error);
      showToast('Failed to load students', 'error');
    } finally {
      setStudentsLoading(false);
    }
  };

  const handlePickCSV = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'text/csv',
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setSelectedFile(result.assets[0]);
      }
    } catch (error) {
      console.error('Error picking CSV:', error);
      showToast('Failed to pick file', 'error');
    }
  };

  const handleUploadCSV = async () => {
    if (!selectedFile) {
      showToast('Please select a CSV file', 'error');
      return;
    }

    try {
      setUploading(true);

      // Read CSV file content
      const fileContent = await FileSystem.readAsStringAsync(selectedFile.uri);

      // Parse CSV (simple parsing - assumes comma-separated, no quoted fields)
      const lines = fileContent.split('\n').filter(line => line.trim());

      if (lines.length < 2) {
        throw new Error('CSV file is empty or has no data rows');
      }

      // Skip header row
      const dataRows = lines.slice(1);

      let successful = 0;
      let failed = 0;
      const errors: string[] = [];

      // Process each student
      for (const row of dataRows) {
        try {
          const columns = row.split(',').map(col => col.trim());

          if (columns.length < 3) {
            failed++;
            errors.push(`Invalid row format: ${row}`);
            continue;
          }

          const [studentNumber, name, phone, email] = columns;

          if (!studentNumber || !name || !phone) {
            failed++;
            errors.push(`Missing required fields in row: ${row}`);
            continue;
          }

          // Generate PIN
          const pin = Math.floor(100000 + Math.random() * 900000).toString();
          const pinHash = await Crypto.digestStringAsync(
            Crypto.CryptoDigestAlgorithm.SHA256,
            pin
          );

          const pinExpiry = new Date();
          pinExpiry.setDate(pinExpiry.getDate() + 30);

          // Check if student exists
          const { data: existingStudent } = await supabase
            .from('students')
            .select('id')
            .eq('student_number', studentNumber)
            .single();

          let studentId: string;

          if (existingStudent) {
            studentId = existingStudent.id;
          } else {
            // Create new student
            const { data: newStudent, error: studentError } = await supabase
              .from('students')
              .insert({
                student_number: studentNumber,
                name: name,
                phone: phone,
                email: email || null,
                pin_hash: pinHash,
                pin_expiry: pinExpiry.toISOString(),
                status: 'active',
              })
              .select()
              .single();

            if (studentError) {
              failed++;
              errors.push(`Failed to create student ${studentNumber}: ${studentError.message}`);
              continue;
            }
            studentId = newStudent.id;
          }

          // Create enrollment
          const { error: enrollmentError } = await supabase
            .from('enrollments')
            .insert({
              course_id: courseId,
              student_id: studentId,
            });

          if (enrollmentError) {
            if (enrollmentError.code === '23505') {
              // Already enrolled, count as success
              successful++;
            } else {
              failed++;
              errors.push(`Failed to enroll ${studentNumber}: ${enrollmentError.message}`);
            }
          } else {
            successful++;
          }
        } catch (rowError: any) {
          failed++;
          errors.push(`Error processing row: ${rowError.message}`);
        }
      }

      // Show results
      if (failed > 0) {
        showToast(
          `Enrolled ${successful} students. ${failed} failed. Check console for details.`,
          'warning'
        );
        console.log('Enrollment errors:', errors);
      } else {
        showToast(`Successfully enrolled ${successful} students!`, 'success');
      }

      setUploadModalVisible(false);
      setSelectedFile(null);
      fetchStudents();
    } catch (error: any) {
      console.error('CSV upload failed:', error);
      showToast(error.message || 'Failed to process CSV file', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleEnrollStudent = async () => {
    if (!enrollForm.studentNumber || !enrollForm.name || !enrollForm.phone) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    try {
      setEnrolling(true);

      // Generate a 6-digit PIN
      const pin = Math.floor(100000 + Math.random() * 900000).toString();

      // Hash the PIN
      const pinHash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        pin
      );

      // PIN expires in 30 days
      const pinExpiry = new Date();
      pinExpiry.setDate(pinExpiry.getDate() + 30);

      // Check if student already exists
      const { data: existingStudent } = await supabase
        .from('students')
        .select('id')
        .eq('student_number', enrollForm.studentNumber)
        .single();

      let studentId: string;

      if (existingStudent) {
        // Student exists, use existing ID
        studentId = existingStudent.id;
      } else {
        // Create new student
        const { data: newStudent, error: studentError } = await supabase
          .from('students')
          .insert({
            student_number: enrollForm.studentNumber,
            name: enrollForm.name,
            phone: enrollForm.phone,
            email: enrollForm.email || null,
            pin_hash: pinHash,
            pin_expiry: pinExpiry.toISOString(),
            status: 'active',
          })
          .select()
          .single();

        if (studentError) throw studentError;
        studentId = newStudent.id;
      }

      // Create enrollment
      const { error: enrollmentError } = await supabase
        .from('enrollments')
        .insert({
          course_id: courseId,
          student_id: studentId,
        });

      if (enrollmentError) {
        if (enrollmentError.code === '23505') {
          throw new Error('Student is already enrolled in this course');
        }
        throw enrollmentError;
      }

      showToast(`Student enrolled! PIN: ${pin} (expires in 30 days)`, 'success');
      setEnrollModalVisible(false);
      setEnrollForm({ studentNumber: '', name: '', phone: '', email: '' });
      fetchStudents();
    } catch (error: any) {
      console.error('Enrollment failed:', error);
      showToast(error.message || 'Enrollment failed', 'error');
    } finally {
      setEnrolling(false);
    }
  };

  const handleRegeneratePIN = async (studentId: string, studentName: string) => {
    Alert.alert(
      'Regenerate PIN',
      `Generate a new PIN for ${studentName}? The old PIN will no longer work.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Regenerate',
          onPress: async () => {
            try {
              setRegeneratingPIN(true);

              // Generate a new 6-digit PIN
              const pin = Math.floor(100000 + Math.random() * 900000).toString();

              // Hash the PIN
              const pinHash = await Crypto.digestStringAsync(
                Crypto.CryptoDigestAlgorithm.SHA256,
                pin
              );

              // PIN expires in 30 days
              const pinExpiry = new Date();
              pinExpiry.setDate(pinExpiry.getDate() + 30);

              // Update student with new PIN
              const { error } = await supabase
                .from('students')
                .update({
                  pin_hash: pinHash,
                  pin_expiry: pinExpiry.toISOString(),
                })
                .eq('id', studentId);

              if (error) throw error;

              showToast(`New PIN: ${pin} (expires in 30 days)`, 'success');
              fetchStudents();
            } catch (error: any) {
              showToast(error.message || 'Failed to regenerate PIN', 'error');
            } finally {
              setRegeneratingPIN(false);
            }
          },
        },
      ]
    );
  };

  const handleRemoveStudent = async (studentId: string, studentName: string) => {
    Alert.alert(
      'Remove Student',
      `Remove ${studentName} from this course?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              setRemovingStudent(true);

              // Delete enrollment (not the student record)
              const { error } = await supabase
                .from('enrollments')
                .delete()
                .eq('course_id', courseId)
                .eq('student_id', studentId);

              if (error) throw error;

              showToast('Student removed from course', 'success');
              fetchStudents();
            } catch (error: any) {
              showToast(error.message || 'Failed to remove student', 'error');
            } finally {
              setRemovingStudent(false);
            }
          },
        },
      ]
    );
  };

  const downloadCSVTemplate = () => {
    const template = 'student_number,name,phone,email\nSTU001,John Doe,+1234567890,john@example.com';
    showToast('CSV Template:\n' + template, 'info');
  };

  const renderStudent = ({ item }: { item: Student }) => {
    const isPINExpired = new Date(item.pin_expiry) < new Date();

    return (
      <Card style={styles.studentCard}>
        <View style={styles.studentHeader}>
          <View style={styles.studentIcon}>
            <Ionicons name="person" size={24} color={colors.primary[600]} />
          </View>
          <View style={styles.studentInfo}>
            <Text style={styles.studentName}>{item.name}</Text>
            <Text style={styles.studentNumber}>{item.student_number}</Text>
          </View>
        </View>

        <View style={styles.studentDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="call-outline" size={16} color={colors.text.light.secondary} />
            <Text style={styles.detailText}>{item.phone}</Text>
          </View>
          {item.email && (
            <View style={styles.detailRow}>
              <Ionicons name="mail-outline" size={16} color={colors.text.light.secondary} />
              <Text style={styles.detailText}>{item.email}</Text>
            </View>
          )}
          <View style={styles.detailRow}>
            <Ionicons
              name={isPINExpired ? 'alert-circle' : 'checkmark-circle'}
              size={16}
              color={isPINExpired ? colors.danger[600] : colors.success[600]}
            />
            <Text
              style={[
                styles.detailText,
                isPINExpired && { color: colors.danger[600] },
              ]}
            >
              PIN {isPINExpired ? 'Expired' : 'Active'}
            </Text>
          </View>
        </View>

        <View style={styles.studentActions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => handleRegeneratePIN(item.id, item.name)}
          >
            <Ionicons name="refresh-outline" size={20} color={colors.primary[600]} />
            <Text style={styles.actionButtonText}>New PIN</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.removeButton]}
            onPress={() => handleRemoveStudent(item.id, item.name)}
          >
            <Ionicons name="trash-outline" size={20} color={colors.danger[600]} />
            <Text style={[styles.actionButtonText, { color: colors.danger[600] }]}>Remove</Text>
          </TouchableOpacity>
        </View>
      </Card>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary[600]} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.actions}>
        <Button
          title="Upload CSV"
          onPress={() => setUploadModalVisible(true)}
          icon="cloud-upload-outline"
          style={styles.actionBtn}
        />
        <Button
          title="Add Student"
          onPress={() => setEnrollModalVisible(true)}
          icon="person-add-outline"
          variant="outline"
          style={styles.actionBtn}
        />
      </View>

      {students.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Ionicons name="people-outline" size={64} color={colors.gray[300]} />
          <Text style={styles.emptyText}>No students enrolled</Text>
          <Text style={styles.emptySubtext}>Upload a CSV or add students manually</Text>
        </Card>
      ) : (
        <FlatList
          data={students}
          renderItem={renderStudent}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          scrollEnabled={false}
        />
      )}

      {/* CSV Upload Modal */}
      <Modal
        visible={uploadModalVisible}
        onClose={() => !uploading && setUploadModalVisible(false)}
        title="Upload Student List"
      >
        <View style={styles.uploadForm}>
          <Text style={styles.instructions}>
            Upload a CSV file with columns: student_number, name, phone, email (optional)
          </Text>

          <TouchableOpacity style={styles.templateButton} onPress={downloadCSVTemplate}>
            <Ionicons name="download-outline" size={20} color={colors.primary[600]} />
            <Text style={styles.templateText}>View CSV Template</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.filePicker}
            onPress={handlePickCSV}
            disabled={uploading}
          >
            {selectedFile ? (
              <View style={styles.selectedFile}>
                <Ionicons name="document-text" size={24} color={colors.success[600]} />
                <View style={styles.fileDetails}>
                  <Text style={styles.fileName}>{selectedFile.name}</Text>
                  <Text style={styles.fileSize}>
                    {(selectedFile.size! / 1024).toFixed(1)} KB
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
                <Text style={styles.filePickerText}>Tap to select CSV file</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.modalActions}>
            <Button
              title="Cancel"
              onPress={() => setUploadModalVisible(false)}
              variant="outline"
              style={styles.modalActionButton}
              disabled={uploading}
            />
            <Button
              title="Upload"
              onPress={handleUploadCSV}
              loading={uploading}
              disabled={!selectedFile}
              style={styles.modalActionButton}
            />
          </View>
        </View>
      </Modal>

      {/* Manual Enrollment Modal */}
      <Modal
        visible={enrollModalVisible}
        onClose={() => setEnrollModalVisible(false)}
        title="Add Student"
      >
        <View style={styles.enrollForm}>
          <Input
            label="Student Number *"
            placeholder="e.g., STU001"
            value={enrollForm.studentNumber}
            onChangeText={(value) =>
              setEnrollForm({ ...enrollForm, studentNumber: value })
            }
          />

          <Input
            label="Full Name *"
            placeholder="e.g., John Doe"
            value={enrollForm.name}
            onChangeText={(value) => setEnrollForm({ ...enrollForm, name: value })}
          />

          <Input
            label="Phone Number *"
            placeholder="e.g., +1234567890"
            value={enrollForm.phone}
            onChangeText={(value) => setEnrollForm({ ...enrollForm, phone: value })}
            keyboardType="phone-pad"
          />

          <Input
            label="Email (Optional)"
            placeholder="e.g., student@example.com"
            value={enrollForm.email}
            onChangeText={(value) => setEnrollForm({ ...enrollForm, email: value })}
            keyboardType="email-address"
          />

          <View style={styles.modalActions}>
            <Button
              title="Cancel"
              onPress={() => setEnrollModalVisible(false)}
              variant="outline"
              style={styles.modalActionButton}
              disabled={enrolling}
            />
            <Button
              title="Enroll"
              onPress={handleEnrollStudent}
              loading={enrolling}
              disabled={
                !enrollForm.studentNumber || !enrollForm.name || !enrollForm.phone
              }
              style={styles.modalActionButton}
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

  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },

  actionBtn: {
    flex: 1,
  },

  emptyCard: {
    alignItems: 'center',
    padding: spacing['3xl'],
  },

  emptyText: {
    fontSize: typography.sizes.lg,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginTop: spacing.lg,
  },

  emptySubtext: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
    marginTop: spacing.sm,
  },

  listContent: {
    gap: spacing.md,
  },

  studentCard: {
    padding: spacing.base,
    marginBottom: spacing.md,
  },

  studentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },

  studentIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
  },

  studentInfo: {
    flex: 1,
  },

  studentName: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },

  studentNumber: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  studentDetails: {
    gap: spacing.sm,
    marginBottom: spacing.md,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  detailText: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  studentActions: {
    flexDirection: 'row',
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.gray[200],
    paddingTop: spacing.md,
  },

  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
    backgroundColor: colors.primary[50],
  },

  removeButton: {
    backgroundColor: colors.danger[50],
  },

  actionButtonText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.primary[600],
  },

  uploadForm: {
    gap: spacing.lg,
  },

  instructions: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
    lineHeight: 20,
  },

  templateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.primary[300],
    borderStyle: 'dashed',
  },

  templateText: {
    fontSize: typography.sizes.sm,
    fontWeight: '600',
    color: colors.primary[600],
  },

  filePicker: {
    borderWidth: 2,
    borderColor: colors.gray[300],
    borderStyle: 'dashed',
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    minHeight: 120,
    justifyContent: 'center',
  },

  filePickerPlaceholder: {
    alignItems: 'center',
    gap: spacing.md,
  },

  filePickerText: {
    fontSize: typography.sizes.base,
    color: colors.text.light.secondary,
  },

  selectedFile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },

  fileDetails: {
    flex: 1,
  },

  fileName: {
    fontSize: typography.sizes.base,
    fontWeight: '600',
    color: colors.text.light.primary,
    marginBottom: spacing.xs,
  },

  fileSize: {
    fontSize: typography.sizes.sm,
    color: colors.text.light.secondary,
  },

  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
  },

  modalActionButton: {
    flex: 1,
  },

  enrollForm: {
    gap: spacing.md,
  },
});
