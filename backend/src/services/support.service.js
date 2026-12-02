const logger = require('../utils/logger');

const generateTicketNumber = () => `TK${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;

/**
 * Create a support ticket
 */
const createTicket = async (prisma, userId, data) => {
  const ticket = await prisma.supportTicket.create({
    data: {
      ticketNumber: generateTicketNumber(),
      userId,
      orderId: data.orderId || null,
      category: data.category,
      subject: data.subject,
      priority: data.priority || 'MEDIUM',
      messages: {
        create: {
          senderId: userId,
          senderRole: 'CUSTOMER',
          message: data.message,
          attachments: data.attachments || [],
        },
      },
    },
    include: { messages: true },
  });

  logger.info(`Support ticket ${ticket.ticketNumber} created by user ${userId}`);
  return ticket;
};

/**
 * Add a message to a ticket
 */
const addMessage = async (prisma, ticketId, senderId, senderRole, message, attachments = []) => {
  const ticket = await prisma.supportTicket.findUnique({ where: { id: ticketId } });
  if (!ticket) throw new Error('Ticket not found');

  // Update ticket status based on who's replying
  const newStatus = senderRole === 'CUSTOMER' ? 'WAITING_ADMIN' : 'WAITING_CUSTOMER';

  const [ticketMessage] = await Promise.all([
    prisma.ticketMessage.create({
      data: { ticketId, senderId, senderRole, message, attachments },
    }),
    prisma.supportTicket.update({
      where: { id: ticketId },
      data: { status: newStatus },
    }),
  ]);

  return ticketMessage;
};

/**
 * Resolve a ticket
 */
const resolveTicket = async (prisma, ticketId, resolvedBy) => {
  const ticket = await prisma.supportTicket.update({
    where: { id: ticketId },
    data: { status: 'RESOLVED', resolvedAt: new Date() },
  });

  logger.info(`Ticket ${ticket.ticketNumber} resolved by ${resolvedBy}`);
  return ticket;
};

/**
 * Close a ticket
 */
const closeTicket = async (prisma, ticketId) => {
  return prisma.supportTicket.update({
    where: { id: ticketId },
    data: { status: 'CLOSED', closedAt: new Date() },
  });
};

module.exports = {
  createTicket,
  addMessage,
  resolveTicket,
  closeTicket,
  generateTicketNumber,
};
