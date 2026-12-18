import express from 'express';
import {
  createSchedule,
  deleteSchedule,
  getSchedules,
  updateSchedule,
} from '../controllers/scheduleController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getSchedules);
router.post('/', authorizeRoles('admin'), createSchedule);
router.patch('/:id', authorizeRoles('admin'), updateSchedule);
router.delete('/:id', authorizeRoles('admin'), deleteSchedule);

export default router;
