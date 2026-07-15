import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import config from '../config/index.js';
import { FILE_TYPES, MAX_FILE_SIZE } from '../constants/index.js';
import { ValidationError } from '../utils/AppError.js';

const uploadRoot = path.resolve(config.upload.path);

const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

ensureDir(uploadRoot);

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const folder = req.uploadFolder || 'general';
    const dest = path.join(uploadRoot, folder);
    ensureDir(dest);
    cb(null, dest);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uuidv4()}${ext}`);
  },
});

const fileFilter = (allowedTypes) => (_req, file, cb) => {
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ValidationError(`File type ${file.mimetype} is not allowed`), false);
  }
};

const createUploader = ({
  allowedTypes = [...FILE_TYPES.IMAGE, ...FILE_TYPES.DOCUMENT],
  maxSize = MAX_FILE_SIZE,
  fieldName = 'file',
  maxCount = 1,
} = {}) => {
  const upload = multer({
    storage,
    limits: { fileSize: maxSize },
    fileFilter: fileFilter(allowedTypes),
  });

  if (maxCount === 1) {
    return upload.single(fieldName);
  }
  return upload.array(fieldName, maxCount);
};

const uploadImage = createUploader({
  allowedTypes: FILE_TYPES.IMAGE,
  fieldName: 'image',
});

const uploadDocument = createUploader({
  allowedTypes: FILE_TYPES.DOCUMENT,
  fieldName: 'document',
});

const uploadAny = createUploader({
  fieldName: 'file',
});

export { createUploader, uploadImage, uploadDocument, uploadAny, uploadRoot };
