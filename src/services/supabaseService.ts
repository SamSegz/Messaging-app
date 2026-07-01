import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { logger } from '../utils/logger';

let supabase: SupabaseClient;

export const initializeSupabase = (): SupabaseClient => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_ANON_KEY environment variables');
  }

  supabase = createClient(url, key);
  logger.info('Supabase client initialized');
  return supabase;
};

export const getSupabase = (): SupabaseClient => {
  if (!supabase) {
    throw new Error('Supabase not initialized');
  }
  return supabase;
};

// Authentication
export const signUp = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  if (error) throw error;
  return data;
};

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;
  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

// User operations
export const getUserById = async (userId: string) => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();
  if (error) throw error;
  return data;
};

export const createUserProfile = async (userId: string, profile: any) => {
  const { data, error } = await supabase
    .from('users')
    .insert([{ id: userId, ...profile }])
    .select();
  if (error) throw error;
  return data[0];
};

export const updateUserProfile = async (userId: string, updates: any) => {
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select();
  if (error) throw error;
  return data[0];
};

export const getUsersBySearch = async (searchQuery: string) => {
  const { data, error } = await supabase
    .from('users')
    .select('id, email, username, avatar_url')
    .or(`email.ilike.%${searchQuery}%,username.ilike.%${searchQuery}%`);
  if (error) throw error;
  return data;
};

// Message operations
export const createMessage = async (message: any) => {
  const { data, error } = await supabase
    .from('messages')
    .insert([message])
    .select();
  if (error) throw error;
  return data[0];
};

export const getMessages = async (
  senderId: string,
  recipientId: string,
  limit: number = 50,
  offset: number = 0
) => {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .or(
      `and(sender_id.eq.${senderId},recipient_id.eq.${recipientId}),and(sender_id.eq.${recipientId},recipient_id.eq.${senderId})`
    )
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);
  if (error) throw error;
  return data;
};

export const markMessageAsRead = async (messageId: string) => {
  const { data, error } = await supabase
    .from('messages')
    .update({ is_read: true })
    .eq('id', messageId)
    .select();
  if (error) throw error;
  return data[0];
};

// Notification operations
export const createNotification = async (notification: any) => {
  const { data, error } = await supabase
    .from('notifications')
    .insert([notification])
    .select();
  if (error) throw error;
  return data[0];
};

export const getNotifications = async (userId: string, unreadOnly: boolean = false) => {
  let query = supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId);

  if (unreadOnly) {
    query = query.eq('is_read', false);
  }

  const { data, error } = await query.order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};

export const markNotificationAsRead = async (notificationId: string) => {
  const { data, error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
    .select();
  if (error) throw error;
  return data[0];
};

export const deleteNotification = async (notificationId: string) => {
  const { error } = await supabase
    .from('notifications')
    .delete()
    .eq('id', notificationId);
  if (error) throw error;
};

// Subscribe to real-time changes
export const subscribeToMessages = (
  senderId: string,
  recipientId: string,
  callback: (payload: any) => void
) => {
  const channel = supabase
    .channel(`messages:${senderId}:${recipientId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `or(and(sender_id=eq.${senderId},recipient_id=eq.${recipientId}),and(sender_id=eq.${recipientId},recipient_id=eq.${senderId}))`,
      },
      (payload) => callback(payload)
    )
    .subscribe();

  return channel;
};

export const subscribeToNotifications = (userId: string, callback: (payload: any) => void) => {
  const channel = supabase
    .channel(`notifications:${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`,
      },
      (payload) => callback(payload)
    )
    .subscribe();

  return channel;
};
