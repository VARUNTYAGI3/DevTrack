import { Router } from 'express';
import { getProfile, updateProfile } from '../controllers/profileController';
import { protect } from '../middleware/auth';

const router = Router();

router.use(protect as any);

router.get('/', getProfile as any);
router.put('/', updateProfile as any);

export default router;
