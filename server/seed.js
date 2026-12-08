import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Award from './models/Award.js';
import Nomination from './models/Nomination.js';

dotenv.config();

async function seed() {
  await connectDB();

  await User.deleteMany({});
  await Award.deleteMany({});
  await Nomination.deleteMany({});

  const [adminUser, aarav, maya, rohan] = await User.create([
    {
      name: 'OCAI Awards Admin',
      email: 'admin@ocaiawards.org',
      password: 'Admin@2026',
      mobile: '+91-9800000001',
      role: 'admin',
    },
    {
      name: 'Aarav Sharma',
      email: 'aarav.sharma@example.com',
      password: 'User@2026',
      mobile: '+91-9811122233',
      role: 'user',
    },
    {
      name: 'Maya Patel',
      email: 'maya.patel@example.com',
      password: 'User@2026',
      mobile: '+91-9822233344',
      role: 'user',
    },
    {
      name: 'Rohan Verma',
      email: 'rohan.verma@example.com',
      password: 'User@2026',
      mobile: '+91-9833344455',
      role: 'user',
    },
  ]);

  const awards = await Award.create([
    {
      title: 'Young Innovator of the Year',
      categoryGroup: 'Technology & Innovation',
      description:
        'Recognizing young builders and problem-solvers who created impactful prototypes or software tools in 2025–2026.',
      eligibilityCriteria: [
        'Open to individuals aged 8 to 25 years.',
        'Must present an original project or prototype.',
        'Nominees aged 8–17 require parent or guardian details.',
      ],
      eligibleAgeGroups: ['8-17', '18-25'],
      isActive: true,
    },
    {
      title: 'Digital Creator & Storyteller',
      categoryGroup: 'Creative Arts',
      description:
        'Celebrating digital storytellers, filmmakers, podcasters, and educators shaping positive online communities.',
      eligibilityCriteria: [
        'Open to all age groups with a public portfolio.',
        'Consistent original content published over the past 12 months.',
      ],
      eligibleAgeGroups: ['8-17', '18-25', '26-40', '41+'],
      isActive: true,
    },
    {
      title: 'Community Impact Champion',
      categoryGroup: 'Leadership & Impact',
      description:
        'Honoring grassroots leaders and volunteers driving measurable social or environmental change.',
      eligibilityCriteria: [
        'Open to nominees aged 18 and above.',
        'Demonstrated measurable community impact in the last 24 months.',
      ],
      eligibleAgeGroups: ['18-25', '26-40', '41+'],
      isActive: true,
    },
    {
      title: 'Emerging Tech Pioneer',
      categoryGroup: 'Technology & Innovation',
      description:
        'Awarded to engineers and founders advancing accessible AI, clean tech, or open-source tools.',
      eligibilityCriteria: [
        'Open to nominees aged 18 and above.',
        'Must include a public repository or product link.',
      ],
      eligibleAgeGroups: ['18-25', '26-40', '41+'],
      isActive: true,
    },
    {
      title: 'Performing Arts Prodigy',
      categoryGroup: 'Creative Arts',
      description:
        'Spotlighting exceptional talent in classical or contemporary music, dance, and theatre.',
      eligibilityCriteria: [
        'Open to performers aged 8 to 25 years.',
        'Minimum of 2 documented stage or recorded performances.',
      ],
      eligibleAgeGroups: ['8-17', '18-25'],
      isActive: true,
    },
    {
      title: 'Lifetime Mentorship Excellence',
      categoryGroup: 'Leadership & Impact',
      description:
        'Recognizing experienced professionals and educators dedicated to mentoring future leaders.',
      eligibilityCriteria: [
        'Open to nominees aged 26 and above.',
        'At least 5 years of documented mentorship impact.',
      ],
      eligibleAgeGroups: ['26-40', '41+'],
      isActive: true,
    },
    {
      title: 'Sustainable Design Special Jury',
      categoryGroup: 'Design',
      description: 'Special jury category for circular-economy product design (currently inactive).',
      eligibilityCriteria: ['Open to designers aged 18+.'],
      eligibleAgeGroups: ['18-25', '26-40', '41+'],
      isActive: false,
    },
  ]);

  await Nomination.create([
    {
      nominationId: 'OCAI-2026-104A2B',
      nominatedBy: aarav._id,
      award: awards[0]._id,
      nominationType: 'someone',
      nomineeName: 'Kavya Nair',
      ageGroup: '8-17',
      mobile: '+91-9845011223',
      email: 'kavya.nair@example.com',
      socialMediaUrl: 'https://linkedin.com/in/kavya-nair',
      biography:
        'Kavya designed a low-cost solar water quality sensor using recycled microcontroller parts for her school science club.',
      guardian: {
        name: 'Suresh Nair',
        relationship: 'Father',
        mobile: '+91-9845099887',
        email: 'suresh.nair@example.com',
      },
      status: 'Accepted',
      adminRemarks: 'Impressive prototype and complete guardian verification.',
    },
    {
      nominationId: 'OCAI-2026-208C4D',
      nominatedBy: aarav._id,
      award: awards[3]._id,
      nominationType: 'self',
      nomineeName: 'Aarav Sharma',
      ageGroup: '18-25',
      mobile: '+91-9811122233',
      email: 'aarav.sharma@example.com',
      socialMediaUrl: 'https://github.com/aarav-sharma-dev',
      biography:
        'Built an open-source offline-first clinic scheduling toolkit used by rural health volunteers.',
      status: 'Pending',
      adminRemarks: '',
    },
    {
      nominationId: 'OCAI-2026-315E6F',
      nominatedBy: maya._id,
      award: awards[1]._id,
      nominationType: 'self',
      nomineeName: 'Maya Patel',
      ageGroup: '26-40',
      mobile: '+91-9822233344',
      email: 'maya.patel@example.com',
      socialMediaUrl: 'https://youtube.com/@mayapatelstories',
      biography:
        'Produces weekly regional-language science explainer videos reaching over 45,000 students.',
      status: 'Accepted',
      adminRemarks: 'Strong educational reach and consistent publishing.',
    },
    {
      nominationId: 'OCAI-2026-429G8H',
      nominatedBy: rohan._id,
      award: awards[2]._id,
      nominationType: 'someone',
      nomineeName: 'Devika Menon',
      ageGroup: '26-40',
      mobile: '+91-9876501234',
      email: 'devika.menon@example.com',
      socialMediaUrl: 'https://linkedin.com/in/devika-menon',
      biography:
        'Organized weekend neighborhood waste-segregation drives across 14 apartment associations.',
      status: 'Pending',
      adminRemarks: '',
    },
    {
      nominationId: 'OCAI-2026-532J9K',
      nominatedBy: rohan._id,
      award: awards[5]._id,
      nominationType: 'someone',
      nomineeName: 'Prof. Vikram Kulkarni',
      ageGroup: '41+',
      mobile: '+91-9810098100',
      email: 'vikram.kulkarni@example.com',
      socialMediaUrl: 'https://linkedin.com/in/vikram-kulkarni',
      biography:
        'Mentored first-generation engineering graduates for 12 years with portfolio reviews and mock interviews.',
      status: 'Rejected',
      adminRemarks: 'Supporting portfolio link was inaccessible.',
    },
  ]);

  console.log('Sample data seeded! Admin: admin@ocaiawards.org / Admin@2026');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
