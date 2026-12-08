import mongoose from 'mongoose';

const awardSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Award title is required'],
      unique: true,
      trim: true,
    },
    categoryGroup: {
      type: String,
      required: [true, 'Category group is required'],
      trim: true,
      default: 'General',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    eligibilityCriteria: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one eligibility criterion is required',
      },
    },
    eligibleAgeGroups: {
      type: [String],
      enum: ['8-17', '18-25', '26-40', '41+'],
      default: ['8-17', '18-25', '26-40', '41+'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Award', awardSchema);
