import Notification from "../models/notification.model.js";
export const getNotifications = async (req, res) => {
    try {
        const userId = req.user._id;
        const notification = await Notification.find({to : userId}).populate({
            path : "from",
            select : "username profileImg"
        })// Here in the "to" field only, we can say the notification to the user reached
        await Notification.updateMany({to : userId}, {read : true});// Here when the user open, all the notifications will be opened
        res.status(200).json(notification)
    } catch (error) {
        console.log(`Error in the getNotifications controller : ${error}`)
        res.status(500).json({error : "Internal Server Error"})
    }
}

export const deleteNotifications = async (req, res) => {
    try {
        const userId = req.user._id;
        await Notification.deleteMany({to : userId});
        res.status(200).json({message : "Notification deleted successfully"})
    } catch (error) {
        console.log(`Error in the deleteNotifications controller : ${error}`)
        res.status(500).json({error : "Internal Server Error"})
    }
}