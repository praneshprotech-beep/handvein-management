import multer from 'multer'

const MAX_FILE_SIZE = 5 * 1024 * 1024
const MAX_FILES = 5
const allowedImageTypes = new Set([
  'image/avif',
  'image/bmp',
  'image/gif',
  'image/jpeg',
  'image/png',
  'image/tiff',
  'image/webp',
])

const uploadTaskAttachments = multer({
  storage: multer.memoryStorage(),
  fileFilter(_request, file, callback) {
    if (allowedImageTypes.has(file.mimetype)) {
      callback(null, true)
      return
    }

    const error = new Error('Task attachments must be supported image files.')
    error.status = 400
    callback(error)
  },
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: MAX_FILES,
    fields: 5,
  },
})

export const uploadTaskCreation = uploadTaskAttachments.fields([
  { name: 'file', maxCount: 1 },
  { name: 'attachments', maxCount: 5 },
])

export default uploadTaskAttachments
