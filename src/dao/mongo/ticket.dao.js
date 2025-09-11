// src/dao/mongo/ticket.dao.js
import { TicketModel } from "../../models/ticket.js";

export default class TicketDAO {
  async create(data) {
    if (!data || typeof data !== "object") {
      throw new Error("❌ TicketDAO.create: datos inválidos");
    }
    const ticket = await TicketModel.create(data);
    return ticket.toObject(); // siempre lean
  }

  getById(id) {
    return TicketModel.findById(id).lean();
  }
}
