import pdf from 'pdf-parse';
import mammoth from 'mammoth';
import { logger } from '../utils/logger';

export interface ParsedDocument {
  text: string;
  pages?: number;
  metadata?: any;
}

export async function parsePDF(buffer: Buffer): Promise<ParsedDocument> {
  try {
    const data = await pdf(buffer);

    return {
      text: data.text,
      pages: data.numpages,
      metadata: data.info,
    };
  } catch (error: any) {
    logger.error('PDF parsing error:', error);
    throw new Error(`Failed to parse PDF: ${error.message}`);
  }
}

export async function parseDOCX(buffer: Buffer): Promise<ParsedDocument> {
  try {
    const result = await mammoth.extractRawText({ buffer });

    return {
      text: result.value,
      pages: undefined, // DOCX doesn't have fixed pages
      metadata: {},
    };
  } catch (error: any) {
    logger.error('DOCX parsing error:', error);
    throw new Error(`Failed to parse DOCX: ${error.message}`);
  }
}

export async function parsePPTX(buffer: Buffer): Promise<ParsedDocument> {
  // For now, we'll return a placeholder
  // Full PPTX parsing requires additional libraries like 'officegen' or custom implementation
  logger.warn('PPTX parsing not fully implemented yet');

  return {
    text: '[PPTX content - full parsing to be implemented]',
    pages: undefined,
    metadata: {},
  };
}

export async function parseDocument(
  buffer: Buffer,
  mimeType: string
): Promise<ParsedDocument> {
  switch (mimeType) {
    case 'application/pdf':
      return parsePDF(buffer);

    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    case 'application/msword':
      return parseDOCX(buffer);

    case 'application/vnd.openxmlformats-officedocument.presentationml.presentation':
    case 'application/vnd.ms-powerpoint':
      return parsePPTX(buffer);

    default:
      throw new Error(`Unsupported file type: ${mimeType}`);
  }
}

export function extractPageRange(text: string, startPage: number, endPage: number): string {
  // This is a simplified implementation
  // Real page extraction would need more sophisticated parsing
  const lines = text.split('\n');
  const totalLines = lines.length;
  const linesPerPage = Math.ceil(totalLines / 10); // Rough estimate

  const startLine = (startPage - 1) * linesPerPage;
  const endLine = endPage * linesPerPage;

  return lines.slice(startLine, endLine).join('\n');
}
