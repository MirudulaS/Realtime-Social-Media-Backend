import mongoose from "mongoose";

const notificationSchema = mongoose.Schema({
    //from and to, from whom you got and to whom you are gonna send
    from :{
        type : mongoose.Schema.Types.ObjectId,
        ref : "User",
        required : true
    },
    to:{
        type : mongoose.Schema.Types.ObjectId,
        ref : "User",
        required : true
    },
    type : {
        type : String,
        required :true,
        // Only these values are allowed
        // These notification only for these two
        enum : ["follow", "like"]
    },
    // Whether they read this notification?
    read : {
        type : Boolean,
        default : false
    }
},{timestamps:true})

//First is the name of the Collections and the next is the created Schema
const Notification = mongoose.model("Notification", notificationSchema)
export default Notification;