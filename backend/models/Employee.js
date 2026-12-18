import mongoose from 'mongoose';

const employeeSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      required: [true, 'Employee ID is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Employee name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true,
    },
    department: {
      type: String,
      default: 'Operations',
      trim: true,
    },
    phone: {
      type: String,
      default: '',
      trim: true,
    },
    shift: {
      type: String,
      default: '10:00 AM - 07:00 PM IST',
      trim: true,
    },
    avatarColor: {
      type: String,
      default: 'bg-indigo-600',
    },
    status: {
      type: String,
      enum: ['pending', 'active', 'rejected', 'inactive', 'Active', 'Inactive', 'Pending Approval'],
      default: 'pending',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

const Employee = mongoose.model('Employee', employeeSchema);

export default Employee;
