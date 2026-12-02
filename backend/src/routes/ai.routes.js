const express = require('express');
const { optionalAuth, authenticate } = require('../middleware/auth.middleware');
const vaidyaService = require('../services/vaidya.service');
const { AppError } = require('../middleware/errorHandler');

const router = express.Router();

// Chat
router.post('/chat', optionalAuth, async (req, res, next) => {
  try {
    const { message, conversationId } = req.body;
    if (!message?.trim()) throw new AppError('Message required', 400);

    const products = await req.prisma.product.findMany({
      where: { isActive: true },
      select: { id: true, name: true, shortDescription: true, price: true, benefits: true, category: { select: { name: true } } },
    });

    let conversation;
    let history = [];

    if (conversationId) {
      conversation = await req.prisma.aIConversation.findUnique({
        where: { id: conversationId },
        include: { messages: { orderBy: { createdAt: 'asc' } } },
      });
      if (conversation) history = conversation.messages;
    }

    if (!conversation) {
      conversation = await req.prisma.aIConversation.create({
        data: { sessionId: `sess_${Date.now()}`, userId: req.userId || null, title: message.substring(0, 50) },
      });
    }

    await req.prisma.aIMessage.create({
      data: { conversationId: conversation.id, role: 'USER', content: message },
    });

    const result = await vaidyaService.chat(message, history, products.map(p => ({ ...p, category: p.category.name, benefits: p.benefits || [] })));

    await req.prisma.aIMessage.create({
      data: { conversationId: conversation.id, role: 'ASSISTANT', content: result.message, model: result.model, tokensUsed: result.tokensUsed, recommendations: result.recommendations },
    });

    const recommendedProducts = result.recommendations.length
      ? await req.prisma.product.findMany({
          where: { id: { in: result.recommendations }, isActive: true },
          select: {
            id: true,
            name: true,
            slug: true,
            price: true,
            mrp: true,
            shortDescription: true,
            images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 1 }
          }
        })
      : [];

    res.json({ success: true, conversationId: conversation.id, message: result.message, recommendations: recommendedProducts });
  } catch (error) { next(error); }
});

// Get conversations
router.get('/conversations', authenticate, async (req, res, next) => {
  try {
    const conversations = await req.prisma.aIConversation.findMany({
      where: { userId: req.userId },
      select: { id: true, title: true, createdAt: true, updatedAt: true, _count: { select: { messages: true } } },
      orderBy: { updatedAt: 'desc' },
      take: 20,
    });
    res.json({ success: true, conversations });
  } catch (error) { next(error); }
});

// Get single conversation
router.get('/conversations/:id', authenticate, async (req, res, next) => {
  try {
    const conversation = await req.prisma.aIConversation.findFirst({
      where: { id: req.params.id, userId: req.userId },
      include: { messages: { orderBy: { createdAt: 'asc' } } },
    });
    if (!conversation) throw new AppError('Conversation not found', 404);

    const allRecommendations = conversation.messages.flatMap(m => m.recommendations);
    const products = allRecommendations.length
      ? await req.prisma.product.findMany({ where: { id: { in: allRecommendations } }, select: { id: true, name: true, slug: true, price: true } })
      : [];

    res.json({ success: true, conversation, recommendedProducts: products });
  } catch (error) { next(error); }
});

// Delete conversation
router.delete('/conversations/:id', authenticate, async (req, res, next) => {
  try {
    await req.prisma.aIConversation.deleteMany({ where: { id: req.params.id, userId: req.userId } });
    res.json({ success: true, message: 'Conversation deleted' });
  } catch (error) { next(error); }
});

module.exports = router;
