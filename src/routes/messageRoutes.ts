import { Router, Request, Response } from 'express';
import * as supabaseService from '../services/supabaseService';
import { authMiddleware } from '../middleware/auth';
import { logger } from '../utils/logger';

export const messageRoutes = Router();

messageRoutes.use(authMiddleware);

interface MessageQuery extends Request {
  query: {
    senderId: string;
    recipientId: string;
    limit?: string;
    offset?: string;
  };
  user?: { id: string };
}

interface SendMessageRequest extends Request {
  body: {
    recipientId: string;
    content: string;
    attachmentUrl?: string;
  };
  user?: { id: string };
}

interface MarkReadRequest extends Request {
  body: {
    messageId: string;
  };
}

// Get messages between two users
messageRoutes.get('/', async (req: MessageQuery, res: Response) => {
  try {
    const { senderId, recipientId, limit = '50', offset = '0' } = req.query;
    const userId = req.user?.id;

    if (!senderId || !recipientId) {
      return res.status(400).json({ error: 'senderId and recipientId are required' });
    }

    // Verify user is one of the participants
    if (userId !== senderId && userId !== recipientId) {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const messages = await supabaseService.getMessages(
      senderId,
      recipientId,
      parseInt(limit),
      parseInt(offset)
    );

    logger.info(`Retrieved messages between ${senderId} and ${recipientId}`);

    res.json({
      messages,
      count: messages.length,
    });
  } catch (error) {
    logger.error('Get messages error:', error);
    res.status(500).json({ error: 'Failed to retrieve messages' });
  }
});

// Send message
messageRoutes.post('/', async (req: SendMessageRequest, res: Response) => {
  try {
    const { recipientId, content, attachmentUrl } = req.body;
    const senderId = req.user?.id;

    if (!senderId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!recipientId || !content) {
      return res.status(400).json({ error: 'recipientId and content are required' });
    }

    if (senderId === recipientId) {
      return res.status(400).json({ error: 'Cannot send message to yourself' });
    }

    const message = await supabaseService.createMessage({
      sender_id: senderId,
      recipient_id: recipientId,
      content,
      attachment_url: attachmentUrl || null,
      is_read: false,
      created_at: new Date().toISOString(),
    });

    // Create notification
    await supabaseService.createNotification({
      user_id: recipientId,
      sender_id: senderId,
      type: 'message',
      content: `New message from user`,
      message_id: message.id,
      is_read: false,
      created_at: new Date().toISOString(),
    });

    logger.info(`Message sent from ${senderId} to ${recipientId}`);

    res.status(201).json({
      message: 'Message sent successfully',
      data: message,
    });
  } catch (error) {
    logger.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Mark message as read
messageRoutes.put('/:messageId/read', async (req: MarkReadRequest, res: Response) => {
  try {
    const { messageId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const message = await supabaseService.markMessageAsRead(messageId);

    logger.info(`Message ${messageId} marked as read`);

    res.json({
      message: 'Message marked as read',
      data: message,
    });
  } catch (error) {
    logger.error('Mark message as read error:', error);
    res.status(500).json({ error: 'Failed to mark message as read' });
  }
});
