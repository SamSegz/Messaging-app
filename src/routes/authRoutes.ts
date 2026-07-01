import { Router, Request, Response } from 'express';
import * as supabaseService from '../services/supabaseService';
import { validateInput } from '../middleware/validation';
import { logger } from '../utils/logger';

export const authRoutes = Router();

interface SignUpRequest extends Request {
  body: {
    email: string;
    password: string;
    username?: string;
  };
}

interface SignInRequest extends Request {
  body: {
    email: string;
    password: string;
  };
}

// Sign up
authRoutes.post('/signup', async (req: SignUpRequest, res: Response) => {
  try {
    const { email, password, username } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Create auth user
    const authData = await supabaseService.signUp(email, password);
    const userId = authData.user?.id;

    if (!userId) {
      return res.status(500).json({ error: 'Failed to create user' });
    }

    // Create user profile
    const userProfile = await supabaseService.createUserProfile(userId, {
      email,
      username: username || email.split('@')[0],
      avatar_url: null,
      created_at: new Date().toISOString(),
    });

    logger.info(`User registered: ${userId}`);

    res.status(201).json({
      message: 'User registered successfully',
      user: userProfile,
      session: authData.session,
    });
  } catch (error) {
    logger.error('Sign up error:', error);
    res.status(500).json({ error: 'Failed to register user' });
  }
});

// Sign in
authRoutes.post('/signin', async (req: SignInRequest, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const authData = await supabaseService.signIn(email, password);
    const userId = authData.user?.id;

    if (!userId) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const userProfile = await supabaseService.getUserById(userId);

    logger.info(`User signed in: ${userId}`);

    res.json({
      message: 'Sign in successful',
      user: userProfile,
      session: authData.session,
    });
  } catch (error) {
    logger.error('Sign in error:', error);
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// Sign out
authRoutes.post('/signout', async (req: Request, res: Response) => {
  try {
    await supabaseService.signOut();
    res.json({ message: 'Sign out successful' });
  } catch (error) {
    logger.error('Sign out error:', error);
    res.status(500).json({ error: 'Failed to sign out' });
  }
});
