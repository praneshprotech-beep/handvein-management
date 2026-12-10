import { Router } from 'express'
import {
  createUser,
  deleteUser,
  getUser,
  getUsers,
  updateUser,
} from '../controllers/userController.js'
import requireRole from '../middleware/requireRole.js'

const router = Router()

router.route('/')
  .get(getUsers)
  .post(requireRole('admin'), createUser)

router.route('/:id')
  .get(getUser)
  .put(requireRole('admin'), updateUser)
  .patch(requireRole('admin'), updateUser)
  .delete(requireRole('admin'), deleteUser)

export default router
