import mongoose from 'mongoose';

const appSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'global',
      unique: true,
    },
    reminderMinutesBefore: {
      type: Number,
      default: 5,
      min: 0,
    },
    hourlyUpdateEnabled: {
      type: Boolean,
      default: true,
    },
    hourlyUpdateIntervalMinutes: {
      type: Number,
      default: 60,
      min: 15,
    },
    workingDays: {
      type: [String],
      default: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    },
    officeStartTime: {
      type: String,
      default: '10:00',
    },
    officeEndTime: {
      type: String,
      default: '19:00',
    },
  },
  {
    timestamps: true,
  },
);

const AppSettings = mongoose.model('AppSettings', appSettingsSchema);

export default AppSettings;
