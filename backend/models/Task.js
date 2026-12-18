import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    startTime: {
      type: String,
      required: [true, 'Start time (HH:mm) is required'],
      trim: true,
    },
    endTime: {
      type: String,
      default: '',
      trim: true,
    },
    target: {
      type: String,
      default: 'Daily target',
      trim: true,
    },
    targetCount: {
      type: Number,
      default: 1,
      min: 1,
    },
    targetUnit: {
      type: String,
      default: 'tasks',
      trim: true,
    },
    achievedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    note: {
      type: String,
      default: '',
      trim: true,
    },
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: ['Pending', 'In Progress', 'Completed', 'Overdue'],
      default: 'Pending',
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Assigned employee reference is required'],
    },
    assignedEmployeeId: {
      type: String,
      required: [true, 'Assigned employee ID is required'],
      uppercase: true,
      trim: true,
    },
    schedule: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Schedule',
      default: null,
    },
    category: {
      type: String,
      default: 'calls',
      trim: true,
    },
    isBreak: {
      type: Boolean,
      default: false,
    },
    recurrence: {
      type: String,
      enum: ['daily', 'weekdays', 'once'],
      default: 'daily',
    },
    reminderMinutesBefore: {
      type: Number,
      default: 5,
      min: 0,
    },
    dateKey: {
      type: String,
      required: [true, 'IST dateKey (YYYY-MM-DD) is required'],
      index: true,
    },
    startedAt: {
      type: String,
      default: null,
    },
    completedAt: {
      type: String,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

taskSchema.index({ assignedEmployeeId: 1, dateKey: 1 });
taskSchema.index(
  { schedule: 1, dateKey: 1 },
  { unique: true, partialFilterExpression: { schedule: { $type: 'objectId' } } },
);

const Task = mongoose.model('Task', taskSchema);

export default Task;
