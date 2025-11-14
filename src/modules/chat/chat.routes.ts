import { Router } from "express";
import {
  sendMessage,
  getChat,
  getConversations,
  getUnreadCount,
  sendFriendRequest,
  getFriendRequests,
  acceptFriendRequest,
  rejectFriendRequest,
  getFriends
} from "./chat.controllers";
import { protect } from "../auth/auth.middleware";

const router = Router();

// ==================== MESSAGES ====================
router.post("/send", protect, sendMessage);
router.get("/chat/:otherUserId", protect, getChat);
router.get("/conversations", protect, getConversations);
router.get("/unread-count", protect, getUnreadCount);

// ==================== FRIEND REQUESTS ====================
router.post("/friend-request", protect, sendFriendRequest);
router.get("/friend-requests", protect, getFriendRequests);
router.patch("/friend-request/:requestId/accept", protect, acceptFriendRequest);
router.patch("/friend-request/:requestId/reject", protect, rejectFriendRequest);
router.get("/friends", protect, getFriends);

export default router;