import Award from '../models/Award.js';
import { asyncHandler } from '../middleware/errorHandler.js';

export const getAwards = asyncHandler(async (req, res) => {
  const search = (req.query.search || '').trim();
  const categoryGroup = (req.query.categoryGroup || '').trim();
  const ageGroup = (req.query.ageGroup || '').trim();
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));

  const filter = { isActive: true };

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { categoryGroup: { $regex: search, $options: 'i' } },
    ];
  }
  if (categoryGroup && categoryGroup !== 'all') {
    filter.categoryGroup = categoryGroup;
  }
  if (ageGroup && ageGroup !== 'all') {
    filter.eligibleAgeGroups = ageGroup;
  }

  const [awards, total, categoryGroups] = await Promise.all([
    Award.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Award.countDocuments(filter),
    Award.distinct('categoryGroup', { isActive: true }),
  ]);

  res.json({
    success: true,
    message: 'Awards fetched',
    data: { awards, categoryGroups },
    meta: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
});
