import express from 'express';
import { getAwards } from '../controllers/awardController.js';

const router = express.Router();

router.get('/', getAwards);

export default router;
