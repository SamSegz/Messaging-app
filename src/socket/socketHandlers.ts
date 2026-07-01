import { Server as SocketIOServer, Socket } from 'socket.io';
import { logger } from '../utils/logger';
import * as supabaseService from '../services/supabaseService';
import { getSupabase } from '../services/supabaseService';

const userConnections = new Map<string, string>(); // userId -> socketId

export const setupSocketHandlers = (io: SocketIOServer) => {
  io.on('connection', (socket: Socket) => {
    logger.info(`Client connected: ${socket.id}`);

    // User joins
    socket.on('user:join', (userId: string) => {
      userConnections.set(userId, socket.id);
      socket.join(`user:${userId}`);
      logger.info(`User ${userId} joined`);
      
      // Broadcast user online status
      socket.broadcast.emit('user:online', { userId, socketId: socket.id });
    });

    // Send message
    socket.on('message:send', async (data: any) => {
      try {
        const { senderId, recipientId, content, attachmentUrl } = data;

        // Save message to database
        const message = await supabaseService.createMessage({
          sender_id: senderId,
          recipient_id: recipientId,
          content,
          attachment_url: attachmentUrl,
          is_read: false,
          created_at: new Date().toISOString(),
        });

        logger.info(`Message created from ${senderId} to ${recipientId}`);

        // Send to recipient if online
        const recipientSocketId = userConnections.get(recipientId);
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('message:received', {
            messageId: message.id,
            senderId,
            content,
            attachmentUrl,
            timestamp: message.created_at,
          });
        }

        // Send to sender (confirmation)
        socket.emit('message:sent', {
          messageId: message.id,
          status: 'delivered',
        });

        // Create notification
        await supabaseService.createNotification({
          user_id: recipientId,
          sender_id: senderId,
          type: 'message',
          content: `New message from user ${senderId}`,
          message_id: message.id,
          is_read: false,
          created_at: new Date().toISOString(),
        });

        // Emit notification to recipient
        if (recipientSocketId) {
          io.to(recipientSocketId).emit('notification:new', {
            type: 'message',
            senderId,
            content,
            messageId: message.id,
          });
        }
      } catch (error) {
        logger.error('Error sending message:', error);
        socket.emit('message:error', { message: 'Failed to send message' });
      }
    });

    // Mark message as read
    socket.on('message:read', async (data: any) => {
      try {
        const { messageId } = data;
        await supabaseService.markMessageAsRead(messageId);
        socket.broadcast.emit('message:read', { messageId });
        logger.info(`Message ${messageId} marked as read`);
      } catch (error) {
        logger.error('Error marking message as read:', error);
      }
    });

    // Typing indicator
    socket.on('typing:start', (data: any) => {
      const { senderId, recipientId } = data;
      const recipientSocketId = userConnections.get(recipientId);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('typing:active', {
          userId: senderId,
        });
      }
    });

    socket.on('typing:stop', (data: any) => {
      const { senderId, recipientId } = data;
      const recipientSocketId = userConnections.get(recipientId);
      if (recipientSocketId) {
        io.to(recipientSocketId).emit('typing:stopped', {
          userId: senderId,
        });
      }
    });

    // Mark notification as read
    socket.on('notification:read', async (data: any) => {
      try {
        const { notificationId } = data;
        await supabaseService.markNotificationAsRead(notificationId);
        logger.info(`Notification ${notificationId} marked as read`);
      } catch (error) {
        logger.error('Error marking notification as read:', error);
      }
    });

    // User disconnects
    socket.on('disconnect', () => {
      // Find and remove user connection
      for (const [userId, socketId] of userConnections.entries()) {
        if (socketId === socket.id) {
          userConnections.delete(userId);
          socket.broadcast.emit('user:offline', { userId });
          logger.info(`User ${userId} went offline`);
          break;
        }
      }
    });

    socket.on('error', (error) => {
      logger.error('Socket error:', error);
    });
  });
};

export const getOnlineUsers = (): string[] => {
  return Array.from(userConnections.keys());
};

export const getUserSocketId = (userId: string): string | undefined => {
  return userConnections.get(userId);
};
