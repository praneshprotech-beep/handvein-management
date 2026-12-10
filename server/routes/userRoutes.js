import { Router } from 'express'
import {
  createUser,
  deleteUser,
  getUser,
  getUserActivities,
  getUsers,
  setVerificationStatus,
  updateUser,
} from '../controllers/userController.js'
import requireRole from '../middleware/requireRole.js'

const router = Router()

router.route('/')
  .get(getUsers)
  .post(requireRole('admin'), createUser)

router.get('/activities', getUserActivities)
router.patch('/:id/verification', requireRole('admin'), setVerificationStatus)

router.route('/:id')
  .get(getUser)
  .put(requireRole('admin'), updateUser)
  .patch(requireRole('admin'), updateUser)
  .delete(requireRole('admin'), deleteUser)

export default router
