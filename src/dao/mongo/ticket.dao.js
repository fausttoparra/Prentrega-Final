import { TicketModel } from "../../models/ticket.js";
export default class TicketDAO {
  create(data) { return TicketModel.create(data); }
  getById(id) { return TicketModel.findById(id).lean(); }
}
