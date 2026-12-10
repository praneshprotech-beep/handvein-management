import { z } from 'zod'

export const handVeinSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter the user’s full name.').max(100, 'Name must be 100 characters or fewer.'),
  registrationId: z.union([
    z.string().trim().min(2, 'Enter a registration ID.').max(40, 'Registration ID must be 40 characters or fewer.').regex(/^[A-Za-z0-9-]+$/, 'Use letters, numbers, and hyphens only.'),
    z.literal(''),
  ]).optional(),
  email: z.string().trim().email('Enter a valid email address.').max(254, 'Email address is too long.'),
  phoneNumber: z.string().trim().min(1, 'Enter a phone number.').max(20, 'Phone number is too long.')
    .regex(/^\+?[0-9\s().-]+$/, 'Enter a valid phone number.')
    .refine((value) => {
      const digits = value.replace(/\D/g, '').length
      return digits >= 7 && digits <= 15
    }, 'Phone number must contain 7 to 15 digits.'),
  age: z.number().int('Age must be a whole number.').min(1, 'Age must be at least 1.').max(120, 'Age must be 120 or younger.'),
  gender: z.string().min(1, 'Select a gender.'),
  handSelection: z.string().min(1, 'Select a hand.'),
  enrollmentPurpose: z.string().trim().min(3, 'Enter an enrollment purpose.').max(300, 'Purpose must be 300 characters or fewer.'),
})
