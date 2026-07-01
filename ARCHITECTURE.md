# Messaging App Server Architecture

## Directory Structure

```
messaging-app/
├── src/
│   ├── index.ts                 # Main server entry point
│   ├── services/
│   │   └── supabaseService.ts   # Supabase client & DB operations
│   ├── routes/
│   │   ├── authRoutes.ts        # Authentication endpoints
│   │   ├── messageRoutes.ts     # Message endpoints
│   │   ├── userRoutes.ts        # User endpoints
│   │   └── notificationRoutes.ts # Notification endpoints
│   ├── socket/
│   │   └── socketHandlers.ts    # Socket.IO event handlers
│   ├── middleware/
│   │   ├── auth.ts              # JWT authentication
│   │   ├── errorHandler.ts      # Error handling
│   │   └── validation.ts        # Input validation
│   └── utils/
│       └── logger.ts            # Logging utility
├── sql/
│   └── schema.sql               # Database schema
├── dist/                        # Compiled JavaScript
├── .env.example                 # Environment variables template
├── tsconfig.json                # TypeScript configuration
├── package.json                 # Dependencies
├── README.md                    # Documentation
├── ARCHITECTURE.md              # Architecture guide
├── CONTRIBUTING.md              # Contributing guidelines
└── .gitignore                   # Git ignore rules
```

## Architecture Overview

### Server Setup
- Express.js for HTTP API
- Socket.IO for real-time communications
- CORS enabled for cross-origin requests
- HTTP server wrapping for Socket.IO integration

### Authentication
- Supabase Auth for user management
- JWT tokens for API requests
- Auth middleware on protected routes
- Token validation on every protected request

### Database
- Supabase (PostgreSQL)
- Real-time subscriptions for live updates
- Row-level security for data protection
- Optimized indexes for query performance

### Real-time Communication
- Socket.IO for bidirectional communication
- User connection tracking
- Message and notification delivery
- Typing indicators and status updates

## Data Flow

### Message Sending Flow
1. Client emits `message:send` event with message data
2. Socket handler receives and validates data
3. Message stored in database via Supabase
4. Notification created automatically
5. If recipient online: direct Socket.IO delivery with `message:received`
6. If recipient offline: stored in database, delivered on reconnection
7. Sender receives `message:sent` confirmation
8. Read receipts sent via Socket.IO when recipient reads message

### Notification Flow
1. Event triggers notification creation (message, friend request, system)
2. Stored in database with metadata
3. Real-time subscription notifies connected clients
4. Socket.IO emits `notification:new` to recipient if online
5. Notification stored for offline retrieval
6. User can mark as read or delete

### User Status Flow
1. User connects and emits `user:join` with userId
2. User connection added to in-memory map
3. Broadcast `user:online` to all connected clients
4. On disconnect, user removed from map
5. Broadcast `user:offline` to all connected clients

## Key Features

### Real-time Messaging
- Instant message delivery via Socket.IO
- Fallback to database for offline users
- Message read status tracking
- Attachment URL support
- Conversation history retrieval

### Notifications
- Automatic creation on new messages
- Mark as read functionality
- Mark all as read
- Delete individual notifications
- Unread count filtering
- Notification types: message, friend_request, system

### User Management
- Profile creation on signup
- User search by email or username
- Profile updates with avatar support
- Public user profile viewing

### Status Tracking
- Online/offline status via Socket.IO
- Typing indicators (start/stop)
- Last seen timestamps
- Read receipts on messages

## API Response Format

**Success (200-201)**
```json
{
  "message": "Operation successful",
  "data": { /* resource data */ },
  "count": 10
}
```

**Error (4xx-5xx)**
```json
{
  "error": "Error message",
  "details": { /* optional validation errors */ }
}
```

## Environment Variables

```env
PORT=3001                          # Server port
NODE_ENV=development               # Environment (development/production)
CORS_ORIGIN=http://localhost:3000  # CORS origin for client
SUPABASE_URL=                      # Supabase project URL
SUPABASE_ANON_KEY=                 # Supabase anonymous key
JWT_SECRET=                        # JWT secret key for token verification
LOG_LEVEL=info                     # Logging level (debug/info/warn/error)
```

## Error Handling

The application includes comprehensive error handling:

1. **Input Validation**
   - Email format validation
   - Password minimum length (6 chars)
   - Required field checking
   - Custom validation rules

2. **Database Operation Errors**
   - Supabase error catching
   - Row-level security violations
   - Constraint violations

3. **Socket.IO Error Events**
   - Connection errors
   - Emit error handlers
   - Graceful disconnect handling

4. **Centralized Error Middleware**
   - Global error handler
   - Status code mapping
   - Error logging

## Performance Considerations

1. **Database Indexes**
   - `idx_messages_sender_id` - Query by sender
   - `idx_messages_recipient_id` - Query by recipient
   - `idx_messages_created_at` - Sorted queries
   - `idx_messages_is_read` - Read status filtering
   - `idx_notifications_user_id` - User notifications
   - `idx_notifications_created_at` - Sorted notifications

2. **Connection Management**
   - Supabase connection pooling
   - Socket.IO connection reuse
   - In-memory user connection map

3. **Query Optimization**
   - Message pagination (limit/offset)
   - Notification filtering (unread only)
   - User search with ILIKE

4. **Real-time Efficiency**
   - Targeted message subscriptions (sender + recipient)
   - User-specific notification subscriptions
   - Direct Socket.IO delivery when possible

## Security Features

1. **Authentication**
   - JWT token validation
   - Supabase Auth management
   - Password hashing (bcrypt)

2. **Authorization**
   - Row-level security policies
   - User ownership verification
   - Recipient validation

3. **Data Protection**
   - RLS on all tables
   - CORS validation
   - Input sanitization

## Scaling Considerations

1. **Horizontal Scaling**
   - Stateless Express servers
   - Redis for Socket.IO adapter (future)
   - Load balancer for API requests

2. **Database Scaling**
   - Supabase handles replication
   - Read replicas for queries
   - Archive old messages

3. **Real-time Scaling**
   - Socket.IO clustering
   - Message queue for offline delivery
   - Notification batching
