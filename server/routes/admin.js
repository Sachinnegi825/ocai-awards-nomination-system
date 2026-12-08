import express from 'express';
import {
  createAward,
  getAdminAwards,
  getAdminUserById,
  getAdminUsers,
  getAllNominations,
  getDashboardStats,
  updateAward,
  updateNominationStatus,
} from '../controllers/adminController.js';
import { authorizeRole, protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, authorizeRole('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/nominations', getAllNominations);
router.patch('/nominations/:id/status', updateNominationStatus);
router.get('/awards', getAdminAwards);
router.post('/awards', createAward);
router.patch('/awards/:id', updateAward);
router.get('/users', getAdminUsers);
router.get('/users/:id', getAdminUserById);

export default router;
