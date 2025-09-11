// src/dto/user.dto.js
export default class UserDTO {
  constructor(user = {}) {
    this.id = user._id?.toString?.() || null;
    this.name = [user.first_name, user.last_name].filter(Boolean).join(" ") || null;
    this.email = user.email || null;
    this.role = user.role || "user";
    this.cart = user.cart || null;
    this.createdAt = user.createdAt || null;
  }
}
