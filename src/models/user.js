import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const userSchema = new mongoose.Schema(
  {
    first_name: { type: String, required: true },
    last_name:  { type: String, required: true },
    email:      { type: String, unique: true, required: true, index: true },
    password:   { type: String, required: true },
    role:       { type: String, enum: ['user', 'admin'], default: 'user' },
    cart:       { type: mongoose.Schema.Types.ObjectId, ref: 'Cart', default: null },
  },
  { timestamps: true }
);

// helpers
userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.statics.hashPassword = async function (plain) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plain, salt);
};

export const UserModel = mongoose.model('User', userSchema);
