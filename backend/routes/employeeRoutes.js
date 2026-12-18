import express from 'express';
import {
  approveEmployee,
  createEmployee,
  deleteEmployee,
  getEmployees,
  getPendingEmployees,
  rejectEmployee,
  updateEmployee,
  updateEmployeeStatus,
} from '../controllers/employeeController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getEmployees);
router.get('/pending', authorizeRoles('admin'), getPendingEmployees);
router.post('/', authorizeRoles('admin'), createEmployee);
router.patch('/:id/approve', authorizeRoles('admin'), approveEmployee);
router.patch('/:id/reject', authorizeRoles('admin'), rejectEmployee);
router.patch('/:id/status', authorizeRoles('admin'), updateEmployeeStatus);
router.patch('/:id', authorizeRoles('admin'), updateEmployee);
router.delete('/:id', authorizeRoles('admin'), deleteEmployee);

export default router;
