import Message from '../models/message.js';

export const sendMessage = async (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: 'Text required' });
  }
  const message = await Message.create({
    name: req.user.name,
    phone: req.user.phone,
    text
  });
  res.status(201).json({ status: 'sent', id: message._id });
};