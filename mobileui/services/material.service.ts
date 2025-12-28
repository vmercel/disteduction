import { supabase } from './supabase';

export interface Material {
  id: string;
  course_id: string;
  title: string;
  file_url: string;
  file_type: string;
  total_pages?: number;
  parsed_content: string | null;
  upload_date: string;
  processing_status: 'pending' | 'processing' | 'ready' | 'failed';
}

export async function uploadMaterial(
  courseId: string,
  title: string,
  file: {
    uri: string;
    name: string;
    type: string;
  },
  totalPages: number,
  onProgress?: (progress: number) => void
): Promise<Material> {
  try {
    // Generate unique file path
    const fileExt = file.name.split('.').pop();
    const fileName = `${courseId}/${Date.now()}.${fileExt}`;

    // Read file as blob
    const response = await fetch(file.uri);
    const blob = await response.blob();

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('course-materials')
      .upload(fileName, blob, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) throw uploadError;

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('course-materials')
      .getPublicUrl(fileName);

    // Create material record with uploaded file URL
    const { data, error } = await supabase
      .from('materials')
      .insert({
        course_id: courseId,
        title,
        file_url: publicUrl,
        file_type: file.type,
        total_pages: totalPages,
        processing_status: 'ready', // Mark as ready since we're not doing any processing
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Upload failed:', error);
    throw error;
  }
}

export async function getCourseMaterials(courseId: string): Promise<Material[]> {
  const { data, error } = await supabase
    .from('materials')
    .select('*')
    .eq('course_id', courseId)
    .order('upload_date', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getMaterialById(materialId: string): Promise<Material> {
  const { data, error } = await supabase
    .from('materials')
    .select('*')
    .eq('id', materialId)
    .single();

  if (error) throw error;
  return data;
}

export async function deleteMaterial(materialId: string): Promise<void> {
  // Get material to find file path
  const material = await getMaterialById(materialId);

  // Extract file path from URL
  const url = new URL(material.file_url);
  const filePath = url.pathname.split('/storage/v1/object/public/course-materials/')[1];

  if (filePath) {
    // Delete file from storage
    const { error: storageError } = await supabase.storage
      .from('course-materials')
      .remove([filePath]);

    if (storageError) {
      console.error('Failed to delete file from storage:', storageError);
    }
  }

  // Delete material record
  const { error } = await supabase
    .from('materials')
    .delete()
    .eq('id', materialId);

  if (error) throw error;
}

export async function getMaterialDownloadUrl(materialId: string): Promise<string> {
  // TODO: Implement signed URL generation from Supabase Storage
  const material = await getMaterialById(materialId);
  return material.file_url;
}
