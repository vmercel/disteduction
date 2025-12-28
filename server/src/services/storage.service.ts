import { createClient } from '@supabase/supabase-js';
import { logger } from '../utils/logger';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || '';

let supabase: any = null;

if (!supabaseUrl || !supabaseServiceKey || supabaseServiceKey.includes('PLACEHOLDER')) {
  logger.warn('Supabase storage not configured - file upload features will be disabled');
  logger.warn('Please add valid SUPABASE_SERVICE_KEY to server/.env to enable storage');
} else {
  supabase = createClient(supabaseUrl, supabaseServiceKey);
}

const MATERIALS_BUCKET = 'materials';

export async function uploadFile(
  file: Express.Multer.File,
  path: string
): Promise<{ url: string; path: string }> {
  if (!supabase) {
    throw new Error('Supabase storage not configured. Please add SUPABASE_SERVICE_KEY to .env');
  }

  try {
    const { data, error } = await supabase.storage
      .from(MATERIALS_BUCKET)
      .upload(path, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (error) {
      logger.error('File upload error:', error);
      throw new Error(`File upload failed: ${error.message}`);
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from(MATERIALS_BUCKET)
      .getPublicUrl(data.path);

    return {
      url: publicUrlData.publicUrl,
      path: data.path,
    };
  } catch (error: any) {
    logger.error('Upload file error:', error);
    throw error;
  }
}

export async function deleteFile(path: string): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase storage not configured');
  }

  try {
    const { error } = await supabase.storage.from(MATERIALS_BUCKET).remove([path]);

    if (error) {
      logger.error('File deletion error:', error);
      throw new Error(`File deletion failed: ${error.message}`);
    }

    logger.info(`File deleted: ${path}`);
  } catch (error: any) {
    logger.error('Delete file error:', error);
    throw error;
  }
}

export async function getSignedUrl(path: string, expiresIn: number = 3600): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase storage not configured');
  }

  try {
    const { data, error } = await supabase.storage
      .from(MATERIALS_BUCKET)
      .createSignedUrl(path, expiresIn);

    if (error) {
      logger.error('Get signed URL error:', error);
      throw new Error(`Failed to get signed URL: ${error.message}`);
    }

    return data.signedUrl;
  } catch (error: any) {
    logger.error('Get signed URL error:', error);
    throw error;
  }
}

// Initialize storage bucket (run once)
export async function initializeStorageBucket(): Promise<void> {
  if (!supabase) {
    logger.warn('Skipping storage bucket initialization - Supabase not configured');
    return;
  }

  try {
    // Check if bucket exists
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some((b: any) => b.name === MATERIALS_BUCKET);

    if (!bucketExists) {
      // Create bucket
      const { error } = await supabase.storage.createBucket(MATERIALS_BUCKET, {
        public: false,
        fileSizeLimit: 104857600, // 100MB
        allowedMimeTypes: [
          'application/pdf',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'application/vnd.openxmlformats-officedocument.presentationml.presentation',
          'application/msword',
          'application/vnd.ms-powerpoint',
        ],
      });

      if (error) {
        logger.error('Bucket creation error:', error);
      } else {
        logger.info(`Storage bucket '${MATERIALS_BUCKET}' created successfully`);
      }
    } else {
      logger.info(`Storage bucket '${MATERIALS_BUCKET}' already exists`);
    }
  } catch (error: any) {
    logger.error('Initialize storage bucket error:', error);
  }
}
