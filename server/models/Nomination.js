import mongoose from 'mongoose';

const guardianSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    relationship: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
  },
  { _id: false }
);

const nominationSchema = new mongoose.Schema(
  {
    nominationId: {
      type: String,
      required: true,
      unique: true,
    },
    nominatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    award: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Award',
      required: true,
    },
    nominationType: {
      type: String,
      enum: ['self', 'someone'],
      required: true,
    },
    nomineeName: {
      type: String,
      required: true,
      trim: true,
    },
    ageGroup: {
      type: String,
      enum: ['8-17', '18-25', '26-40', '41+'],
      required: true,
    },
    mobile: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    socialMediaUrl: {
      type: String,
      required: true,
      trim: true,
    },
    biography: {
      type: String,
      required: true,
      trim: true,
      minlength: 20,
    },
    guardian: {
      type: guardianSchema,
      required: function () {
        return this.ageGroup === '8-17';
      },
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending',
    },
    adminRemarks: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

nominationSchema.index({ nominatedBy: 1, award: 1 }, { unique: true });
nominationSchema.index({ award: 1, email: 1 }, { unique: true });

export default mongoose.model('Nomination', nominationSchema);
