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
import uploadTaskAttachments, { uploadTaskCreation } from '../middleware/uploadTaskAttachments.js'

const router = Router()

router.route('/')
  .get(getTasks)
  .post(uploadTaskCreation, requireJsonObject, createTask)

router.route('/:id')
  .get(getTask)
  .put(requireJsonObject, updateTask)
  .patch(requireJsonObject, updateTask)
  .delete(deleteTask)

router.post('/:id/attachments', uploadTaskAttachments.array('attachments', 5), addTaskAttachments)

export default router
