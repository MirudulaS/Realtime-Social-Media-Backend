import cloudinary from "cloudinary"
import User from "../models/user.model.js"
import Post from "../models/post.model.js"

export const createPost = async(req, res)=>{
    try {
        const {text} = req.body;
        let {img} = req.body;
        // Here we are getting this from the protectedRoute and from moongoose it will come it as the object, so we are changing that into the string here
        const userId = req.user._id;
        const user = await User.findOne({_id : userId});
        if(!user){
            return res.status(400).json({error : "User not found"});
        }
        if(!text && !img){
            return res.status(400).json({error : "Post must have text or image"})
        }

        if(img){
            const uploadedResponse = await cloudinary.uploader.upload(img);
            img = uploadedResponse.secure_url;
        }

        const newPost = new Post({
            user : userId,
            text, //Here only text directly giving bcs both the spelling are the same
            img
        })
        await newPost.save();
        // 201 --> Something have been created
        res.status(201).json(newPost);
    } catch (error) {
        console.log(`Error in create post controller:${error}`);
        res.status(500).json({error: "Internal server Error"});
    }
}

export const deletePost = async(req, res)=>{
    try {
        //params here that the data we are getting from the url
        const {id} = req.params;
        const post = await Post.findById({_id : id});
        
        if(!post){
            return res.status(404).json({error : "Post not found!"})
        }

        // req.user.id is the recent logged id and we are checking the post's user id to be same, 
        // then only we can say that the post belong to the respective user, i cannot delete someone post, right?
        if(post.user.toString()!==req.user._id.toString()){
            //401 --> Minor error and no authorization
            return res.status(401).json({error: "You are not authorized to delete the post!"})
        }

        if(post.img){
            const imgId = post.img.split("/").pop().split(".")[0];
            await cloudinary.uploader.destroy(imgId);
        }

        await Post.findByIdAndDelete({_id:id});
        res.status(200).json({message:"Post deleted successfully"})
    } catch (error) {
        console.log(`Error in the internal delete Post:${error}`);
        return res.status(500).json({error : `Internal server error`});
    }
}

// To see what that two line means
export const createComment = async(req, res) =>{
    try {
        // the content we are getting from that text column
        const {text} = req.body;
        // Getting from the link
        const postId = req.params.id;
        const userId = req.user._id;
        if(!text){
            return res.status(400).json({error: "Comment text is required"})
        }
        const post = await Post.findOne({_id :postId});
        if(!post){
            return res.status(404).json({error :"Post not found"})
        }

        const comment = {
            user : userId,
            text : text
        }
        // Here push bcs, the comments is an array
        post.comments.push(comment);
        await post.save();
        res.status(200).json(post)
    } catch (error) {
        console.log(`Error in the internal delete Post:${error}`);
        return res.status(500).json({error : `Internal server error`});
    }
}


export const likeUnlikePost = async(req, res) => {
    try {
        const userId = req.user._id;
        // Here we are changing the id to the postId
        const {id : postId} = req.params;

        const post = await Post.findOne({_id : postId});
        // const post = await Post.findOne({});
        if(!post){
            return res.status(404).json({error :"Post not found"});
        }
        const userLikedPost = post.likes.includes(userId);
        if(userLikedPost){
            //unlike post
            await Post.updateOne({_id:postId}, {$pull : {likes : userId}})
            await User.updateOne({_id : userId}, {$pull : {likedPosts : postId}})
            res.status(200).json({message : "Post unliked Successfully"})
        }
        else{
            post.likes.push(userId);
            await User.updateOne({_id:userId}, {$push : {likedPosts : postId}})
            await post.save();
            const notification = new Notification({
                from : userId,
                to : post.user,
                type : "like"
            }) 
            await notification.save();
            res.status(200).json({message: "Post Liked successfully"});
            // await post.updateOne({_id:postId},{$push:{likes : userId}})
        }

    } catch (error) {
        console.log(`Error in the internal Error:${error}`);
        return res.status(500).json({error : `Internal server error`})
    }
}

export const getAllPosts = async (req, res) => {
    try {
        // Bcs by the createdAt we can sort this
        // When we use the populate(User) in the post we have user id know that will be replaced by the total user details
        const posts = await Post.find().sort({createdAt : -1}).populate({ // createdAt : -1 This takes all the post from the bottom, that means the last post will be in the top
            path : "user", // We are passing an object here {}
            select : "-password"
        }).populate({
            path : "comments.user", // This is the comments array in the above user shown field
            // In this we have to mention (-) 
            select : ["-password", "-email", "following", "followers", "-bio", "-link"]
        })


        if(posts.length === 0) {
            return res.status(200).json([]) //Here we are using array, bcs it will help in the frontend by using map
        }
        res.status(200).json(posts);
    } catch (error) {
        console.log(`Error in getAllPosts Controller : ${error}`);
        res.status(500).json({error : "Internal server error"});
    }
}

export const getLikedPost = async (req, res) => {
    try {
        const userId = req.params.id;
        const user = await User.findOne({_id : userId})
        if(!user){
            return res.status(404).json({error : "User not found"})
        }
        // Here we are taking the details of the post's user liked by the current user
        const likedPosts = await Post.find({_id : {$in : user.likedPosts}})
        .populate({
            path : "user",
            select : "-password"
        }).populate({
            path : "comments.user",
            select : "-password"
        })
        res.status(200).json(likedPosts)
    } catch (error) {
        console.log(`Error in the getLiked controller: ${error}`);
        res.status(500).json({error : "Internal server Error"});
    }
}

export const getFollowingPosts = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findOne({_id : userId})
        if(!user){
            return res.status(404).json({error : "User not Found"})
        }
        const following = user.following; // Here we are separating the following user's id here
        const feedPosts = await Post.find({user : {$in : following}}).sort({createdAt : -1}).populate({
            path : "user",
            select : "-password"
        }).populate({
            path : "comments.user",
            select : "-password"
        })// Here in the Post Schema the user field have the details of the respective Post owner and the following var have the user that the current user is following
        // So storing all following user's post of the current user
        res.status(200).json(feedPosts)
    } catch (error) {
        console.log(`Error in the getFollowingPosts Controller : ${error}`);
        res.status(500).json({error : "Internal server error"})
    }
}

export const getUserPost = async (req, res) => {
    try {
        const {username} = req.params; // Here in the router, we have named it as the username
        const user = User.findOne({username : username});
        if(!user){
            return res.status(404).json({error : "User not Found"})
        }
        // We have to use the populate whenever we need to send something to the frontend
        const posts = await Post.find({user : user._id}).sort({createdAt : -1}).populate({
            path : user,
            select : "-password"
        })
        .populate({
            path : "comments.user",
            select : "-password"
        })
        res.status(200).json(posts)
    } catch (error) {
        console.log(`Error in the getUserPost Controller : ${error}`);
        res.status(500).json({error : "Internal server error"})
    }
}