import { workflowClient } from "../config/upstash.js";
import Subscription from "../models/subscription.model.js";
import User from "../models/user.model.js";
import { SERVER_URL } from "../config/env.js";

const isOwnerOrAdmin = async (subscription, userId) => {
    const user = await User.findById(userId);

    if (!user) return false;

    const isOwner = subscription.user.equals(user._id);
    const isAdmin = user.role === "admin";
    
    return isOwner || isAdmin;
};

export const createSubscription = async (req, res, next) => {
    try {
        const {
            name,
            price,
            currency,
            frequency,
            category,
            paymentMethod,
            startDate
        } = req.body;

        const subscription = await Subscription.create({
            name,
            price,
            currency,
            frequency,
            category,
            paymentMethod,
            startDate,
            user: req.user._id
        });

        const { workflowRunId } = await workflowClient.trigger({
            url: `${SERVER_URL}/api/v1/workflows/subscription/remainder`,
            body: {
                subscriptionId: subscription.id,
            },
            headers: {
                'content-type': 'application/json',
            },
            retries: 0,
        })

        res.status(201).json({ success: true, data: { subscription, workflowRunId } });
    }
    catch (error) {
        next(error);
    }
}

export const getUserSubscriptions = async (req, res, next) => {
    try {
        const subscriptions = await Subscription.find({
            user: req.user._id
        });

        res.status(200).json({
            success: true,
            count: subscriptions.length,
            message: subscriptions.length === 0
                ? "No subscriptions found"
                : "Subscriptions fetched successfully",
            data: subscriptions
        });
    }
    catch (error) {
        next(error);
    }
}

export const getAllSubscriptions = async (req, res, next) => {
    try {
        const subscriptions = await Subscription.find().populate("user", "name email");

        res.status(200).json({
            success: true,
            count: subscriptions.length,
            data: subscriptions
        });
    }
    catch (error) {
        next(error);
    }
};

export const getSubscription = async (req, res, next) => {
    try {
        const subscription = await Subscription.findById(req.params.id)
            .populate("user", "name email");

        if (!subscription) {
            const error = new Error("No subscription found");
            error.statusCode = 404;
            throw error;
        }

        if (!(await isOwnerOrAdmin(subscription, req.user._id))) {
            const error = new Error("Not authorized");
            error.statusCode = 403;
            throw error;
        }

        res.status(200).json({
            success: true,
            data: subscription
        });
    }
    catch (error) {
        next(error);
    }
};

export const getUpcomingSubscription = async (req, res, next) => {
    try{
        const today = new Date();
        const nextWeek = new Date();

        nextWeek.setDate(nextWeek.getDate() + 7);

        const subscriptions = await Subscription.find({
            user: req.user._id,
            status: "active",
            renewalDate: {
                $gte: today,
                $lte: nextWeek
            }
        }).sort({renewalDate: 1});

        res.status(200).json({
            success: true,
            count: subscriptions.length,
            data: subscriptions
        });
    }
    catch(error){
        next(error);
    }
}

export const getAllUpcomingSubscription = async (req, res, next) => {
    try{
        const today = new Date();
        const nextWeek = new Date();

        nextWeek.setDate(nextWeek.getDate() + 7);

        const subscriptions = await Subscription.find({
            status: "active",
            renewalDate: {
                $gte: today,
                $lte: nextWeek
            }
        }).populate("user", "name email").sort({renewalDate: 1});

        res.status(200).json({
            success: true,
            count: subscriptions.length,
            data: subscriptions
        });
    }
    catch(error){
        next(error);
    }
}

export const deleteSubscription = async (req, res, next) => {
    try {
        const subscription = await Subscription.findById(req.params.id);

        if (!subscription) {
            const error = new Error("No subscription found");
            error.statusCode = 404;
            throw error;
        }

        if (!(await isOwnerOrAdmin(subscription, req.user._id))) {
            const error = new Error("Not authorized");
            error.statusCode = 403;
            throw error;
        }

        await subscription.deleteOne();

        res.status(200).json({
            success: true,
            message: "Subscription Successfully Deleted"
        });

    }
    catch (error) {
        next(error);
    }
}

