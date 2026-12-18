import mongoose from 'mongoose';

const workUpdateSchema = new mongoose.Schema(
  {
    employee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      default: null,
    },
    employeeId: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    employeeName: {
      type: String,
      required: true,
      trim: true,
    },
    dateKey: {
      type: String,
      required: true,
      index: true,
    },
    summary: {
      type: String,
      required: [true, 'Work update summary is required'],
      trim: true,
    },
    callsDone: {
      type: Number,
      default: 0,
      min: 0,
    },
    leadsGenerated: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

const WorkUpdate = mongoose.model('WorkUpdate', workUpdateSchema);

export default WorkUpdate;
