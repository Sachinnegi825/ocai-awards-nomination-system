import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';

function getAccessSecret() {
  return process.env.JWT_SECRET || 'ocai-awards-2026-dev-secret';
}

function getRefreshSecret() {
  return process.env.JWT_REFRESH_SECRET || 'ocai-awards-2026-refresh-secret';
}

function createTokens(user) {
  const payload = { id: user._id, role: user.role };
  const accessToken = jwt.sign(payload, getAccessSecret(), {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  });
  const refreshToken = jwt.sign(payload, getRefreshSecret(), {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  });
  return { accessToken, refreshToken };
}

function formatUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    mobile: user.mobile,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, mobile } = req.body;

  if (!name || name.trim().length < 2) {
    throw new AppError('Name must be at least 2 characters.', 400);
  }
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    throw new AppError('Please enter a valid email.', 400);
  }
  if (!password || password.length < 6) {
    throw new AppError('Password must be at least 6 characters.', 400);
  }

  const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
  if (existingUser) {
    throw new AppError('Email is already registered.', 409);
  }

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
    mobile: mobile ? mobile.trim() : '',
  });

  const { accessToken, refreshToken } = createTokens(user);
  user.refreshToken = refreshToken;
  await user.save();

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: { user: formatUser(user), token: accessToken, accessToken, refreshToken },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Account is deactivated.', 403);
  }

  const { accessToken, refreshToken } = createTokens(user);
  user.refreshToken = refreshToken;
  await user.save();

  res.json({
    success: true,
    message: 'Login successful',
    data: { user: formatUser(user), token: accessToken, accessToken, refreshToken },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    throw new AppError('Refresh token is required.', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, getRefreshSecret());
  } catch {
    throw new AppError('Invalid or expired refresh token.', 401);
  }

  const user = await User.findById(decoded.id).select('+refreshToken');
  if (!user || !user.isActive || user.refreshToken !== refreshToken) {
    throw new AppError('Refresh token is no longer valid.', 401);
  }

  const tokens = createTokens(user);
  user.refreshToken = tokens.refreshToken;
  await user.save();

  res.json({
    success: true,
    message: 'Token refreshed',
    data: {
      token: tokens.accessToken,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    },
  });
});

export const logout = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });
  res.json({ success: true, message: 'Logged out' });
});

export function getMe(req, res) {
  res.json({
    success: true,
    message: 'Profile fetched',
    data: { user: formatUser(req.user) },
  });
}
