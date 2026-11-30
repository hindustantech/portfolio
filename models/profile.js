import mongoose from 'mongoose';
const { Schema } = mongoose;

const profileSchema = new Schema({}, { strict: false });

export default mongoose.model('Profile', profileSchema);