import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    products:[{
        product:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Product",
            required:true
        },
        quantity:{
            type:Number,
            required:true
        }
    }],

    shippingAddress:{
        type:String,
        required:true
    },

    totalPrice:{
        type:Number,
        required:true
    },
    status:{
        type:String,
        enum:["Pending","Paid","Shipped","Delivered","Cancelled"],
        default:"Pending"
    }
},{timestamps:true})

const Order = mongoose.model("Order", orderSchema)
export default Order
