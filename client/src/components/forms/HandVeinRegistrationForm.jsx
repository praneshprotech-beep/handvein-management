import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { handVeinSchema } from '../../lib/handVeinSchema'
import { Button } from '../ui/Button'

function FormField({ id, label, error, children }) {
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <span className="field-error" id={`${id}-error`}>{error.message}</span>}
    </div>
  )
}

export default function HandVeinRegistrationForm({
  users,
  onRegister,
  initialValues,
  onCancel,
}) {
  const isEditing = Boolean(initialValues)
  const [successMessage, setSuccessMessage] = useState('')
  const [formMessage, setFormMessage] = useState('')
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: initialValues,
    resolver: zodResolver(handVeinSchema),
    mode: 'onSubmit',
  })

  async function submitRegistration(values) {
    setSuccessMessage('')
    setFormMessage('')

    const duplicateId = values.registrationId
      ? users.some(
        (user) => user.registrationId !== initialValues?.registrationId
          && user.registrationId.toLowerCase() === values.registrationId.toLowerCase(),
      )
      : false
    if (duplicateId) {
      setError('registrationId', { type: 'manual', message: 'This registration ID is already in use.' })
      return
    }

    const duplicateEmail = users.some(
      (user) => user.registrationId !== initialValues?.registrationId
        && user.email.toLowerCase() === values.email.toLowerCase(),
    )
    if (duplicateEmail) {
      setError('email', { type: 'manual', message: 'This email is already registered.' })
      return
    }

    try {
      const savedUser = await onRegister(values)
      if (!isEditing) reset()
      const registrationId = savedUser?.registrationId
      setSuccessMessage(
        `${values.fullName} was ${isEditing ? 'updated' : 'registered'} successfully.${registrationId ? ` User ID: ${registrationId}` : ''}`,
      )
    } catch (error) {
      setFormMessage(error.message || 'Registration could not be saved. Please try again.')
    }
  }

  return (
    <form className="registration-form" noValidate onSubmit={handleSubmit(submitRegistration)}>
      <div className="form-section-heading">
        <div><h2>{isEditing ? 'Edit user' : 'User details'}</h2><p>{isEditing ? 'Update the user information below.' : 'Fill in the information below. Your unique user ID is assigned when saved.'}</p></div>
      </div>

      <div className="form-fields-grid">
        <FormField id="fullName" label="Full Name" error={errors.fullName}>
          <input id="fullName" autoComplete="name" placeholder="e.g. Alex Morgan" aria-invalid={Boolean(errors.fullName)} aria-describedby={errors.fullName ? 'fullName-error' : undefined} {...register('fullName')} />
        </FormField>
        {isEditing && (
          <FormField id="registrationId" label="Registration ID" error={errors.registrationId}>
            <input id="registrationId" readOnly aria-invalid={Boolean(errors.registrationId)} aria-describedby={errors.registrationId ? 'registrationId-error' : undefined} {...register('registrationId')} />
          </FormField>
        )}
        <FormField id="email" label="Email address" error={errors.email}>
          <input id="email" type="email" autoComplete="email" placeholder="name@example.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} {...register('email')} />
        </FormField>
        <FormField id="phoneNumber" label="Phone number" error={errors.phoneNumber}>
          <input id="phoneNumber" type="tel" autoComplete="tel" placeholder="+1 555 010 2040" aria-invalid={Boolean(errors.phoneNumber)} aria-describedby={errors.phoneNumber ? 'phoneNumber-error' : undefined} {...register('phoneNumber')} />
        </FormField>
        <FormField id="age" label="Age" error={errors.age}>
          <input id="age" type="number" min="1" max="120" inputMode="numeric" placeholder="e.g. 32" aria-invalid={Boolean(errors.age)} aria-describedby={errors.age ? 'age-error' : undefined} {...register('age', { valueAsNumber: true })} />
        </FormField>
        <FormField id="gender" label="Gender" error={errors.gender}>
          <select id="gender" defaultValue="" aria-invalid={Boolean(errors.gender)} aria-describedby={errors.gender ? 'gender-error' : undefined} {...register('gender')}>
            <option value="" disabled>Select gender</option>
            <option value="Female">Female</option>
            <option value="Male">Male</option>
            <option value="Non-binary">Non-binary</option>
            <option value="Prefer not to say">Prefer not to say</option>
          </select>
        </FormField>
        <FormField id="handSelection" label="Hand selection" error={errors.handSelection}>
          <select id="handSelection" defaultValue="" aria-invalid={Boolean(errors.handSelection)} aria-describedby={errors.handSelection ? 'handSelection-error' : undefined} {...register('handSelection')}>
            <option value="" disabled>Select a hand</option>
            <option value="Left">Left hand</option>
            <option value="Right">Right hand</option>
          </select>
        </FormField>
        <FormField id="enrollmentPurpose" label="Enrollment purpose" error={errors.enrollmentPurpose}>
          <textarea id="enrollmentPurpose" rows="3" placeholder="Describe the access or verification purpose" aria-invalid={Boolean(errors.enrollmentPurpose)} aria-describedby={errors.enrollmentPurpose ? 'enrollmentPurpose-error' : undefined} {...register('enrollmentPurpose')} />
        </FormField>
      </div>

      {successMessage && (
        <p className="form-success" role="status">{successMessage}</p>
      )}
      {formMessage && <p className="form-alert" role="alert">{formMessage}</p>}
      <div className="form-actions">
        {isEditing ? (
          <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        ) : (
          <Button type="button" variant="secondary" onClick={() => { reset(); setSuccessMessage(''); setFormMessage('') }}>Clear form</Button>
        )}
        <Button type="submit" variant="primary" disabled={isSubmitting}>{isEditing ? 'Save changes' : 'Register user'}</Button>
      </div>
    </form>
  )
}
