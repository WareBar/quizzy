// Fastify plugin that decorates the instance with `uploadFile`,
// uploading a file to Supabase storage and returning its public link.

import fp from 'fastify-plugin';
import { createClient } from '@supabase/supabase-js';
import type { FastifyInstance } from 'fastify';
import { BadRequestError, InternalServerError } from '../errors.js';

export interface UploadedFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

export interface UploadResult {
  message: string;
  url: string;
}

declare module 'fastify' {
  interface FastifyInstance {
    uploadFile: (file: UploadedFile) => Promise<UploadResult>;
  }
}

const MAX_SIZE_MB = 50;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;
const UPLOAD_FOLDER = 'quizzy/uploads';

function verifyFileSize(file: UploadedFile) {
  if (!file) {
    throw new BadRequestError('NO_FILE_PROVIDED', 'Please provide file to upload');
  }

  if (!file.size || file.buffer?.length === 0) {
    throw new BadRequestError('FILE_EMPTY', 'The file is empty');
  }

  if (file.size > MAX_SIZE_BYTES) {
    throw new BadRequestError(
      'FILE_TOO_LARGE',
      `File exceeds ${MAX_SIZE_MB} MB limit (${(file.size / 1024 ** 2).toFixed(1)} MB).`
    );
  }
}

function sanitizeFilename(originalname: string) {
  const base = originalname.replace(/^.*[\\/]/, '');
  const dotIndex = base.lastIndexOf('.');
  const name = dotIndex > 0 ? base.slice(0, dotIndex) : base;
  const ext = dotIndex > 0 ? base.slice(dotIndex) : '';
  const safeName = name.replace(/[^a-zA-Z0-9._-]/g, '_') || 'file';
  const safeExt = ext.replace(/[^a-zA-Z0-9.]/g, '_');
  return { safeName, safeExt };
}

export default fp(async (fastify: FastifyInstance) => {
  const supabase = createClient(fastify.config.SUPABASE_URL, fastify.config.SUPABASE_KEY);
  const bucket = fastify.config.SUPABASE_BUCKET;

  fastify.decorate('uploadFile', async (file: UploadedFile): Promise<UploadResult> => {
    verifyFileSize(file);

    const { safeName, safeExt } = sanitizeFilename(file.originalname);
    const filePath = `${UPLOAD_FOLDER}/${safeName}_${Date.now()}${safeExt}`;

    const { error } = await supabase.storage
      .from(bucket)
      .upload(filePath, file.buffer, { contentType: file.mimetype });

    if (error) {
      throw new InternalServerError(
        'FILE_UPLOAD_ERROR',
        `Error uploading ${file.originalname}: ${error.message}`
      );
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);

    return {
      message: `${file.originalname} is successfully uploaded`,
      url: data.publicUrl,
    };
  });
});
