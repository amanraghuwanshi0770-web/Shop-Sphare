import Order from "../models/orderModel.js"
import Cart from "../models/cartModel.js"

const ALLOWED_STATUSES = ["Pending", "Paid", "Shipped", "Delivered", "Cancelled"]

export const createOrder = async (req, res) => {
    try {
        const { products, product, shippingAddress, totalPrice, status } = req.body || {}
        const orderProducts = products ?? product
        const userId = req.userId

        if (!orderProducts || !shippingAddress?.trim() || totalPrice === undefined) {
            return res.status(400).json({
                success: false,
                Message: "products, shippingAddress, and totalPrice are required"
            })
        }

        if (!Array.isArray(orderProducts) || orderProducts.length === 0) {
            return res.status(400).json({
                success: false,
                Message: "products must be a non-empty array"
            })
        }

        const parsedTotal = Number(totalPrice)
        if (!Number.isFinite(parsedTotal) || parsedTotal < 0) {
            return res.status(400).json({
                success: false,
                Message: "totalPrice must be a valid non-negative number"
            })
        }

        const normalizedStatus = status
            ? ALLOWED_STATUSES.find((s) => s.toLowerCase() === String(status).toLowerCase())
            : "Pending"

        if (!normalizedStatus) {
            return res.status(400).json({
                success: false,
                Message: "Invalid order status"
            })
        }

        const order = await Order.create({
            user: userId,
            products: orderProducts,
            shippingAddress: shippingAddress.trim(),
            totalPrice: parsedTotal,
            status: normalizedStatus
        })

        // Clear the user's cart after order placement
        await Cart.findOneAndUpdate(
            { user: userId },
            { $set: { products: [] } }
        )

        return res.status(201).json({
            success: true,
            Message: "Order created successfully",
            Order: order
        })

    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                Message: error.message
            })
        }
        return res.status(500).json({
            success: false,
            Message: "Unable to create order",
            error: error.message
        })
    }
}

export const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            user: req.userId
        })
        .populate("products.product")
        .sort({ createdAt: -1 })

        return res.status(200).json({
            success: true,
            Message: "Orders retrieved successfully",
            Orders: orders
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            Message: "Unable to retrieve orders",
            error: error.message
        })
    }
}