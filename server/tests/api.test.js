import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from '../app.js';
import Award from '../models/Award.js';
import Nomination from '../models/Nomination.js';
import User from '../models/User.js';

let mongod;

describe('OCAI Awards 2026 API Tests', () => {
  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
  }, 60000);

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Award.deleteMany({});
    await Nomination.deleteMany({});
  });

  async function seedAwards() {
    return Award.create([
      {
        title: 'Young Innovator of the Year',
        categoryGroup: 'Technology & Innovation',
        description: 'Recognizing young builders creating impactful prototypes.',
        eligibilityCriteria: ['Ages 8-25', 'Original project'],
        eligibleAgeGroups: ['8-17', '18-25'],
        isActive: true,
      },
      {
        title: 'Digital Creator & Storyteller',
        categoryGroup: 'Creative Arts',
        description: 'Celebrating digital storytellers and educators.',
        eligibilityCriteria: ['All ages', 'Active portfolio'],
        eligibleAgeGroups: ['8-17', '18-25', '26-40', '41+'],
        isActive: true,
      },
      {
        title: 'Community Impact Champion',
        categoryGroup: 'Leadership & Impact',
        description: 'Honoring grassroots community leaders.',
        eligibilityCriteria: ['Ages 18+', 'Measurable impact'],
        eligibleAgeGroups: ['18-25', '26-40', '41+'],
        isActive: true,
      },
    ]);
  }

  it('registers, prevents duplicate email, logs in, and fetches /api/auth/me', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Priya Nair',
      email: 'priya@example.com',
      password: 'User@2026',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.data.token).toBeTruthy();

    const dup = await request(app).post('/api/auth/register').send({
      name: 'Priya Two',
      email: 'priya@example.com',
      password: 'User@2026',
    });
    expect(dup.status).toBe(409);

    const login = await request(app).post('/api/auth/login').send({
      email: 'priya@example.com',
      password: 'User@2026',
    });
    expect(login.status).toBe(200);

    const me = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.data.accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body.data.user.email).toBe('priya@example.com');

    const refreshed = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: login.body.data.refreshToken });
    expect(refreshed.status).toBe(200);
    expect(refreshed.body.data.accessToken).toBeTruthy();

    const meAfterRefresh = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${refreshed.body.data.accessToken}`);
    expect(meAfterRefresh.status).toBe(200);
  });

  it('enforces nomination rules: 8-17 guardian, unique ID, no duplicates, max 2 categories', async () => {
    const awards = await seedAwards();
    const user = await request(app).post('/api/auth/register').send({
      name: 'Aarav Sharma',
      email: 'aarav@example.com',
      password: 'User@2026',
    });
    const token = user.body.data.token;

    // 8-17 without guardian -> 400
    const noGuardian = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send({
        awardId: awards[0]._id,
        nominationType: 'someone',
        nomineeName: 'Kavya Junior',
        ageGroup: '8-17',
        mobile: '+91-9845011223',
        email: 'kavya@example.com',
        socialMediaUrl: 'https://linkedin.com/in/kavya',
        biography: 'Built a low-cost solar water quality sensor for her school science club.',
      });
    expect(noGuardian.status).toBe(400);

    // 8-17 with guardian -> 201
    const first = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send({
        awardId: awards[0]._id,
        nominationType: 'someone',
        nomineeName: 'Kavya Junior',
        ageGroup: '8-17',
        mobile: '+91-9845011223',
        email: 'kavya@example.com',
        socialMediaUrl: 'https://linkedin.com/in/kavya',
        biography: 'Built a low-cost solar water quality sensor for her school science club.',
        guardian: {
          name: 'Suresh Nair',
          relationship: 'Father',
          mobile: '+91-9845099887',
          email: 'suresh@example.com',
        },
      });
    expect(first.status).toBe(201);
    expect(first.body.data.nomination.nominationId).toMatch(/^OCAI-2026-/);

    // Duplicate in same award -> 409
    const duplicate = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send({
        awardId: awards[0]._id,
        nominationType: 'self',
        nomineeName: 'Aarav Sharma',
        ageGroup: '18-25',
        mobile: '+91-9811122233',
        email: 'aarav@example.com',
        socialMediaUrl: 'https://github.com/aarav',
        biography: 'Developed an open-source healthcare scheduling tool for rural clinics.',
      });
    expect(duplicate.status).toBe(409);

    // Second distinct category -> 201
    const second = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send({
        awardId: awards[1]._id,
        nominationType: 'self',
        nomineeName: 'Aarav Sharma',
        ageGroup: '18-25',
        mobile: '+91-9811122233',
        email: 'aarav@example.com',
        socialMediaUrl: 'https://github.com/aarav',
        biography: 'Created weekly regional-language science explainers for 45,000 students.',
      });
    expect(second.status).toBe(201);

    // Third distinct category -> 400
    const third = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send({
        awardId: awards[2]._id,
        nominationType: 'self',
        nomineeName: 'Aarav Sharma',
        ageGroup: '18-25',
        mobile: '+91-9811122233',
        email: 'aarav@example.com',
        socialMediaUrl: 'https://github.com/aarav',
        biography: 'Led weekend neighborhood waste segregation and composting workshops.',
      });
    expect(third.status).toBe(400);
  }, 30000);

  it('enforces admin RBAC and admin dashboard/nominations/awards/users endpoints', async () => {
    const awards = await seedAwards();
    const userRes = await request(app).post('/api/auth/register').send({
      name: 'User One',
      email: 'user1@example.com',
      password: 'User@2026',
    });
    const userToken = userRes.body.data.token;

    const forbidden = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${userToken}`);
    expect(forbidden.status).toBe(403);

    const nom = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        awardId: awards[1]._id,
        nominationType: 'self',
        nomineeName: 'User One',
        ageGroup: '26-40',
        mobile: '+91-9800011122',
        email: 'user1@example.com',
        socialMediaUrl: 'https://linkedin.com/in/user1',
        biography: 'Produced educational podcasts on civic technology and accessibility.',
      });

    await User.create({
      name: 'Admin',
      email: 'admin@ocaiawards.org',
      password: 'Admin@2026',
      role: 'admin',
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@ocaiawards.org',
      password: 'Admin@2026',
    });
    const adminToken = adminLogin.body.data.token;

    const dash = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(dash.status).toBe(200);
    expect(dash.body.data.stats.totalNominations).toBe(1);

    const updateStatus = await request(app)
      .patch(`/api/admin/nominations/${nom.body.data.nomination._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Accepted', adminRemarks: 'Verified!' });
    expect(updateStatus.status).toBe(200);
    expect(updateStatus.body.data.nomination.status).toBe('Accepted');
  });
});
