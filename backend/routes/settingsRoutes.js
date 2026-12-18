import express from 'express';
import { getGlobalSettings, updateGlobalSettings } from '../controllers/settingsController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getGlobalSettings);
router.patch('/', authorizeRoles('admin'), updateGlobalSettings);

export default router;
