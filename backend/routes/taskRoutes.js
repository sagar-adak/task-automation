import express from 'express';
import {
  createTask,
  deleteTask,
  getMyTasks,
  getTaskById,
  getTasks,
  updateTask,
  updateTaskProgress,
  updateTaskStatus,
} from '../controllers/taskController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', authorizeRoles('admin'), createTask);
router.get('/', getTasks);
router.get('/my-tasks', getMyTasks);
router.get('/:id', getTaskById);
router.patch('/:id', authorizeRoles('admin'), updateTask);
router.patch('/:id/status', updateTaskStatus);
router.patch('/:id/progress', updateTaskProgress);
router.delete('/:id', authorizeRoles('admin'), deleteTask);

export default router;
