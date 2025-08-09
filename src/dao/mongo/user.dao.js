import { UserModel } from '../../models/user.js';

export default class UserDAO {
  async create(data) {
    const hashed = await UserModel.hashPassword(data.password);
    return UserModel.create({ ...data, password: hashed });
  }
  findByEmail(email) { return UserModel.findOne({ email }); }
  findById(id) { return UserModel.findById(id); }
  async updatePassword(userId, newPlainPassword) {
    const hashed = await UserModel.hashPassword(newPlainPassword);
    return UserModel.findByIdAndUpdate(userId, { password: hashed }, { new: true });
  }
  setCart(userId, cartId) {
    return UserModel.findByIdAndUpdate(userId, { cart: cartId }, { new: true });
  }
}
