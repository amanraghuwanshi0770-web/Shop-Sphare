import mongoose from "mongoose";
import Review from "../models/reviweModel.js";
import Product from "../models/productModel.js";

export const getProductReviews = async (req, res) => {
    try {
        const { productId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const reviews = await Review.find({ product: productId })
            .populate("user", "name")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Product reviews retrieved successfully",
            totalReviews: reviews.length,
            reviews
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to retrieve product reviews",
            error: error.message
        });
    }
};

export const createReview = async (req, res) => {
    try {
        const { productId } = req.params;
        const { rating, comment } = req.body || {};
        const userId = req.userId;

        if (!mongoose.Types.ObjectId.isValid(productId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        if (rating === undefined || typeof comment !== "string" || !comment.trim()) {
            return res.status(400).json({
                success: false,
                message: "Rating and comment are required"
            });
        }

        const parsedRating = Number(rating);
        if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
            return res.status(400).json({
                success: false,
                message: "Rating must be an integer between 1 and 5"
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const existingReview = await Review.findOne({
            user: userId,
            product: productId
        });

        if (existingReview) {
            return res.status(400).json({
                success: false,
                message: "You have already reviewed this product"
            });
        }

        const review = await Review.create({
            user: userId,
            product: productId,
            rating: parsedRating,
            comment: comment.trim()
        });

        await review.populate("user", "name");

        return res.status(201).json({
            success: true,
            message: "Review created successfully",
            review
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to create review",
            error: error.message
        });
    }
};
