# Socket.IO Documentation

## 🔌 Connection

### Connect to Socket.IO Server

```javascript
const socket = io('http://localhost:3000', {
  auth: {
    token: 'your-jwt-token-here'
  }
});
```

---

## 📡 Namespaces

### Main Namespace `/`
Default namespace for general real-time communication

### Chat Namespace `/chat`
Dedicated for chat functionality
```javascript
const chatSocket = io('http://localhost:3000/chat', {
  auth: { token: 'your-token' }
});
```

### Notifications Namespace `/notifications`
Dedicated for notifications
```javascript
const notifSocket = io('http://localhost:3000/notifications', {
  auth: { token: 'your-token' }
});
```

### Admin Namespace `/admin`
Admin-only namespace (requires admin role)
```javascript
const adminSocket = io('http://localhost:3000/admin', {
  auth: { token: 'admin-token' }
});
```

---

## 📤 Client Events (Emit)

### 1. sendMessage
Send direct message to another user
```javascript
socket.emit('sendMessage', {
  to: 'recipientUserId',
  message: 'Hello!'
}, (response) => {
  console.log(response); // { success: true, message: "..." }
});
```
**Rate Limit:** 20 messages per minute

### 2. typing
Send typing indicator
```javascript
socket.emit('typing', {
  to: 'recipientUserId',
  isTyping: true
});
```
**Rate Limit:** 30 per minute

### 3. joinRoom
Join a chat room
```javascript
socket.emit('joinRoom', 'room-id-123', (response) => {
  console.log(response); // { success: true, message: "..." }
});
```

### 4. leaveRoom
Leave a chat room
```javascript
socket.emit('leaveRoom', 'room-id-123', (callback) => {
  console.log(callback);
});
```

### 5. roomMessage
Send message to a room
```javascript
socket.emit('roomMessage', {
  roomId: 'room-id-123',
  message: 'Hello room!'
}, (response) => {
  console.log(response);
});
```
**Rate Limit:** 10 messages per minute

### 6. sendNotification
Send notification to user
```javascript
socket.emit('sendNotification', {
  to: 'userId',
  type: 'info',
  message: 'You have a new follower'
});
```

### 7. ping
Test connection
```javascript
socket.emit('ping', (response) => {
  console.log(response); // { pong: true, timestamp: ... }
});
```

---

## 📥 Server Events (Listen)

### 1. connected
Emitted when successfully connected
```javascript
socket.on('connected', (data) => {
  console.log(data);
  // { socketId: '...', message: '...', timestamp: ... }
});
```

### 2. receiveMessage
Receive direct message
```javascript
socket.on('receiveMessage', (data) => {
  console.log(data);
  // { from: 'userId', message: '...', timestamp: ... }
});
```

### 3. userTyping
User typing indicator
```javascript
socket.on('userTyping', (data) => {
  console.log(data);
  // { from: 'userId', isTyping: true }
});
```

### 4. notification
Receive notification
```javascript
socket.on('notification', (data) => {
  console.log(data);
  // { type: '...', title: '...', message: '...', timestamp: ... }
});
```

### 5. roomMessageReceived
Message from room
```javascript
socket.on('roomMessageReceived', (data) => {
  console.log(data);
  // { from: 'userId', roomId: '...', message: '...', timestamp: ... }
});
```

### 6. userJoinedRoom
User joined room
```javascript
socket.on('userJoinedRoom', (data) => {
  console.log(data);
  // { userId: '...', roomId: '...', timestamp: ... }
});
```

### 7. userLeftRoom
User left room
```javascript
socket.on('userLeftRoom', (data) => {
  console.log(data);
  // { userId: '...', roomId: '...', timestamp: ... }
});
```

### 8. onlineUsers
List of online users
```javascript
socket.on('onlineUsers', (userIds) => {
  console.log(userIds); // ['userId1', 'userId2', ...]
});
```

### 9. rateLimitError
Rate limit exceeded
```javascript
socket.on('rateLimitError', (error) => {
  console.error(error);
  // { event: 'sendMessage', message: 'Too many...' }
});
```

### 10. disconnect
Connection closed
```javascript
socket.on('disconnect', (reason) => {
  console.log('Disconnected:', reason);
});
```

---

## 🔐 Authentication

Socket.IO requires JWT authentication. Include your token in:

**Method 1: Auth object**
```javascript
io('http://localhost:3000', {
  auth: { token: 'your-jwt-token' }
});
```

**Method 2: Headers**
```javascript
io('http://localhost:3000', {
  extraHeaders: {
    authorization: 'Bearer your-jwt-token'
  }
});
```

---

## ⚡ Rate Limits

| Event | Limit | Window |
|-------|-------|--------|
| sendMessage | 20 requests | 1 minute |
| typing | 30 requests | 1 minute |
| roomMessage | 10 requests | 1 minute |

Exceeding rate limits will trigger `rateLimitError` event.

---

## 🏠 Rooms

Rooms allow group communication:

1. **Join Room:** `socket.emit('joinRoom', 'room-id')`
2. **Send to Room:** `socket.emit('roomMessage', { roomId, message })`
3. **Leave Room:** `socket.emit('leaveRoom', 'room-id')`

---

## 📊 REST API Integration

### Get Online Users
```
GET /api/socket/online-users
Authorization: Bearer <token>
```

### Check User Status
```
GET /api/socket/user-status/:userId
Authorization: Bearer <token>
```

### Send Notification
```
POST /api/socket/send-notification
Authorization: Bearer <token>
Body: { userId, type, title, message }
```

### Broadcast Notification (Admin)
```
POST /api/socket/broadcast-notification
Authorization: Bearer <admin-token>
Body: { type, title, message }
```

### Send Direct Message
```
POST /api/socket/send-message
Authorization: Bearer <token>
Body: { toUserId, message }
```

---

## 🔧 Error Handling

```javascript
socket.on('connect_error', (error) => {
  console.error('Connection error:', error.message);
  // Common errors:
  // - "Authentication error: No token provided"
  // - "Authentication error: Invalid token"
});

socket.on('error', (error) => {
  console.error('Socket error:', error);
});
```

---

## 💡 Best Practices

1. **Always handle disconnections**
```javascript
socket.on('disconnect', () => {
  // Reconnect logic
  socket.connect();
});
```

2. **Use acknowledgments for critical messages**
```javascript
socket.emit('sendMessage', data, (response) => {
  if (response.success) {
    // Message sent
  } else {
    // Retry or show error
  }
});
```

3. **Respect rate limits**
   - Implement client-side throttling
   - Show user feedback when rate limited

4. **Clean up listeners**
```javascript
socket.off('eventName', handler);
```

5. **Handle reconnection**
```javascript
socket.io.on('reconnect', () => {
  // Re-join rooms
  // Refresh state
});
```

---

## 🧪 Testing

Use the provided HTML client example (`socket-client-example.html`) to test all Socket.IO features.

---

## 📝 Environment Variables

```env
# Frontend URL for CORS
FRONTEND_URL=http://localhost:3000
```