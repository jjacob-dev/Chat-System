# Chat System Phase 1 Documentation

## Git Repository Organization

The project is split into two main folders:

- **Server/**: Node.js/Express backend with Socket.IO and Peer.js.
- **Client/**: Angular frontend with standalone components.

Development was done on a single main branch.

---

## Data Structures

### Server Side

- **users (Map)**: Stores users with keys as user IDs and values as objects containing:
  - id, username, email, roles (array), groups (array)
- **groups (Map)**: Stores groups with keys as group IDs and values as objects containing:
  - id, name, adminId, members (array of user IDs), channels (array of channel IDs)
- **channels (Map)**: Stores channels with keys as channel IDs and values as objects containing:
  - id, name, groupId, messages (array)

### Client Side

- **Group**: id, name, channels[]
- **Channel**: id, name, groupId
- **Message**: username, message, channelId
- **User**: username (for logged-in user), currently “super” only

---

## Angular Architecture

- **Components**:
  - `ChatComponent`: Handles chat UI, group/channel selection, and message display.
- **Services**:
  - `SocketService`: Connects to server using Socket.IO. Manages joining channels and sending/receiving messages.
- **Models/Interfaces**:
  - `Group`, `Channel`, `Message` defined inside ChatComponent for Phase 1.
- **Routes**:
  - Single page for login and chat. No Angular routing implemented yet.

---

## Node Server Architecture

- **server.js**: Main server file

  - Express server setup, Socket.IO, and Peer.js.
  - In-memory Maps for users, groups, and channels.
  - Routes:
    - `POST /api/auth/login`: Authenticate super user.
    - `GET /api/groups`: Return groups for logged-in user.
    - `POST /api/groups`: Create new group (optional in Phase 1).
    - `GET /api/groups/:groupId/channels`: Get channels for a group.
    - `POST /api/groups/:groupId/channels`: Create new channel (optional in Phase 1).

- **Socket.IO Events**:
  - `chat:join`: Join a channel room.
  - `chat:message`: Broadcast messages to the channel.
  - `auth:hello` / `auth:ack`: Simple handshake for authentication.

---

## Client-Server Interaction

1. **Login**

   - User submits username/password.
   - Client calls `/api/auth/login`.
   - Server validates and returns user info.

2. **Group Selection**

   - Groups available to the user are displayed.
   - Selecting a group updates the channel list in the frontend.

3. **Channel Selection**

   - Client calls `SocketService.joinChannel()`.
   - Messages from that channel are received in real time via Socket.IO.

4. **Sending Messages**
   - Messages typed are sent to the server with `channelId`.
   - Server broadcasts to all clients in that channel.
   - Messages appear in real time.

---

## Current Functionality Implemented

- Super Admin login (`super` only) and authentication.
- Group and channel selection with immediate channel visibility.
- Real-time chat messaging per channel.
- No duplicate messages on send.
- Basic chat room UI with message input.
- Angular standalone components using FormsModule for ngModel.
