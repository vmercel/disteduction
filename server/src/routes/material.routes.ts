import { Router, Request, Response } from 'express';
import multer from 'multer';
import { uploadFile, deleteFile, getSignedUrl } from '../services/storage.service';
import { parseDocument } from '../services/document-parser.service';
import { createClient } from '@supabase/supabase-js';
import { logger } from '../utils/logger';

const router = Router();

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || '';

let supabase: any = null;
if (supabaseUrl && supabaseServiceKey && !supabaseServiceKey.includes('PLACEHOLDER')) {
  supabase = createClient(supabaseUrl, supabaseServiceKey);
}

// Configure multer for memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/msword',
      'application/vnd.ms-powerpoint',
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF, DOCX, and PPTX are allowed.'));
    }
  },
});

// Upload material
router.post('/upload', upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { courseId, title } = req.body;

    if (!courseId || !title) {
      return res.status(400).json({ error: 'courseId and title are required' });
    }

    // Generate unique file path
    const timestamp = Date.now();
    const sanitizedTitle = title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const fileExtension = req.file.originalname.split('.').pop();
    const filePath = `${courseId}/${timestamp}_${sanitizedTitle}.${fileExtension}`;

    // Upload file to storage
    logger.info(`Uploading file: ${filePath}`);
    const { url, path } = await uploadFile(req.file, filePath);

    // Parse document
    logger.info('Parsing document...');
    const parsedDoc = await parseDocument(req.file.buffer, req.file.mimetype);

    // Save material metadata to database
    if (!supabase) {
      throw new Error('Database not configured');
    }

    const { data: material, error: dbError } = await supabase
      .from('materials')
      .insert({
        course_id: courseId,
        title,
        file_url: url,
        file_type: req.file.mimetype,
        total_pages: parsedDoc.pages,
        parsed_content: parsedDoc.text,
        processing_status: 'ready',
      })
      .select()
      .single();

    if (dbError) {
      // Delete uploaded file if database insert fails
      await deleteFile(path);
      throw dbError;
    }

    logger.info(`Material uploaded successfully: ${material.id}`);

    res.status(201).json({
      success: true,
      data: material,
    });
  } catch (error: any) {
    logger.error('Material upload error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to upload material',
    });
  }
});

// Get materials for a course
router.get('/course/:courseId', async (req: Request, res: Response) => {
  try {
    const { courseId } = req.params;

    if (!supabase) {
      return res.json({ success: true, data: [] });
    }

    const { data: materials, error } = await supabase
      .from('materials')
      .select('*')
      .eq('course_id', courseId)
      .order('upload_date', { ascending: false });

    if (error) throw error;

    res.json({
      success: true,
      data: materials || [],
    });
  } catch (error: any) {
    logger.error('Fetch materials error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch materials',
    });
  }
});

// Get single material
router.get('/:materialId', async (req: Request, res: Response) => {
  try {
    const { materialId } = req.params;

    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { data: material, error } = await supabase
      .from('materials')
      .select('*')
      .eq('id', materialId)
      .single();

    if (error) throw error;

    if (!material) {
      return res.status(404).json({
        success: false,
        error: 'Material not found',
      });
    }

    res.json({
      success: true,
      data: material,
    });
  } catch (error: any) {
    logger.error('Fetch material error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch material',
    });
  }
});

// Delete material
router.delete('/:materialId', async (req: Request, res: Response) => {
  try {
    const { materialId } = req.params;

    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    // Get material to find file path
    const { data: material, error: fetchError } = await supabase
      .from('materials')
      .select('file_url')
      .eq('id', materialId)
      .single();

    if (fetchError) throw fetchError;

    if (!material) {
      return res.status(404).json({
        success: false,
        error: 'Material not found',
      });
    }

    // Extract file path from URL
    const urlParts = material.file_url.split('/');
    const filePath = urlParts.slice(-2).join('/'); // Get last two parts (courseId/filename)

    // Delete from storage
    await deleteFile(filePath);

    // Delete from database
    const { error: deleteError } = await supabase.from('materials').delete().eq('id', materialId);

    if (deleteError) throw deleteError;

    res.json({
      success: true,
      message: 'Material deleted successfully',
    });
  } catch (error: any) {
    logger.error('Delete material error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to delete material',
    });
  }
});

// Get signed URL for download
router.get('/:materialId/download', async (req: Request, res: Response) => {
  try {
    const { materialId } = req.params;

    if (!supabase) {
      return res.status(503).json({
        success: false,
        error: 'Database not configured',
      });
    }

    const { data: material, error } = await supabase
      .from('materials')
      .select('file_url')
      .eq('id', materialId)
      .single();

    if (error) throw error;

    if (!material) {
      return res.status(404).json({
        success: false,
        error: 'Material not found',
      });
    }

    // Extract file path from URL
    const urlParts = material.file_url.split('/');
    const filePath = urlParts.slice(-2).join('/');

    // Get signed URL (valid for 1 hour)
    const signedUrl = await getSignedUrl(filePath, 3600);

    res.json({
      success: true,
      data: { signedUrl },
    });
  } catch (error: any) {
    logger.error('Get download URL error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get download URL',
    });
  }
});

export default router;
