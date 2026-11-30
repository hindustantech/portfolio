import Profile from '../models/profile.js';

export const getProfile = async (req, res) => {
  const profile = await Profile.findOne().lean();
  if (profile) {
    res.json(profile);
  } else {
    res.status(404).json({ error: 'Run: npm run seed' });
  }
};

export const getContact = async (req, res) => {
  const profile = await Profile.findOne().select('contact').lean();
  res.json(profile?.contact || {});
};