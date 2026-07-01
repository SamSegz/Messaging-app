# Messaging App - Real-time Messaging with Supabase & Socket.IO

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.2-blue)](https://www.typescriptlang.org/)

A production-ready real-time messaging application built with **Node.js**, **TypeScript**, **Express**, **Socket.IO**, and **Supabase**. Features user authentication, real-time notifications, typing indicators, and message delivery tracking.

## ✨ Features

- **🔐 User Authentication**: Secure sign up/sign in with email & password via Supabase Auth
- **💬 Real-time Messaging**: Instant message delivery with Socket.IO
- **🔔 Notifications**: Automatic notifications for new messages and events
- **🔍 User Search**: Find and connect with other users by email or username
- **👥 Online Status**: Real-time online/offline status indicators
- **📖 Read Receipts**: Track message delivery and read status
- **⌨️ Typing Indicators**: See when someone is typing
- **👤 User Profiles**: Manage profiles with avatar support
- **📱 Responsive API**: RESTful API with pagination support
- **🛡️ Security**: JWT authentication, row-level security, input validation
- **📊 Logging**: Comprehensive logging with Pino
- **🚀 Production Ready**: Error handling, validation, and optimized queries

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----|
| **Runtime** | Node.js |
| **Language** | TypeScript 5.2 |
| **API Framework** | Express.js 4.18 |
| **Real-time** | Socket.IO 4.6 |
| **Database** | Supabase (PostgreSQL) |
| **Authentication** | Supabase Auth + JWT |
| **Logging** | Pino 8.16 |
| **Password Hashing** | Bcrypt 5.1 |
| **Validation** | Custom middleware |
| **Development** | ts-node, ESLint, Prettier |

## 📋 Prerequisites

- Node.js 18+ ([Download](https://nodejs.org/))
- npm 9+ or yarn
- Supabase account ([Sign up free](https://supabase.com))
- Git

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/SamSegz/Messaging-app.git
cd Messaging-app
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Update `.env` with your credentials:

```env
PORT=3001
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000

# Supabase Setup
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key

# Logging
LOG_LEVEL=info
```

### 4. Setup Supabase Database

In your Supabase dashboard:

1. Go to **SQL Editor**
2. Create new query
3. Copy and paste the entire contents of `sql/schema.sql`
4. Execute the query

This creates tables, indexes, and row-level security policies.

### 5. Start Development Server

```bash
npm run dev
```

Server will run on `http://localhost:3001`

## 📚 API Documentation

### Authentication Endpoints

#### Sign Up
```http
POST /api/auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword",
  "username": "johndoe"
}

Response 201:
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "johndoe",
    "avatar_url": null
  },
  "session": {...}
}
```

#### Sign In
```http
POST /api/auth/signin
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword"
}

Response 200:
{
  "message": "Sign in successful",
  "user": {...},
  "session": {...}
}
```

#### Sign Out
```http
POST /api/auth/signout
Authorization: Bearer {token}

Response 200:
{
  "message": "Sign out successful"
}
```

### Message Endpoints

#### Get Conversation Messages
```http
GET /api/messages?senderId=uuid1&recipientId=uuid2&limit=50&offset=0
Authorization: Bearer {token}

Response 200:
{
  "messages": [...],
  "count": 50
}
```

#### Send Message
```http
POST /api/messages
Authorization: Bearer {token}
Content-Type: application/json

{
  "recipientId": "uuid",
  "content": "Hello, how are you?",
  "attachmentUrl": null
}

Response 201:
{
  "message": "Message sent successfully",
  "data": {
    "id": "uuid",
    "sender_id": "uuid",
    "recipient_id": "uuid",
    "content": "Hello, how are you?",
    "is_read": false,
    "created_at": "2026-07-01T10:00:00Z"
  }
}
```

#### Mark Message as Read
```http
PUT /api/messages/{messageId}/read
Authorization: Bearer {token}

Response 200:
{
  "message": "Message marked as read",
  "data": {...}
}
```

### User Endpoints

#### Get Current User Profile
```http
GET /api/users/me
Authorization: Bearer {token}

Response 200:
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "johndoe",
    "avatar_url": null,
    "created_at": "2026-07-01T10:00:00Z"
  }
}
```

#### Search Users
```http
GET /api/users/search?search=john
Authorization: Bearer {token}

Response 200:
{
  "users": [
    {
      "id": "uuid",
      "email": "john@example.com",
      "username": "johndoe",
      "avatar_url": null
    }
  ],
  "count": 1
}
```

#### Get User by ID
```http
GET /api/users/{userId}
Authorization: Bearer {token}

Response 200:
{
  "user": {...}
}
```

#### Update User Profile
```http
PUT /api/users/me
Authorization: Bearer {token}
Content-Type: application/json

{
  "username": "newusername",
  "avatar_url": "https://example.com/avatar.jpg"
}

Response 200:
{
  "message": "User profile updated successfully",
  "user": {...}
}
```

### Notification Endpoints

#### Get Notifications
```http
GET /api/notifications?unreadOnly=false
Authorization: Bearer {token}

Response 200:
{
  "notifications": [...],
  "count": 10
}
```

#### Mark Notification as Read
```http
PUT /api/notifications/{notificationId}/read
Authorization: Bearer {token}

Response 200:
{
  "message": "Notification marked as read",
  "notification": {...}
}
```

#### Delete Notification
```http
DELETE /api/notifications/{notificationId}
Authorization: Bearer {token}

Response 200:
{
  "message": "Notification deleted successfully"
}
```

#### Mark All as Read
```http
PUT /api/notifications/read/all
Authorization: Bearer {token}

Response 200:
{
  "message": "Marked 5 notifications as read"
}
```

## 🔌 Socket.IO Events

### Client → Server

**User Join**
```javascript
socket.emit('user:join', 'user-id-here');
```

**Send Message**
```javascript
socket.emit('message:send', {
  senderId: 'user-id',
  recipientId: 'recipient-id',
  content: 'Hello!',
  attachmentUrl: null
});
```

**Mark as Read**
```javascript
socket.emit('message:read', {
  messageId: 'message-id'
});
```

**Typing Indicator - Start**
```javascript
socket.emit('typing:start', {
  senderId: 'user-id',
  recipientId: 'recipient-id'
});
```

**Typing Indicator - Stop**
```javascript
socket.emit('typing:stop', {
  senderId: 'user-id',
  recipientId: 'recipient-id'
});
```

**Mark Notification as Read**
```javascript
socket.emit('notification:read', {
  notificationId: 'notification-id'
});
```

### Server → Client

**User Online**
```javascript
socket.on('user:online', (data) => {
  // { userId, socketId }
});
```

**User Offline**
```javascript
socket.on('user:offline', (data) => {
  // { userId }
});
```

**Message Received**
```javascript
socket.on('message:received', (data) => {
  // {
  //   messageId,
  //   senderId,
  //   content,
  //   attachmentUrl,
  //   timestamp
  // }
});
```

**Message Sent**
```javascript
socket.on('message:sent', (data) => {
  // { messageId, status: 'delivered' }
});
```

**Message Read**
```javascript
socket.on('message:read', (data) => {
  // { messageId }
});
```

**Typing Active**
```javascript
socket.on('typing:active', (data) => {
  // { userId }
});
```

**Typing Stopped**
```javascript
socket.on('typing:stopped', (data) => {
  // { userId }
});
```

**New Notification**
```javascript
socket.on('notification:new', (data) => {
  // {
  //   type: 'message',
  //   senderId,
  //   content,
  //   messageId
  // }
});
```

**Message Error**
```javascript
socket.on('message:error', (data) => {
  // { message: 'Error description' }
});
```

## 📁 Project Structure

```
messaging-app/
├── src/
│   ├── index.ts                 # Server entry point
│   ├── services/
│   │   └── supabaseService.ts   # Database operations
│   ├── routes/
│   │   ├── authRoutes.ts        # Auth endpoints
│   │   ├── messageRoutes.ts     # Message endpoints
│   │   ├── userRoutes.ts        # User endpoints
│   │   └── notificationRoutes.ts # Notification endpoints
│   ├── socket/
│   │   └── socketHandlers.ts    # Socket.IO handlers
│   ├── middleware/
│   │   ├── auth.ts              # JWT validation
│   │   ├── errorHandler.ts      # Error handling
│   │   └── validation.ts        # Input validation
│   └── utils/
│       └── logger.ts            # Logging utility
├── sql/
│   └── schema.sql               # Database schema
├── dist/                        # Compiled JS (generated)
├── .env.example                 # Environment template
├── tsconfig.json                # TypeScript config
├── package.json                 # Dependencies
├── README.md                    # This file
├── ARCHITECTURE.md              # Architecture details
├── CONTRIBUTING.md              # Contribution guide
└── .gitignore                   # Git ignore rules
```

## 🛠️ Development Commands

```bash
# Start development server with auto-reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Format code with Prettier
npm run format

# Lint code with ESLint
npm run lint

# Type check with TypeScript
npm run type-check
```

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  email TEXT UNIQUE NOT NULL,
  username TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Messages Table
```sql
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES users(id),
  recipient_id UUID NOT NULL REFERENCES users(id),
  content TEXT NOT NULL,
  attachment_url TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Notifications Table
```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  sender_id UUID REFERENCES users(id),
  type TEXT NOT NULL CHECK (type IN ('message', 'friend_request', 'system')),
  content TEXT NOT NULL,
  message_id UUID REFERENCES messages(id),
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 🔐 Security Features

- **JWT Authentication**: Token-based API authentication
- **Row-Level Security**: Database-level access control via Supabase RLS
- **Password Hashing**: Bcrypt for secure password storage
- **CORS**: Restricted cross-origin requests
- **Input Validation**: Email, password, and content validation
- **Error Handling**: Safe error messages (no stack traces in production)
- **Rate Limiting**: Ready for middleware implementation

## 📈 Performance Optimizations

- **Database Indexes**: Optimized queries on frequently accessed columns
- **Pagination**: Message history supports limit/offset
- **Connection Pooling**: Supabase manages database connections
- **Real-time Subscriptions**: Only subscribe to relevant data
- **Caching**: Ready for Redis integration

## 🚀 Deployment

### Deploy to Heroku

```bash
heroku create your-app-name
heroku config:set PORT=3001
heroku config:set SUPABASE_URL=your-supabase-url
heroku config:set SUPABASE_ANON_KEY=your-key
heroku config:set JWT_SECRET=your-secret
git push heroku main
```

### Deploy to Vercel/Railway

See deployment platform documentation for Node.js deployment.

## 📝 Logging

The application uses Pino for structured logging:

```typescript
import { logger } from './utils/logger';

logger.info('User signed in', { userId: user.id });
logger.warn('Slow query detected', { duration: 500 });
logger.error('Database error', error);
```

Set `LOG_LEVEL` in `.env` to control verbosity:
- `debug`: All logs
- `info`: Info, warn, error
- `warn`: Warn, error only
- `error`: Error only

## 🤝 Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file for details.

## 🙋 Support

- **Issues**: [GitHub Issues](https://github.com/SamSegz/Messaging-app/issues)
- **Discussions**: [GitHub Discussions](https://github.com/SamSegz/Messaging-app/discussions)
- **Email**: samstackcloud@gmail.com

## 🎉 Acknowledgments

- [Supabase](https://supabase.com) for backend-as-a-service
- [Socket.IO](https://socket.io) for real-time communication
- [Express.js](https://expressjs.com) for the web framework
- [TypeScript](https://www.typescriptlang.org) for type safety

## 📞 Contact

Have questions? Reach out:
- GitHub: [@SamSegz](https://github.com/SamSegz)
- Email: samstackcloud@gmail.com

---

**Made with ❤️ by SamSegz**
