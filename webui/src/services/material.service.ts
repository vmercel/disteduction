import { supabase } from '../lib/supabase';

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

export async function uploadMaterial(courseId: string, title: string, file: File, totalPages: number): Promise<Material> {
  const fileExt = file.name.split('.').pop();
  const fileName = `${courseId}/${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from('course-materials')
    .upload(fileName, file, { contentType: file.type, upsert: false });

  if (uploadError) throw uploadError;

  const { data: { publicUrl } } = supabase.storage.from('course-materials').getPublicUrl(fileName);

  const { data, error } = await supabase
    .from('materials')
    .insert({
      course_id: courseId,
      title,
      file_url: publicUrl,
      file_type: file.type,
      total_pages: totalPages,
      processing_status: 'ready',
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getCourseMaterials(courseId: string): Promise<Material[]> {
  const { data, error } = await supabase.from('materials').select('*').eq('course_id', courseId).order('upload_date', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getMaterialById(materialId: string): Promise<Material> {
  const { data, error } = await supabase.from('materials').select('*').eq('id', materialId).single();
  if (error) throw error;
  return data;
}

export async function deleteMaterial(materialId: string): Promise<void> {
  const material = await getMaterialById(materialId);
  const url = new URL(material.file_url);
  const filePath = url.pathname.split('/storage/v1/object/public/course-materials/')[1];

  if (filePath) {
    await supabase.storage.from('course-materials').remove([filePath]);
  }

  const { error } = await supabase.from('materials').delete().eq('id', materialId);
  if (error) throw error;
}

