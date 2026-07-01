# Messaging App

A real-time messaging application built with Node.js, TypeScript, Express, Socket.IO, and Supabase.

## Features

- **User Authentication**: Sign up and sign in with email/password via Supabase Auth
- **Real-time Messaging**: Send and receive messages instantly with Socket.IO
- **Notifications**: Get notified when new messages arrive
- **User Search**: Find and connect with other users
- **Online Status**: See who's online in real-time
- **Message Read Status**: Track message delivery and read receipts
- **Typing Indicators**: See when someone is typing
- **User Profiles**: Manage user information and avatars

## Tech Stack

- **Backend**: Node.js, TypeScript, Express.js
- **Real-time**: Socket.IO
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth, JWT
- **Logging**: Pino
- **Development**: ts-node, ESLint, Prettier

## Installation

### Prerequisites

- Node.js 18+
- Supabase account and project

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/SamSegz/Messaging-app.git
   cd Messaging-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your Supabase credentials:
   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-anon-key
   JWT_SECRET=your-secret-key
   ```

4. **Setup Supabase Database**
   
   Run the SQL schema in your Supabase SQL editor:
   ```bash
   cat sql/schema.sql
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```
   
   The server will run on `http://localhost:3001`

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/signin` - Sign in user
- `POST /api/auth/signout` - Sign out user

### Messages
- `GET /api/messages` - Get messages between users
- `POST /api/messages` - Send a message
- `PUT /api/messages/:messageId/read` - Mark message as read

### Users
- `GET /api/users/me` - Get current user profile
- `GET /api/users/search` - Search users
- `GET /api/users/:userId` - Get user by ID
- `PUT /api/users/me` - Update user profile

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:notificationId/read` - Mark notification as read
- `DELETE /api/notifications/:notificationId` - Delete notification
- `PUT /api/notifications/read/all` - Mark all notifications as read

## Socket.IO Events

### Client to Server
- `user:join` - User joins (sends userId)
- `message:send` - Send message
- `message:read` - Mark message as read
- `typing:start` - Start typing indicator
- `typing:stop` - Stop typing indicator
- `notification:read` - Mark notification as read

### Server to Client
- `user:online` - User came online
- `user:offline` - User went offline
- `message:received` - New message received
- `message:sent` - Message delivery confirmation
- `message:read` - Message was read
- `typing:active` - User is typing
- `typing:stopped` - User stopped typing
- `notification:new` - New notification

## Development

### Build
```bash
npm run build
```

### Format Code
```bash
npm run format
```

### Lint
```bash
npm run lint
```

### Type Check
```bash
npm run type-check
```

## Database Schema

### Users Table
- `id` (UUID) - Primary key
- `email` (TEXT) - User email
- `username` (TEXT) - User username
- `avatar_url` (TEXT) - Profile picture URL
- `created_at` (TIMESTAMP) - Account creation date

### Messages Table
- `id` (UUID) - Primary key
- `sender_id` (UUID) - Sender user ID
- `recipient_id` (UUID) - Recipient user ID
- `content` (TEXT) - Message content
- `attachment_url` (TEXT) - Optional attachment URL
- `is_read` (BOOLEAN) - Read status
- `created_at` (TIMESTAMP) - Message timestamp

### Notifications Table
- `id` (UUID) - Primary key
- `user_id` (UUID) - Recipient user ID
- `sender_id` (UUID) - Sender user ID
- `type` (TEXT) - Notification type (message, friend_request, system)
- `content` (TEXT) - Notification content
- `message_id` (UUID) - Related message ID
- `is_read` (BOOLEAN) - Read status
- `created_at` (TIMESTAMP) - Notification timestamp

## License

MIT
