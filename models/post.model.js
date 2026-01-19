import { text } from "express";
import mongoose from "mongoose";

const postSchema = mongoose.Schema({

    // To find which user's it is?
    user : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "User",
        required : true
    },
    // What text will be in that text
    text : {
        type : String
    },
    // Whether the post can have the text and the img too
    img : {
        type : String
        // Here String because in the cloudinary we will store the img in the form of String, so we are doing like this
    },
    likes : [
        {
            type : mongoose.Schema.Types.ObjectId,
            ref : "User"
        }
    ],
    comments : [
        {
            text : {
                type : "String",
                required : true
            },
            //The person details who have been commented here
            user : {
                type : mongoose.Schema.Types.ObjectId,
                ref : "User",
                required : true
            }
        }
    ]
    // timestamp here is that whether thwy have edited or not, it will create the created At and edited At 
}, {timestamps : true})

//We need to model the above Schema
const Post = mongoose.model("Post",postSchema)
export default Post;