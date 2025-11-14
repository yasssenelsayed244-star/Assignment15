import { Response } from "express";
import messageRepository from "../message/message.repository";
import friendRequestRepository from "../friendRequest/friendRequest.repository";
import userRepository from "../user/user.repository";
import { successResponse, errorResponse, createdResponse } from "../../utils/response";
import { sendNotificationToUser } from "../../services/socket.service";
import { AuthenticatedRequest } from "../auth/auth.middleware";

// ==================== SEND MESSAGE ====================
export const sendMessage = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || !req.user._id) {
      return errorResponse(res, { status: 401, message: "Unauthorized" });
    }
    const senderId = req.user._id.toString();
    const { receiverId, content } = req.body;

    if (!receiverId || !content) {
      return errorResponse(res, { status: 400, message: "Receiver and content are required" });
    }

    const message = await messageRepository.create({
      sender: senderId,
      receiver: receiverId,
      content,
      isRead: false
    } as any);

    // Send real-time notification
    sendNotificationToUser(receiverId, {
      type: "newMessage",
      title: "New Message",
      message: `You have a new message`,
      data: { messageId: message._id, senderId }
    });

    return createdResponse(res, message, "Message sent");
  } catch (err) {
    return errorResponse(res, err);
  }
};

// ==================== GET CHAT ====================
export const getChat = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || !req.user._id) {
      return errorResponse(res, { status: 401, message: "Unauthorized" });
    }
    const userId = req.user._id.toString();
    const { otherUserId } = req.params;

    const messages = await messageRepository.getChatMessages(userId, otherUserId);

    // Mark messages as read
    await messageRepository.markAsRead(otherUserId, userId);

    return successResponse(res, messages.reverse(), "Chat fetched");
  } catch (err) {
    return errorResponse(res, err);
  }
};

// ==================== GET CONVERSATIONS ====================
export const getConversations = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || !req.user._id) {
      return errorResponse(res, { status: 401, message: "Unauthorized" });
    }
    const userId = req.user._id.toString();

    const conversations = await messageRepository.getRecentConversations(userId);

    return successResponse(res, conversations, "Conversations fetched");
  } catch (err) {
    return errorResponse(res, err);
  }
};

// ==================== GET UNREAD COUNT ====================
export const getUnreadCount = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || !req.user._id) {
      return errorResponse(res, { status: 401, message: "Unauthorized" });
    }
    const userId = req.user._id.toString();

    const count = await messageRepository.getUnreadCount(userId);

    return successResponse(res, { count }, "Unread count fetched");
  } catch (err) {
    return errorResponse(res, err);
  }
};

// ==================== SEND FRIEND REQUEST ====================
export const sendFriendRequest = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || !req.user._id) {
      return errorResponse(res, { status: 401, message: "Unauthorized" });
    }
    const senderId = req.user._id.toString();
    const { receiverId } = req.body;

    if (!receiverId) {
      return errorResponse(res, { status: 400, message: "Receiver ID is required" });
    }

    if (senderId === receiverId) {
      return errorResponse(res, { status: 400, message: "Cannot send friend request to yourself" });
    }

    // Check if request already exists
    const exists = await friendRequestRepository.requestExists(senderId, receiverId);
    if (exists) {
      return errorResponse(res, { status: 400, message: "Friend request already sent or exists" });
    }

    const friendRequest = await friendRequestRepository.create({
      sender: senderId,
      receiver: receiverId,
      status: "pending"
    } as any);

    // Send notification
    sendNotificationToUser(receiverId, {
      type: "friendRequest",
      title: "New Friend Request",
      message: `You have a new friend request`,
      data: { requestId: friendRequest._id, senderId }
    });

    return createdResponse(res, friendRequest, "Friend request sent");
  } catch (err) {
    return errorResponse(res, err);
  }
};

// ==================== GET FRIEND REQUESTS ====================
export const getFriendRequests = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || !req.user._id) {
      return errorResponse(res, { status: 401, message: "Unauthorized" });
    }
    const userId = req.user._id.toString();

    const requests = await friendRequestRepository.getPendingRequests(userId);

    return successResponse(res, requests, "Friend requests fetched");
  } catch (err) {
    return errorResponse(res, err);
  }
};

// ==================== ACCEPT FRIEND REQUEST ====================
export const acceptFriendRequest = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || !req.user._id) {
      return errorResponse(res, { status: 401, message: "Unauthorized" });
    }
    const userId = req.user._id.toString();
    const { requestId } = req.params;

    const request = await friendRequestRepository.findById(requestId);

    if (!request) {
      return errorResponse(res, { status: 404, message: "Request not found" });
    }

    if (request.receiver.toString() !== userId) {
      return errorResponse(res, { status: 403, message: "Not authorized" });
    }

    await friendRequestRepository.acceptRequest(requestId);

    // Add to friends list
    const user = await userRepository.findById(userId);
    const sender = await userRepository.findById(request.sender.toString());

    if (user && sender) {
      if (!user.friends) user.friends = [];
      if (!sender.friends) sender.friends = [];
      
      user.friends.push(request.sender as any);
      sender.friends.push(userId as any);
      
      await user.save();
      await sender.save();
    }

    // Notify sender
    sendNotificationToUser(request.sender.toString(), {
      type: "friendRequestAccepted",
      title: "Friend Request Accepted",
      message: `Your friend request was accepted`,
      data: { userId }
    });

    return successResponse(res, null, "Friend request accepted");
  } catch (err) {
    return errorResponse(res, err);
  }
};

// ==================== REJECT FRIEND REQUEST ====================
export const rejectFriendRequest = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || !req.user._id) {
      return errorResponse(res, { status: 401, message: "Unauthorized" });
    }
    const userId = req.user._id.toString();
    const { requestId } = req.params;

    const request = await friendRequestRepository.findById(requestId);

    if (!request) {
      return errorResponse(res, { status: 404, message: "Request not found" });
    }

    if (request.receiver.toString() !== userId) {
      return errorResponse(res, { status: 403, message: "Not authorized" });
    }

    await friendRequestRepository.rejectRequest(requestId);

    return successResponse(res, null, "Friend request rejected");
  } catch (err) {
    return errorResponse(res, err);
  }
};

// ==================== GET FRIENDS ====================
export const getFriends = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || !req.user._id) {
      return errorResponse(res, { status: 401, message: "Unauthorized" });
    }
    const userId = req.user._id.toString();

    const user = await userRepository.findById(userId);

    if (!user) {
      return errorResponse(res, { status: 404, message: "User not found" });
    }

    const friends = await userRepository.find({
      _id: { $in: user.friends || [] }
    });

    return successResponse(res, friends, "Friends fetched");
  } catch (err) {
    return errorResponse(res, err);
  }
};