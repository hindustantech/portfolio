import mongoose from 'mongoose';
const { Schema } = mongoose;

export const Profile = mongoose.model('Profile', new Schema({}, { strict: false }));
export const Job = mongoose.model('Job', new Schema({
  title: { type: String, required: true, maxlength: 100 },
  company: { type: String, required: true, maxlength: 100 },
  location: { type: String, maxlength: 100 },
}, { timestamps: true }));
export const Visitor = mongoose.model('Visitor', new Schema({ name: String, phone: String, ip: String }, { timestamps: true }));
export const Message = mongoose.model('Message', new Schema({ name: String, phone: String, text: { type: String, maxlength: 1000 } }, { timestamps: true }));