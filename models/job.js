import mongoose from 'mongoose';
const { Schema } = mongoose;

const jobSchema = new Schema({
  title: { type: String, required: true, maxlength: 100 },
  company: { type: String, required: true, maxlength: 100 },
  location: { type: String, maxlength: 100 },
}, { timestamps: true });

export default mongoose.model('Job', jobSchema);