import { Router, Request, Response } from 'express';
import * as supabaseService from '../services/supabaseService';
import { authMiddleware } from '../middleware/auth';
import { logger } from '../utils/logger';

export const notificationRoutes = Router();

notificationRoutes.use(authMiddleware);

interface NotificationQuery extends Request {
  query: {
    unreadOnly?: string;
  };
  user?: { id: string };
}

interface MarkReadRequest extends Request {
  body: {
    notificationId: string;
  };
}

// Get notifications for current user
notificationRoutes.get('/', async (req: NotificationQuery, res: Response) => {
  try {
    const userId = req.user?.id;
    const { unreadOnly } = req.query;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const unreadFilter = unreadOnly === 'true';
    const notifications = await supabaseService.getNotifications(userId, unreadFilter);

    logger.info(`Retrieved ${notifications.length} notifications for user ${userId}`);

    res.json({
      notifications,
      count: notifications.length,
    });
  } catch (error) {
    logger.error('Get notifications error:', error);
    res.status(500).json({ error: 'Failed to retrieve notifications' });
  }
});

// Mark notification as read
notificationRoutes.put('/:notificationId/read', async (req: Request, res: Response) => {
  try {
    const { notificationId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const notification = await supabaseService.markNotificationAsRead(notificationId);

    logger.info(`Notification ${notificationId} marked as read`);

    res.json({
      message: 'Notification marked as read',
      notification,
    });
  } catch (error) {
    logger.error('Mark notification as read error:', error);
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
});

// Delete notification
notificationRoutes.delete('/:notificationId', async (req: Request, res: Response) => {
  try {
    const { notificationId } = req.params;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    await supabaseService.deleteNotification(notificationId);

    logger.info(`Notification ${notificationId} deleted`);

    res.json({
      message: 'Notification deleted successfully',
    });
  } catch (error) {
    logger.error('Delete notification error:', error);
    res.status(500).json({ error: 'Failed to delete notification' });
  }
});

// Mark all notifications as read
notificationRoutes.put('/read/all', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const notifications = await supabaseService.getNotifications(userId, true);

    // Mark each notification as read
    for (const notification of notifications) {
      await supabaseService.markNotificationAsRead(notification.id);
    }

    logger.info(`All notifications marked as read for user ${userId}`);

    res.json({
      message: `Marked ${notifications.length} notifications as read`,
    });
  } catch (error) {
    logger.error('Mark all notifications as read error:', error);
    res.status(500).json({ error: 'Failed to mark notifications as read' });
  }
});
