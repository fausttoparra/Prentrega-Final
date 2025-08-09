import TicketDAO from '../dao/mongo/ticket.dao.js';

export default class TicketRepository {
  constructor() { this.dao = new TicketDAO(); }
  create = (d) => this.dao.create(d);
  getById = (id) => this.dao.getById(id);
}
