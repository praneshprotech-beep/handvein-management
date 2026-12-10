import UserActivity from '../models/UserActivity.js'

export async function recordUserActivity(request, activityType, user) {
  await UserActivity.create({
    userName: user.fullName,
    userId: user.registrationId,
    activityType,
    verificationStatus: user.verificationStatus || 'Pending',
  })
}

export function notifyUserRecordsChanged(request) {
  request.app?.get('io')?.emit('records:changed')
}
