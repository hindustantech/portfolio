import mongoose from 'mongoose';
const { Schema } = mongoose;

const messageSchema = new Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  text: { type: String, maxlength: 1000, required: true },
}, { timestamps: true });

export default mongoose.model('Message', messageSchema);