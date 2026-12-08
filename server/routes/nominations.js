import express from 'express';
import { createNomination, getMyNominations } from '../controllers/nominationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.post('/', createNomination);
router.get('/me', getMyNominations);

export default router;
