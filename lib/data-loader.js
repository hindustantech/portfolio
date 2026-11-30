import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '..', 'data', 'profile.json');

export async function loadProfile() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // Fallback to embedded data if file not found
    return getEmbeddedProfile();
  }
}

function getEmbeddedProfile() {
  return {
    name: 'Rupesh Kushwaha',
    role: 'MERN Stack / Backend Developer',
    location: 'India',
    about: 'Full Stack Developer specializing in the MERN stack, building scalable, secure, production-ready web and mobile apps. Strong in REST APIs, real-time systems (WebRTC, Socket.IO), payment gateways (Stripe, Razorpay, PhonePe), JWT auth, OTP verification and push notifications.',
    skills: [
      { category: 'Languages', items: ['JavaScript', 'PHP'] },
      { category: 'Backend', items: ['Node.js', 'Express.js', 'REST APIs', 'Nodemailer'] },
      { category: 'Database', items: ['MongoDB', 'MySQL'] },
      { category: 'Auth', items: ['JWT', 'OAuth', 'OTP Verification', 'Clerk'] },
      { category: 'Realtime', items: ['WebRTC', 'Socket.IO', 'Firebase Cloud Messaging'] },
      { category: 'Payments', items: ['Stripe', 'Razorpay', 'PhonePe', 'Braintree'] },
      { category: 'Frontend', items: ['React.js', 'Next.js', 'React Native', 'Tailwind CSS', 'Bootstrap'] },
      { category: 'Deploy', items: ['VPS', 'Vercel', 'Render', 'Git', 'GitHub'] },
    ],
    experience: [
      {
        title: 'MERN Stack Developer',
        company: 'UAI Attendance System',
        period: 'May 2025 – Jul 2025',
        points: [
          'Built face-detection attendance system for automated check-in/check-out',
          'Developed payroll module integrated with attendance and shift data',
          'Added shift and employee management modules for multi-team scheduling',
          'Implemented geofencing to restrict check-ins to authorized zones',
          'Built sales attendance tracking and configurable reports with analytics dashboards',
          'Integrated MCP (Model Context Protocol) tooling for AI-assisted reporting'
        ]
      },
      {
        title: 'React Native Developer',
        company: 'Thejaastro',
        period: 'Mar 2025 – May 2025',
        points: [
          'Built astrology consultation app with WebRTC audio/video calls and Socket.IO chat',
          'Implemented pay-per-minute session billing; integrated Razorpay',
          'Integrated Kundali matching and generation API',
          'Backend on Node.js, Express, MongoDB; app on Play Store, backend on VPS'
        ]
      },
      {
        title: 'MERN Stack Developer',
        company: 'Salon Master',
        period: 'Jan 2025 – Mar 2025',
        points: [
          'Built salon management platform connecting companies, salons and employees',
          'Added product purchases, job postings, service management and video uploads',
          'Designed employee profiles with skill-based job suggestions',
          'Implemented authentication and push notifications platform-wide'
        ]
      },
      {
        title: 'MERN Stack Developer',
        company: 'Driverse',
        period: 'Nov 2024 – Jan 2025',
        points: [
          'Built scalable Node.js backend connecting drivers with mechanics and towing services',
          'Implemented JWT auth and Nodemailer email verification',
          'Integrated Stripe for subscription billing and platform fee deductions',
          'Enabled WebRTC calls with talk-time tracking and Socket.IO chat'
        ]
      },
      {
        title: 'MERN Stack Developer',
        company: 'EarForYou',
        period: 'Sep 2024 – Nov 2024',
        points: [
          'Implemented secure login with JWT and email OTP verification',
          'Integrated WebRTC audio calls and Socket.IO messaging',
          'Integrated Razorpay and PhonePe payments',
          'Configured Firebase Cloud Messaging push notifications'
        ]
      }
    ],
    projects: [
      { name: 'npx r-nodejs-cli', stack: 'Node.js, Express, JWT, bcrypt', desc: 'CLI that bootstraps a secure Express app (MVC, JWT, bcrypt, OTP forgot-password via Nodemailer). 2025' },
      { name: 'Event Management', stack: 'MERN, Next.js, Tailwind, Clerk, Stripe', desc: 'Full-stack event ticketing platform with Clerk auth and Stripe payments. 2024' },
      { name: 'E-Commerce Platform', stack: 'MERN, JWT, Braintree, Bootstrap', desc: 'Store with JWT auth, product management, cart, checkout and orders API. 2023' }
    ],
    education: [
      { degree: 'MCA (Pursuing, Hybrid)', school: 'IIIT Ranchi & IIT Patna', period: '2026 – Present' },
      { degree: 'BBA (Computer Application) — CGPA 6.99', school: 'C.M.C.S College, Nashik', period: '2021 – 2024' }
    ],
    workshops: [
      { title: 'Invited Speaker — React.js & Node.js Workshop', place: "SNJB's College of Engineering, Chandwad (with Ukvalley Technologies)", period: 'Feb 2025', desc: 'Taught MERN stack and real-world project practices to third-year engineering students.' }
    ],
    interests: ['Kabaddi', 'Listening to music'],
    contact: { email: 'kumaruupees507@gmail.com', phone: '+91 6202400672', github: 'github.com/hindustantech' }
  };
}