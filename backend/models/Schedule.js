import mongoose from 'mongoose';

const scheduleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Schedule title is required'],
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
    priority: {
      type: String,
      enum: ['High', 'Medium', 'Low'],
      default: 'Medium',
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
      required: [true, 'Assigned employee is required'],
    },
    assignedEmployeeId: {
      type: String,
      required: [true, 'Assigned employee ID is required'],
      uppercase: true,
      trim: true,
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
    timezone: {
      type: String,
      default: 'Asia/Kolkata',
    },
    isActive: {
      type: Boolean,
      default: true,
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

const Schedule = mongoose.model('Schedule', scheduleSchema);

export default Schedule;
