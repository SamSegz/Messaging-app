import { Router, Request, Response } from 'express';
import * as supabaseService from '../services/supabaseService';
import { authMiddleware } from '../middleware/auth';
import { logger } from '../utils/logger';

export const userRoutes = Router();

userRoutes.use(authMiddleware);

interface UserQuery extends Request {
  query: {
    search?: string;
  };
  user?: { id: string };
}

interface UpdateProfileRequest extends Request {
  body: {
    username?: string;
    avatar_url?: string;
  };
  user?: { id: string };
}

// Get current user profile
userRoutes.get('/me', async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const user = await supabaseService.getUserById(userId);

    res.json({
      user,
    });
  } catch (error) {
    logger.error('Get current user error:', error);
    res.status(500).json({ error: 'Failed to retrieve user profile' });
  }
});

// Search users
userRoutes.get('/search', async (req: UserQuery, res: Response) => {
  try {
    const { search } = req.query;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    if (!search) {
      return res.status(400).json({ error: 'search query is required' });
    }

    const users = await supabaseService.getUsersBySearch(String(search));

    // Filter out current user
    const filteredUsers = users.filter((u: any) => u.id !== userId);

    logger.info(`User search: "${search}" - found ${filteredUsers.length} users`);

    res.json({
      users: filteredUsers,
      count: filteredUsers.length,
    });
  } catch (error) {
    logger.error('Search users error:', error);
    res.status(500).json({ error: 'Failed to search users' });
  }
});

// Get user by ID
userRoutes.get('/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.user?.id;

    if (!currentUserId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const user = await supabaseService.getUserById(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      user,
    });
  } catch (error) {
    logger.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to retrieve user' });
  }
});

// Update user profile
userRoutes.put('/me', async (req: UpdateProfileRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { username, avatar_url } = req.body;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const updates: any = {};
    if (username) updates.username = username;
    if (avatar_url) updates.avatar_url = avatar_url;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }

    const updatedUser = await supabaseService.updateUserProfile(userId, updates);

    logger.info(`User profile updated: ${userId}`);

    res.json({
      message: 'User profile updated successfully',
      user: updatedUser,
    });
  } catch (error) {
    logger.error('Update user profile error:', error);
    res.status(500).json({ error: 'Failed to update user profile' });
  }
});
