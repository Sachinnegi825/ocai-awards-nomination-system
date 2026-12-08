import mongoose from 'mongoose';
import Award from '../models/Award.js';
import Nomination from '../models/Nomination.js';
import User from '../models/User.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    totalNominations,
    pendingNominations,
    acceptedNominations,
    rejectedNominations,
    totalAwards,
    activeAwards,
    recentNominations,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Nomination.countDocuments(),
    Nomination.countDocuments({ status: 'Pending' }),
    Nomination.countDocuments({ status: 'Accepted' }),
    Nomination.countDocuments({ status: 'Rejected' }),
    Award.countDocuments(),
    Award.countDocuments({ isActive: true }),
    Nomination.find()
      .populate('award', 'title')
      .populate('nominatedBy', 'name email')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  res.json({
    success: true,
    message: 'Dashboard stats fetched',
    data: {
      stats: {
        totalUsers,
        totalNominations,
        pendingNominations,
        acceptedNominations,
        rejectedNominations,
        totalAwards,
        activeAwards,
      },
      recentNominations,
    },
  });
});

export const getAllNominations = asyncHandler(async (req, res) => {
  const search = (req.query.search || '').trim();
  const status = (req.query.status || '').trim();
  const awardId = (req.query.awardId || '').trim();
  const ageGroup = (req.query.ageGroup || '').trim();
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

  const filter = {};
  if (search) {
    filter.$or = [
      { nominationId: { $regex: search, $options: 'i' } },
      { nomineeName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (status && status !== 'all') filter.status = status;
  if (awardId && awardId !== 'all' && mongoose.Types.ObjectId.isValid(awardId)) {
    filter.award = awardId;
  }
  if (ageGroup && ageGroup !== 'all') filter.ageGroup = ageGroup;

  const [nominations, total] = await Promise.all([
    Nomination.find(filter)
      .populate('award', 'title categoryGroup')
      .populate('nominatedBy', 'name email mobile')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Nomination.countDocuments(filter),
  ]);

  res.json({
    success: true,
    message: 'Nominations fetched',
    data: { nominations },
    meta: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

export const updateNominationStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, adminRemarks } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid nomination ID.', 400);
  }
  if (!['Pending', 'Accepted', 'Rejected'].includes(status)) {
    throw new AppError('Invalid status value.', 400);
  }

  const nomination = await Nomination.findByIdAndUpdate(
    id,
    { status, adminRemarks: adminRemarks || '' },
    { new: true }
  )
    .populate('award', 'title categoryGroup')
    .populate('nominatedBy', 'name email mobile');

  if (!nomination) {
    throw new AppError('Nomination not found.', 404);
  }

  res.json({
    success: true,
    message: `Nomination marked as ${status}`,
    data: { nomination },
  });
});

export const getAdminAwards = asyncHandler(async (_req, res) => {
  const awards = await Award.find().sort({ createdAt: -1 }).lean();
  const counts = await Nomination.aggregate([
    { $group: { _id: '$award', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

  const result = awards.map((a) => ({
    ...a,
    nominationCount: countMap.get(String(a._id)) || 0,
  }));

  res.json({
    success: true,
    message: 'All awards fetched',
    data: { awards: result },
  });
});

export const createAward = asyncHandler(async (req, res) => {
  const { title, categoryGroup, description, eligibilityCriteria, eligibleAgeGroups, isActive } =
    req.body;

  if (!title || !description || !Array.isArray(eligibilityCriteria) || eligibilityCriteria.length === 0) {
    throw new AppError(
      'Title, description, and at least one eligibility criterion are required.',
      400
    );
  }

  const existing = await Award.findOne({ title: title.trim() });
  if (existing) {
    throw new AppError('Award title already exists.', 409);
  }

  const award = await Award.create({
    title: title.trim(),
    categoryGroup: (categoryGroup || 'General').trim(),
    description: description.trim(),
    eligibilityCriteria,
    eligibleAgeGroups: eligibleAgeGroups?.length
      ? eligibleAgeGroups
      : ['8-17', '18-25', '26-40', '41+'],
    isActive: isActive !== undefined ? isActive : true,
  });

  res.status(201).json({
    success: true,
    message: 'Award category created',
    data: { award },
  });
});

export const updateAward = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid award ID.', 400);
  }

  const award = await Award.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!award) {
    throw new AppError('Award category not found.', 404);
  }

  res.json({
    success: true,
    message: 'Award category updated',
    data: { award },
  });
});

export const getAdminUsers = asyncHandler(async (req, res) => {
  const search = (req.query.search || '').trim();
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));

  const filter = {};
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const [users, total, counts] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    User.countDocuments(filter),
    Nomination.aggregate([
      { $group: { _id: '$nominatedBy', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  const formattedUsers = users.map((u) => ({
    id: u._id,
    name: u.name,
    email: u.email,
    mobile: u.mobile || '',
    role: u.role,
    isActive: u.isActive,
    createdAt: u.createdAt,
    nominationCount: countMap.get(String(u._id)) || 0,
  }));

  res.json({
    success: true,
    message: 'Users fetched',
    data: { users: formattedUsers },
    meta: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});

export const getAdminUserById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid user ID.', 400);
  }

  const user = await User.findById(id).lean();
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  const nominations = await Nomination.find({ nominatedBy: user._id })
    .populate('award', 'title categoryGroup')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    message: 'User details fetched',
    data: { user, nominations },
  });
});
