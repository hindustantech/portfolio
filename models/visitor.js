import mongoose from 'mongoose';
const { Schema } = mongoose;

const visitorSchema = new Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  ip: { type: String },
}, { timestamps: true });

export default mongoose.model('Visitor', visitorSchema);