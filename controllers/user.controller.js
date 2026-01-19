import User from "../models/user.model.js";
import Notification from "../models/notification.model.js";
import bcrypt  from "bcryptjs";
import cloudinary from "cloudinary";
export const getProfile = async(req, res)=>{
    try {
        // This takes the string which is in that link
        const {username} = req.params;
        const user = await User.findOne({username})
        if(!user){
            return res.status(400).json({error: "User not found!"});
        }
        res.status(200).json(user);
    } catch (error) {
        console.log(`Error in get User Profile controller: ${error}`);
        res.status(500).json({error :"Internal Server Error"});
    }
}

export const followUnFollowUser = async(req, res) => {
    try{
        const {id} = req.params;

        // Normal id is the is we get from the website, the id to be removed or added
        const usertoModify = await User.findById({_id : id});
        // This is the current user's id, and the above one is the other user's id
        const currentUser = await User.findById({_id : req.user._id});

        if(id == req.user._id){
            return res.status(400).json({error : "You can't unfollow/follow yourself"});
        }

        if(!usertoModify || !currentUser){
            return res.status(404).json({error : "User not Found!"});
        }

        // includes --> This checks whether the modify id is present in the array of the currentid
        const isFollowing = currentUser.following.includes(id);

        if(isFollowing){
            //unfollow
            await User.findByIdAndUpdate({_id:id},{$pull:{followers:req.user._id}})
            await User.findByIdAndUpdate({_id:req.user._id}, {$pull:{following: id}})
            res.status(200).json({message: "Unfollow Successfully"})
        }
        else{
            //follow
            //This pushes the currentid as the follower of the modifiedid
            await User.findByIdAndUpdate({_id:id},{$push:{followers : req.user._id}})
            await User.findByIdAndUpdate({_id : req.user._id}, {$push : {following: id}})
            //send notification
            const newNotification = new Notification({
                type : "follow",
                from : req.user._id,
                to : usertoModify._id
            })
            await newNotification.save();
            res.status(200).json({message : "Follow Successfully"})
        }
    } catch (error) {
        console.log(`Error in get follow and unfollow controller: ${error}`);
        res.status(500).json({error :"Internal Server Error"});
    }
}

export const getSuggestedUsers = async(req, res)=>{
    try {
        const userId = req.user._id;
        const userFollowedByMe = await User.findById({_id : userId}).select("-password");
        // In the User Collection there will be many docs, so to get other user not the current user, we are using this
        const users = await User.aggregate([
            {
                // Bring the user, but not the current user
                $match : {
                    _id : {$ne : userId}
                }
            }, {
                // Take the 10 random user
                $sample : {
                    size : 10 
                }
            }
        ])

        // Should not show the following users of the current user
        // Unfollowed people --> false and Followed people --> true
        const filteredUser = users.filter((user) => !userFollowedByMe.following.includes(user._id)) 
        const suggestedUsers = filteredUser.slice(0,4);

        //Here we are using this for security purpose and that is to 
        // hide the sensitive data like password of that taken user
        suggestedUsers.forEach((user)=> (user.password = null))
        res.status(200).json({suggestedUsers});
    } catch (error) {
        console.log(`Error in the suggestion controller : ${error}`);
        res.status(500).json({error : "Internal server error"});
    }
}

export const updateUser = async(req, res) => {
    try {
        const userId = req.user._id;
        let user = await User.findById({_id : userId})
        let {profileImg,  coverImg} = req.body;
        // console.log(user);
        let {username, fullName, email, currentPassword, newPassword, bio, link} = req.body;        
        if(!user){
            return res.status(400).json({error : "User not found"});
        }
        // This says both to be present
        if((!newPassword && currentPassword) || (!currentPassword && newPassword)){
            return res.status(400).json({error : "Please provide both the new password and currentPassword correct."})
        }
        if(currentPassword && newPassword){
            const isMatch = await bcrypt.compare(currentPassword, user.password);
            if(!isMatch){
                return res.status(400).json({error : "Current Password is incorrect"})
            }
            if(newPassword.length < 6){
                return res.status(400).json({error : "Password length should be greater than 6 characters."})
            }
            const salt = await bcrypt.genSalt(10);
            user.password = await bcrypt.hash(newPassword, salt);
        }
        if(profileImg){
            // this url from the mongodb
            //https://res.cloudinary.com/dcp7yipbt/image/upload/v1726817523/cld-sample-5.jpg
            if(user.profileImg){
                //first split to separate the last cld-sample-5.jpg and then the last split is to separate the file name alone without the jpg
                // the first / splits the link into an array by using this --> /
                // .pop() to take that last cld-sample-5.jpg

                await cloudinary.uploader.destroy(user.profileImg.split("/").pop().split(".")[0]);
            }
            const uplodedResponse = await cloudinary.uploader.upload(profileImg);
            // After uploading the image into clodinary, that will give an unique key--> secure_url
            profileImg = uplodedResponse.secure_url;
        }
        if(coverImg){
            if(user.coverImg){
                //first split to separate the last cld-sample-5.jpg and then the last split is to separate the file name alone without the jpg
                await cloudinary.uploader.destroy(user.coverImg.split("/").pop().split(".")[0]);
            }
            const uplodedResponse = await cloudinary.uploader.upload(coverImg);
            coverImg = uplodedResponse.secure_url;
        }
        user.fullName = fullName || user.fullName;
        user.email = email || user.email;
        user.username = username || user.username;
        user.bio = bio || user.bio;
        user.link = link || user.link;
        user.profileImg = profileImg || user.profileImg;
        user.coverImg = coverImg || user.coverImg;
        
        user = await user.save();
        //password here have made to be null for the frontend but not in the db
        user.password = null;
        return res.status(200).json(user);
    } catch (error) {
        console.log(`Error in the suggestion controller : ${error}`);
        res.status(500).json({error : "Internal server error"});
    }
}