import mongoose from 'mongoose';

// Enum for notification types
export const NotificationType = {
  NEW_NOTIFICATION: 'NEW_NOTIFICATION', // General notifications
  NEW_MESSAGE: 'NEW_MESSAGE', // Notifications for new chat messages
};

// Define the schema for Notification
const NotificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: Object.values(NotificationType),
      required: true,
    },
    from: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    to: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // Reference to the User model for the recipients
      required: true,
    }],
    chatId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Chat', // Reference to the Chat model (if the notification is related to a chat)
      required: false,
    },
    message: {
      type: String,
      required: true, // The message content of the notification
    },
    isRead: {
      type: Boolean,
      default: false, // Whether the notification is read or not
    },
    createdAt: {
      type: Date,
      default: Date.now, // Automatically sets the notification creation time
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

// Export the Notification model
export default mongoose.model('Notification', NotificationSchema);