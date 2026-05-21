import { Response } from 'express';
import Revision from '../models/Revision';
import Problem from '../models/Problem';
import { AuthRequest } from '../middleware/auth';

export const getRevisions = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    // Find all revisions for user, populate problem details
    const revisions = await Revision.find({ userId })
      .populate('problemId')
      .sort({ scheduledDate: 1 });

    // Filter out revisions whose referenced problems no longer exist
    const validRevisions = revisions.filter(r => r.problemId !== null);

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const overdue = validRevisions.filter(r => 
      r.status === 'Pending' && r.scheduledDate < startOfToday
    );

    const today = validRevisions.filter(r => 
      r.status === 'Pending' && r.scheduledDate >= startOfToday && r.scheduledDate <= endOfToday
    );

    const upcoming = validRevisions.filter(r => 
      r.status === 'Pending' && r.scheduledDate > endOfToday
    );

    const completed = validRevisions.filter(r => r.status === 'Completed');

    res.json({
      overdue,
      today,
      upcoming,
      completed
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error fetching revisions' });
  }
};

export const completeRevision = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    const revision = await Revision.findOne({ _id: id, userId });
    if (!revision) {
      res.status(404).json({ message: 'Revision task not found' });
      return;
    }

    revision.status = 'Completed';
    await revision.save();

    // Update the associated problem revision status to 'Revised'
    await Problem.updateOne(
      { _id: revision.problemId },
      { revisionStatus: 'Revised' }
    );

    res.json({ message: 'Revision task completed', revision });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error completing revision task' });
  }
};

export const rescheduleRevision = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { newDate } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    if (!newDate) {
      res.status(400).json({ message: 'Please provide a valid rescheduled date' });
      return;
    }

    const revision = await Revision.findOne({ _id: id, userId });
    if (!revision) {
      res.status(404).json({ message: 'Revision task not found' });
      return;
    }

    revision.scheduledDate = new Date(newDate);
    revision.status = 'Pending'; // Reactivate if it was completed
    await revision.save();

    // Revert associated problem revision status to 'For Revision'
    await Problem.updateOne(
      { _id: revision.problemId },
      { revisionStatus: 'For Revision' }
    );

    res.json({ message: 'Revision task rescheduled successfully', revision });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Error rescheduling revision task' });
  }
};
