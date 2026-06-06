/**
 * Run with: node seed.js
 * Populates the electives collection with sample data.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const { Elective } = require('./models/Elective');

const ELECTIVES = [
  { title: 'Machine Learning Fundamentals', code: 'CSE401', department: 'CSE', credits: 3, tags: ['ai', 'ml', 'python', 'data'], description: 'Supervised, unsupervised learning, neural nets basics.', avgRating: 4.8, enrollmentCount: 320 },
  { title: 'Cloud Computing & AWS',          code: 'CSE402', department: 'CSE', credits: 3, tags: ['cloud', 'aws', 'devops', 'docker'], description: 'AWS services, IaC, CI/CD pipelines.', avgRating: 4.5, enrollmentCount: 280 },
  { title: 'UI/UX Design Principles',        code: 'IT301',  department: 'IT',  credits: 2, tags: ['design', 'figma', 'ux', 'prototyping'], description: 'User-centred design, wireframing, usability testing.', avgRating: 4.6, enrollmentCount: 210 },
  { title: 'Natural Language Processing',    code: 'CSE403', department: 'CSE', credits: 3, tags: ['nlp', 'ai', 'python', 'text', 'transformers'], description: 'Tokenisation, embeddings, transformers, LLMs.', avgRating: 4.7, enrollmentCount: 195 },
  { title: 'Blockchain Technology',          code: 'CSE404', department: 'CSE', credits: 3, tags: ['blockchain', 'web3', 'crypto', 'solidity'], description: 'Distributed ledgers, smart contracts, DApps.', avgRating: 4.2, enrollmentCount: 150 },
  { title: 'Data Visualization',             code: 'IT302',  department: 'IT',  credits: 2, tags: ['data', 'tableau', 'analytics', 'd3'], description: 'Visual storytelling with Tableau, Power BI, and D3.js.', avgRating: 4.4, enrollmentCount: 230 },
  { title: 'Cyber Security Essentials',      code: 'CSE405', department: 'CSE', credits: 3, tags: ['security', 'networking', 'ethical hacking'], description: 'Penetration testing, OWASP, network security.', avgRating: 4.3, enrollmentCount: 260 },
  { title: 'Mobile App Development',         code: 'IT303',  department: 'IT',  credits: 3, tags: ['android', 'ios', 'flutter', 'react native'], description: 'Cross-platform mobile development with Flutter.', avgRating: 4.5, enrollmentCount: 275 },
  { title: 'Business Analytics',             code: 'MBA501', department: 'MBA', credits: 2, tags: ['analytics', 'excel', 'sql', 'business', 'kpi'], description: 'Data-driven decision making for business.', avgRating: 4.1, enrollmentCount: 180 },
  { title: 'Internet of Things',             code: 'ECE301', department: 'ECE', credits: 3, tags: ['iot', 'embedded', 'arduino', 'raspberry pi'], description: 'Sensor networks, edge computing, IoT protocols.', avgRating: 4.0, enrollmentCount: 140 },
  { title: 'DevOps & Site Reliability',      code: 'CSE406', department: 'CSE', credits: 3, tags: ['devops', 'kubernetes', 'ci/cd', 'monitoring'], description: 'SRE practices, Kubernetes, observability stacks.', avgRating: 4.6, enrollmentCount: 165 },
  { title: 'Full Stack Web Development',     code: 'IT304',  department: 'IT',  credits: 3, tags: ['react', 'node.js', 'mongodb', 'javascript'], description: 'MERN stack end-to-end project-based course.', avgRating: 4.9, enrollmentCount: 400 },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/aicareers');
  await Elective.deleteMany({});
  await Elective.insertMany(ELECTIVES);
  console.log(`✅ Seeded ${ELECTIVES.length} electives`);
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
