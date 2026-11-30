import Job from '../models/job.js';

export const getJobs = async (req, res) => {
  const jobs = await Job.find().sort('-createdAt').limit(50).lean();
  res.json(jobs);
};

export const createJob = async (req, res) => {
  const { title, company, location } = req.body;
  if (!title || !company) {
    return res.status(400).json({ error: 'Title and company required' });
  }
  const job = await Job.create({ title, company, location });
  res.status(201).json(job);
};

export const deleteJob = async (req, res) => {
  const { id } = req.params;
  const result = await Job.findByIdAndDelete(id);
  if (result) {
    res.json({ deleted: true });
  } else {
    res.status(404).json({ error: 'Not found' });
  }
};