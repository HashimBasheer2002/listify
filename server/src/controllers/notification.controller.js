import mongoose from "mongoose";

import Notification from "../models/notification.model.js";

import {
  syncTaskNotifications,
} from "../services/notification.service.js";

import {
  syncRecurringTasks,
} from "../services/recurrence.service.js";

import {
  NOTIFICATION_CONFIG,
} from "../constants/notification.constants.js";

export async function getNotifications(req, res) {
  const userId = req.user._id;

  const page = Number(req.query.page ?? 1);

  const limit = Number(
    req.query.limit ??
      NOTIFICATION_CONFIG.DEFAULT_PAGE_SIZE
  );

  const unreadOnly = req.query.unreadOnly ?? "false";

  if (!Number.isSafeInteger(page) || page < 1) {
    return res.status(400).json({
      success: false,
      message: "Page must be a positive integer",
    });
  }

  if (
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > NOTIFICATION_CONFIG.MAX_PAGE_SIZE
  ) {
    return res.status(400).json({
      success: false,
      message: `Limit must be between 1 and ${NOTIFICATION_CONFIG.MAX_PAGE_SIZE}`,
    });
  }

  if (!["true", "false"].includes(unreadOnly)) {
    return res.status(400).json({
      success: false,
      message: "unreadOnly must be true or false",
    });
  }

  const skip = (page - 1) * limit;

  if (!Number.isSafeInteger(skip)) {
    return res.status(400).json({
      success: false,
      message: "Page exceeds the supported range",
    });
  }

  const now = new Date();

  await syncRecurringTasks(userId, now);

  await syncTaskNotifications(userId, now);

  const filter = {
    user: userId,
  };

  if (unreadOnly === "true") {
    filter.isRead = false;
  }

  const [
    notifications,
    total,
    unreadCount,
  ] = await Promise.all([
    Notification.find(filter)
      .select("-user -eventKey -__v")
      .sort({
        createdAt: -1,
        _id: -1,
      })
      .skip(skip)
      .limit(limit)
      .lean(),

    Notification.countDocuments(filter),

    Notification.countDocuments({
      user: userId,
      isRead: false,
    }),
  ]);

  return res.status(200).json({
    success: true,
    data: notifications,
    unreadCount,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      hasNextPage: skip + limit < total,
      hasPreviousPage: page > 1,
    },
  });
}

export async function getUnreadCount(req, res) {
  const unreadCount =
    await Notification.countDocuments({
      user: req.user._id,
      isRead: false,
    });

  return res.status(200).json({
    success: true,
    unreadCount,
  });
}

export async function markNotificationAsRead(
  req,
  res
) {
  const { id } = req.params;
  const userId = req.user._id;

  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid notification ID",
    });
  }

  let notification =
    await Notification.findOneAndUpdate(
      {
        _id: id,
        user: userId,
        isRead: false,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    ).select("-user -eventKey -__v");

  if (!notification) {
    notification = await Notification.findOne({
      _id: id,
      user: userId,
    }).select("-user -eventKey -__v");
  }

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: "Notification not found",
    });
  }

  const unreadCount =
    await Notification.countDocuments({
      user: userId,
      isRead: false,
    });

  return res.status(200).json({
    success: true,
    message: "Notification marked as read",
    data: notification,
    unreadCount,
  });
}

export async function markAllNotificationsAsRead(
  req,
  res
) {
  const userId = req.user._id;

  const result = await Notification.updateMany(
    {
      user: userId,
      isRead: false,
    },
    {
      $set: {
        isRead: true,
        readAt: new Date(),
      },
    },
    {
      runValidators: true,
    }
  );

  const unreadCount =
    await Notification.countDocuments({
      user: userId,
      isRead: false,
    });

  return res.status(200).json({
    success: true,
    message: "All notifications marked as read",
    updatedCount: result.modifiedCount,
    unreadCount,
  });
}