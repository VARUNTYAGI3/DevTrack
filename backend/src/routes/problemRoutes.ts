import { Router } from 'express';
import { 
  createProblem, 
  getProblems, 
  updateProblem, 
  deleteProblem, 
  getDashboardStats 
} from '../controllers/problemController';
import { protect } from '../middleware/auth';

const router = Router();

// Apply auth protection middleware to all endpoints in this router
router.use(protect as any);

router.get('/stats', getDashboardStats as any);
router.get('/', getProblems as any);
router.post('/', createProblem as any);
router.put('/:id', updateProblem as any);
router.delete('/:id', deleteProblem as any);

export default router;
