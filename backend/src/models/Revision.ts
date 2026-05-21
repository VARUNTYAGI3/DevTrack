import mongoose, { Schema, Document } from 'mongoose';

export interface IRevision extends Document {
  userId: mongoose.Types.ObjectId;
  problemId: mongoose.Types.ObjectId;
  scheduledDate: Date;
  status: 'Pending' | 'Completed';
  notes?: string;
  createdAt: Date;
}

const RevisionSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  problemId: { type: Schema.Types.ObjectId, ref: 'Problem', required: true },
  scheduledDate: { type: Date, required: true },
  status: { 
    type: String, 
    required: true, 
    enum: ['Pending', 'Completed'], 
    default: 'Pending' 
  },
  notes: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model<IRevision>('Revision', RevisionSchema);
