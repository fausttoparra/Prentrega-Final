// src/dao/mongo/user.dao.js
import { UserModel } from "../../models/user.js";

export default class UserDAO {
  async create(data) {
    if (!data?.password) {
      throw new Error("❌ UserDAO.create: falta contraseña");
    }
    const hashed = await UserModel.hashPassword(data.password);
    const user = await UserModel.create({ ...data, password: hashed });
    return user.toObject(); // siempre devolver objeto plano
  }

  findByEmail(email) {
    if (!email) return null;
    return UserModel.findOne({ email }).lean();
  }

  findById(id) {
    return UserModel.findById(id).lean();
  }

  async updatePassword(userId, newPlainPassword) {
    if (!newPlainPassword) {
      throw new Error("❌ UserDAO.updatePassword: contraseña vacía");
    }
    const hashed = await UserModel.hashPassword(newPlainPassword);
    return UserModel.findByIdAndUpdate(
      userId,
      { password: hashed },
      { new: true, lean: true }
    );
  }

  setCart(userId, cartId) {
    if (!userId || !cartId) return null;
    return UserModel.findByIdAndUpdate(
      userId,
      { cart: cartId },
      { new: true, lean: true }
    );
  }
}
