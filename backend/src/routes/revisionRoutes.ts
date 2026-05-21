import { Router } from 'express';
import { 
  getRevisions, 
  completeRevision, 
  rescheduleRevision 
} from '../controllers/revisionController';
import { protect } from '../middleware/auth';

const router = Router();

router.use(protect as any);

router.get('/', getRevisions as any);
router.post('/:id/complete', completeRevision as any);
router.post('/:id/reschedule', rescheduleRevision as any);

export default router;
