import { Router } from 'express';
import { generateRoadmap } from '../controllers/aiController';
import { protect } from '../middleware/auth';

const router = Router();

router.use(protect as any);

router.post('/roadmap', generateRoadmap as any);

export default router;