export const cancelSubscription = async (req, res, next) => {
    try {
        const subscription = await Subscription.findById(req.params.id);

        if (!subscription) {
            const error = new Error("No subscription found");
            error.statusCode = 404;
            throw error;
        }

        if (!(await isOwnerOrAdmin(subscription, req.user._id))) {
            const error = new Error("Not authorized");
            error.statusCode = 403;
            throw error;
        }

        if (subscription.status === "cancelled") {
            const error = new Error("Subscription is already cancelled");
            error.statusCode = 400;
            throw error;
        }

        if (subscription.status === "expired") {
            const error = new Error("Cannot cancel an expired subscription");
            error.statusCode = 400;
            throw error;
        }

        subscription.status = "cancelled";
        await subscription.save();

        res.status(200).json({
            success: true,
            message: "Cancelled Subscription",
            data: subscription
        })

    }
    catch (error) {
        next(error);
    }
}

export const updateSubscription = async (req, res, next) => {
    try {
        const subscription = await Subscription.findById(req.params.id);

        if (!subscription) {
            const error = new Error("No subscription found");
            error.statusCode = 404;
            throw error;
        }

        if (!(await isOwnerOrAdmin(subscription, req.user._id))) {
            const error = new Error("Not authorized");
            error.statusCode = 403;
            throw error;
        }

        const allowedFields = [
            "name",
            "price",
            "currency",
            "frequency",
            "category",
            "paymentMethod",
            "status",
            "startDate",
            "renewalDate"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }


        if (Object.keys(updates).length === 0) {
            const error = new Error("No valid fields provided");
            error.statusCode = 400;
            throw error;
        }

        Object.assign(subscription, updates);

        if (updates.frequency !== undefined || updates.startDate !== undefined) {
            subscription.renewalDate = undefined;
        }

        await subscription.save();


        res.status(200).json({
            success: true,
            message: "Updated Subscription",
            data: subscription
        });
    }
    catch (error) {
        next(error);
    }
}

export const renewSubscription = async (req, res, next) => {
    try {
        const subscription = await Subscription.findById(req.params.id);

        if (!subscription) {
            const error = new Error("No subscription found");
            error.statusCode = 404;
            throw error;
        }

        if (!(await isOwnerOrAdmin(subscription, req.user._id))) {
            const error = new Error("Not authorized");
            error.statusCode = 403;
            throw error;
        }

        if (subscription.status !== "cancelled" && subscription.status !== "expired") {
            const error = new Error("Only cancelled & expired subscriptions can be renewed");
            error.statusCode = 400;
            throw error;
        }

        subscription.startDate = new Date();
        subscription.renewalDate = undefined;
        subscription.status = "active";

        await subscription.save();

        res.status(200).json({
            success: true,
            message: "Subscription successfully renewed",
            data: subscription
        });
    }
    catch (error) {
        next(error);
    }
};

export const pauseSubscription = async (req, res, next) => {
    try {
        const subscription = await Subscription.findById(req.params.id);

        if (!subscription) {
            const error = new Error("No subscription found");
            error.statusCode = 404;
            throw error;
        }

        if (!(await isOwnerOrAdmin(subscription, req.user._id))) {
            const error = new Error("Not authorized");
            error.statusCode = 403;
            throw error;
        }

        if (subscription.status !== "active") {
            const error = new Error("Only active subscriptions can be paused");
            error.statusCode = 400;
            throw error;
        }

        subscription.status = "inactive";

        await subscription.save();

        res.status(200).json({
            success: true,
            message: "Subscription successfully paused",
            data: subscription
        });
    }
    catch (error) {
        next(error);
    }
};

export const resumeSubscription = async (req, res, next) => {
    try {
        const subscription = await Subscription.findById(req.params.id);

        if (!subscription) {
            const error = new Error("No subscription found");
            error.statusCode = 404;
            throw error;
        }

        if (!(await isOwnerOrAdmin(subscription, req.user._id))) {
            const error = new Error("Not authorized");
            error.statusCode = 403;
            throw error;
        }

        if (subscription.status !== "inactive") {
            const error = new Error("Only inactive subscriptions can be resumed");
            error.statusCode = 400;
            throw error;
        }

        subscription.status = "active";

        await subscription.save();

        res.status(200).json({
            success: true,
            message: "Subscription successfully resumed",
            data: subscription
        });
    }
    catch (error) {
        next(error);
    }
};