import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { fileURLToPath } from 'node:url';
import { ApiError } from '../utils/ApiError.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.resolve(__dirname, '../../uploads');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Where uploaded images live:
// - CLOUDINARY_URL set (production): Cloudinary, so images survive restarts
//   and redeploys. The SDK reads cloudinary://<key>:<secret>@<cloud> itself.
// - Otherwise (local dev, tests): files on disk under UPLOAD_DIR, served at /uploads.
const useCloudinary = Boolean(process.env.CLOUDINARY_URL);
const CLOUD_FOLDER = process.env.CLOUDINARY_FOLDER || 'rentit';
const CLOUD_URL_PREFIX = 'https://res.cloudinary.com/';

const ALLOWED = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const randomName = () => `${Date.now()}-${crypto.randomBytes(8).toString('hex')}`;

const storage = useCloudinary
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
      filename: (_req, file, cb) => cb(null, `${randomName()}${ALLOWED[file.mimetype]}`),
    });

const multerUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 6 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED[file.mimetype]) return cb(null, true);
    cb(ApiError.badRequest('Only JPG, PNG or WEBP images are allowed'));
  },
});

function sendToCloudinary(file) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: CLOUD_FOLDER, public_id: randomName(), resource_type: 'image' },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(file.buffer);
  });
}

/** After multer has the files in memory, push them to Cloudinary. */
async function cloudinaryStep(req, _res, next) {
  const files = req.files || (req.file ? [req.file] : []);
  try {
    for (const file of files) {
      const result = await sendToCloudinary(file);
      file.cloudUrl = result.secure_url;
      file.buffer = undefined;
    }
    next();
  } catch (err) {
    // Files that did reach Cloudinary are removed by cleanupOnError.
    console.error('Cloudinary upload failed:', err.message);
    next(new ApiError(502, 'Image upload failed, please try again'));
  }
}

/** Same shape as multer's `upload.single` / `upload.array`, usable in routes. */
export const upload = {
  single: (field) => (useCloudinary ? [multerUpload.single(field), cloudinaryStep] : multerUpload.single(field)),
  array: (field, max) =>
    useCloudinary ? [multerUpload.array(field, max), cloudinaryStep] : multerUpload.array(field, max),
};

/** Public URL stored in the database for an uploaded file. */
export const fileUrl = (file) => file.cloudUrl || `/uploads/${file.filename}`;

/** "https://res.cloudinary.com/<cloud>/image/upload/v123/rentit/abc.jpg" → "rentit/abc" */
function cloudinaryPublicId(url) {
  const match = url.match(/\/image\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-z0-9]+)?$/i);
  return match ? match[1] : null;
}

/**
 * Deletes uploaded images: files under /uploads on disk, or images on
 * Cloudinary. Ignores anything else (e.g. Google profile pictures).
 */
export function removeUploads(urls = []) {
  for (const url of urls) {
    if (typeof url !== 'string') continue;
    if (url.startsWith('/uploads/')) {
      const filePath = path.join(UPLOAD_DIR, path.basename(url));
      fs.promises.unlink(filePath).catch(() => {});
    } else if (useCloudinary && url.startsWith(CLOUD_URL_PREFIX)) {
      const publicId = cloudinaryPublicId(url);
      if (publicId) cloudinary.uploader.destroy(publicId).catch(() => {});
    }
  }
}

/** Express middleware: cleans up uploaded files if the request later fails. */
export function cleanupOnError(err, req, _res, next) {
  const files = req.files?.length ? req.files : req.file ? [req.file] : [];
  // Files that only reached memory (never stored anywhere) have nothing to remove.
  removeUploads(files.filter((f) => f.cloudUrl || f.filename).map(fileUrl));
  next(err);
}
