import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 100,
  },
  registrationId: {
    type: String,
    required: true,
    unique: true,
    immutable: true,
    trim: true,
    uppercase: true,
    maxlength: 40,
    match: /^[A-Z0-9-]+$/,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    maxlength: 254,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  phoneNumber: {
    type: String,
    required: true,
    trim: true,
    maxlength: 20,
    match: /^\+?[0-9\s().-]+$/,
    validate: {
      validator(value) {
        const digitCount = value.replace(/\D/g, '').length
        return digitCount >= 7 && digitCount <= 15
      },
      message: 'Phone number must contain 7 to 15 digits.',
    },
  },
  age: {
    type: Number,
    required: true,
    min: 1,
    max: 120,
    validate: Number.isInteger,
  },
  gender: {
    type: String,
    required: true,
    trim: true,
    enum: ['Female', 'Male', 'Non-binary', 'Prefer not to say'],
  },
  handSelection: {
    type: String,
    required: true,
    trim: true,
    enum: ['Left', 'Right', 'Both'],
  },
  verificationStatus: {
    type: String,
    required: true,
    enum: ['Pending', 'Verified', 'Rejected'],
    default: 'Pending',
  },
  enrollmentPurpose: {
    type: String,
    required: true,
    trim: true,
    minlength: 3,
    maxlength: 300,
  },
}, {
  timestamps: true,
  toJSON: {
    transform(_document, record) {
      delete record._id
      delete record.__v
      return record
    },
  },
})

const User = mongoose.model('User', userSchema)

export default User
