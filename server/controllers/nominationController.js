import crypto from 'crypto';
import mongoose from 'mongoose';
import Award from '../models/Award.js';
import Nomination from '../models/Nomination.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

export const createNomination = asyncHandler(async (req, res) => {
  const {
    awardId,
    nominationType,
    nomineeName,
    ageGroup,
    mobile,
    email,
    socialMediaUrl,
    biography,
    guardian,
  } = req.body;

  if (!awardId || !mongoose.Types.ObjectId.isValid(awardId)) {
    throw new AppError('Valid award category is required.', 400);
  }
  if (!['self', 'someone'].includes(nominationType)) {
    throw new AppError('Nomination type must be self or someone.', 400);
  }
  if (!nomineeName || !mobile || !email || !socialMediaUrl) {
    throw new AppError('All nominee contact fields are required.', 400);
  }
  if (!['8-17', '18-25', '26-40', '41+'].includes(ageGroup)) {
    throw new AppError('Please select a valid age group.', 400);
  }
  if (!biography || biography.trim().length < 20) {
    throw new AppError('Biography must be at least 20 characters.', 400);
  }

  if (ageGroup === '8-17') {
    if (!guardian || !guardian.name || !guardian.relationship || !guardian.mobile || !guardian.email) {
      throw new AppError(
        'Parent or legal guardian information is required for nominees aged 8–17.',
        400
      );
    }
  }

  const award = await Award.findById(awardId);
  if (!award || !award.isActive) {
    throw new AppError('Award category not found or inactive.', 404);
  }

  if (award.eligibleAgeGroups.length > 0 && !award.eligibleAgeGroups.includes(ageGroup)) {
    throw new AppError(`Age group ${ageGroup} is not eligible for "${award.title}".`, 400);
  }

  const alreadyNominatedInAward = await Nomination.exists({
    nominatedBy: req.user._id,
    award: award._id,
  });
  if (alreadyNominatedInAward) {
    throw new AppError(`You have already submitted a nomination in "${award.title}".`, 409);
  }

  const userAwardIds = await Nomination.distinct('award', { nominatedBy: req.user._id });
  if (userAwardIds.length >= 2) {
    throw new AppError('You can nominate in a maximum of two distinct award categories.', 400);
  }

  const duplicateNominee = await Nomination.exists({
    award: award._id,
    email: email.toLowerCase().trim(),
  });
  if (duplicateNominee) {
    throw new AppError('A nomination for this nominee email already exists in this category.', 409);
  }

  const nominationId = `OCAI-2026-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  const nomination = await Nomination.create({
    nominationId,
    nominatedBy: req.user._id,
    award: award._id,
    nominationType,
    nomineeName: nomineeName.trim(),
    ageGroup,
    mobile: mobile.trim(),
    email: email.toLowerCase().trim(),
    socialMediaUrl: socialMediaUrl.trim(),
    biography: biography.trim(),
    guardian: ageGroup === '8-17' ? guardian : undefined,
    status: 'Pending',
  });

  await nomination.populate('award', 'title categoryGroup');

  res.status(201).json({
    success: true,
    message: `Nomination submitted! Reference ID: ${nomination.nominationId}`,
    data: { nomination },
  });
});

export const getMyNominations = asyncHandler(async (req, res) => {
  const status = (req.query.status || '').trim();
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

  const filter = { nominatedBy: req.user._id };
  if (status && status !== 'all') {
    filter.status = status;
  }

  const [nominations, total, usedAwards] = await Promise.all([
    Nomination.find(filter)
      .populate('award', 'title categoryGroup')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Nomination.countDocuments(filter),
    Nomination.distinct('award', { nominatedBy: req.user._id }),
  ]);

  res.json({
    success: true,
    message: 'Your nominations fetched',
    data: {
      nominations,
      quota: {
        used: usedAwards.length,
        max: 2,
        remaining: Math.max(0, 2 - usedAwards.length),
      },
    },
    meta: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});
