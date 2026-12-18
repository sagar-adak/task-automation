import express from 'express';
import { createWorkUpdate, getWorkUpdates } from '../controllers/workUpdateController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getWorkUpdates);
router.post('/', createWorkUpdate);

export default router;
