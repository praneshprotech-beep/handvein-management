import { Readable } from 'node:stream'
import getCloudinary from '../config/cloudinary.js'

function uploadBuffer(buffer) {
  return new Promise((resolve, reject) => {
    const uploadStream = getCloudinary().uploader.upload_stream(
      { folder: 'hand-vein/tasks', resource_type: 'image' },
      (error, result) => {
        if (error) {
          reject(error)
          return
        }
        if (!result?.secure_url?.startsWith('https://')) {
          reject(new Error('Cloudinary did not return a secure HTTPS image URL.'))
          return
        }
        resolve(result)
      },
    )

    const source = Readable.from([buffer])
    source.on('error', reject)
    uploadStream.on('error', reject)
    source.pipe(uploadStream)
  })
}

export async function storeTaskAttachment(file) {
  const result = await uploadBuffer(file.buffer)
  return {
    imageUrl: result.secure_url,
    imagePublicId: result.public_id,
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
  }
}

export async function removeTaskAttachments(attachments) {
  if (!attachments.length) return

  const cloudinary = getCloudinary()
  const results = await Promise.allSettled(
    attachments.map(({ imagePublicId, publicId }) => (
      cloudinary.uploader.destroy(imagePublicId || publicId, { resource_type: 'image' })
    )),
  )

  for (const result of results) {
    if (result.status === 'rejected') {
      console.error('Unable to remove a Cloudinary image after a failed task save.', result.reason)
    }
  }
}
