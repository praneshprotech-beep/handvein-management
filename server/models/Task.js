import mongoose from 'mongoose'

const taskAttachmentSchema = new mongoose.Schema({
  imageUrl: {
    type: String,
    required: true,
    match: /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//,
  },
  imagePublicId: {
    type: String,
    required: true,
  },
  url: {
    type: String,
  },
  publicId: {
    type: String,
  },
  originalName: {
    type: String,
    required: true,
  },
  mimeType: {
    type: String,
    required: true,
  },
  size: {
    type: Number,
    required: true,
    max: 5 * 1024 * 1024,
  },
}, { _id: true })

taskAttachmentSchema.pre('validate', function migrateLegacyCloudinaryFields() {
  if (!this.imageUrl && this.url) this.imageUrl = this.url
  if (!this.imagePublicId && this.publicId) this.imagePublicId = this.publicId
})

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 120,
  },
  description: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: '',
  },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed'],
    default: 'pending',
  },
  dueDate: {
    type: Date,
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  attachments: {
    type: [taskAttachmentSchema],
    default: [],
  },
}, { timestamps: true })

const Task = mongoose.model('Task', taskSchema)

export default Task
