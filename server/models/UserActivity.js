import mongoose from 'mongoose'

const userActivitySchema = new mongoose.Schema({
  userName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  userId: {
    type: String,
    required: true,
    trim: true,
    maxlength: 40,
  },
  activityType: {
    type: String,
    required: true,
    enum: ['registered', 'profile_updated', 'deleted', 'verification_updated'],
  },
  verificationStatus: {
    type: String,
    required: true,
    enum: ['Pending', 'Verified', 'Rejected'],
  },
}, { timestamps: { createdAt: true, updatedAt: false } })

userActivitySchema.index({ createdAt: -1 })

const UserActivity = mongoose.model('UserActivity', userActivitySchema)

export default UserActivity
