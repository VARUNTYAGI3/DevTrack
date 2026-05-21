import mongoose, { Schema, Document } from 'mongoose';

export interface IProblem extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  platform: 'LeetCode' | 'CodeChef' | 'Codeforces' | 'GeeksforGeeks';
  topic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  notes?: string;
  revisionStatus: 'None' | 'For Revision' | 'Revised';
  solvedAt: Date;
}

const ProblemSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  platform: { 
    type: String, 
    required: true, 
    enum: ['LeetCode', 'CodeChef', 'Codeforces', 'GeeksforGeeks'] 
  },
  topic: { type: String, required: true, trim: true },
  difficulty: { 
    type: String, 
    required: true, 
    enum: ['Easy', 'Medium', 'Hard'] 
  },
  notes: { type: String, default: '' },
  revisionStatus: { 
    type: String, 
    required: true, 
    enum: ['None', 'For Revision', 'Revised'], 
    default: 'None' 
  },
  solvedAt: { type: Date, default: Date.now }
});

export default mongoose.model<IProblem>('Problem', ProblemSchema);
