// import Message from '../models/message.model.js'; // Assuming you have a Message model

import { addNotification } from "../services/notificationService.js";
import Notification from "../models/notification.model.js";
import User from "../models/user.model.js"


export const sendMsg = async (req, res) => {
    try {
        const data = req.body;
        console.log(data);

        // Create a new message instance
        const newMessage = {
            "type": "NEW_MESSAGE",
            "from": data.from, // The user who sent the message
            "to": data.to, // The user who received the message
            "message": data.msg,
            "isRead": false
          }
        const notifi= await addNotification(newMessage);

        res.status(200).json({
            success: true,
            message: 'Message sent successfully',
            data: data
        });
    } catch (error) {
        console.log("error in chat controller: ", error);
        res.status(500).json({
            success: false,
            message: 'Failed to send message',
            error: error.message
        });
    }
}

export const getList = async (req, res) => {
    try {
      const { userid } = req.body;
      console.log(userid);
  
      // Get all unique user IDs who have sent or received messages
      const uniqueIds = await Notification.distinct("to", { from: userid, type: "NEW_MESSAGE" });
      const receivedIds = await Notification.distinct("from", { to: userid, type: "NEW_MESSAGE" });
      const allUniqueIds = [...new Set([...uniqueIds, ...receivedIds])];
  
      // Find the latest message from each user
      const messages = await Notification.aggregate([
        {
          $match: {
            type: "NEW_MESSAGE",
            $or: [
              { from: { $in: allUniqueIds } },
              { to: { $in: allUniqueIds } },
            ],
          },
        },
        {
          $sort: { createdAt: -1 }, // Sort by timestamp in descending order (latest message first)
        },
        {
          $group: {
            _id: {
              $cond: {
                if: { $eq: ["$from", userid] }, // If the current message is sent by the logged-in user
                then: "$to", // Group by recipient
                else: "$from", // Otherwise group by sender
              },
            },
            lastMessage: { $first: "$message" }, // Get the latest message
            timestamp: { $first: "$createdAt" }, // Get the timestamp of the latest message
          },
        },
      ]);
  
      // Fetch user details (username) for each unique user involved in the chat
      const users = await User.find({ _id: { $in: allUniqueIds } });
      const userMap = users.reduce((acc, user) => {
        acc[user._id] = user.username;
        return acc;
      }, {});
  
      // Map the result to include necessary data
      const result = messages.map((message) => ({
        id: message._id, // Unique user ID (sender or receiver)
        username: userMap[message._id], // Get the username from the userMap
        lastMessage: message.lastMessage, // The latest message
        timestamp: message.timestamp, // Timestamp of the last message
      }));
  
      // Send the response with the formatted result
      res.status(200).json({
        success: true,
        result,
      });
    } catch (error) {
      console.error("Error fetching chat list:", error);
      res.status(500).json({ success: false, message: "Internal Server Error" });
    }
  };
  

export const getChatHistory = async (req, res) => {
    try {
        const { from, to } = req.body;
        const messages = await Notification.find({
            type: "NEW_MESSAGE",
            $or: [
                { from: from, to: to },
                { from: to, to: from }
            ]
        }).sort({ createdAt: 1 }); // Sort by timestamp in ascending order

        console.log(messages);
        

        res.status(200).json({
            success: true,
            messages
        });
    } catch (error) {
        console.error("Error fetching chat history:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
}