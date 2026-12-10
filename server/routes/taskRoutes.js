import { Router } from 'express'
import {
  addTaskAttachments,
  createTask,
  deleteTask,
  getTask,
  getTasks,
  updateTask,
} from '../controllers/taskController.js'
import requireJsonObject from '../middleware/requireJsonObject.js'
import requireRole from '../middleware/requireRole.js'
import uploadTaskAttachments, { uploadTaskCreation } from '../middleware/uploadTaskAttachments.js'

const router = Router()

router.route('/')
  .get(getTasks)
  .post(requireRole('admin'), uploadTaskCreation, requireJsonObject, createTask)

router.route('/:id')
  .get(getTask)
  .put(requireRole('admin'), requireJsonObject, updateTask)
  .patch(requireRole('admin'), requireJsonObject, updateTask)
  .delete(requireRole('admin'), deleteTask)

router.post('/:id/attachments', requireRole('admin'), uploadTaskAttachments.array('attachments', 5), addTaskAttachments)

export default router
