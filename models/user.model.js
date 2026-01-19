import mongoose from "mongoose";

const UserSchema = mongoose.Schema({
    //this username is an object  
    username: {
        type : String,
        required : true,
        unique : true
    },
    //this is an object too
    fullName : {
        type : String,
        required : true
    },
    email : {
        type : String,
        required : true,
        unique : true
    },
    password : {
        type : String,
        required : true,
        minLength : 6
    },
    followers : [
        // Here we are going to give in the array, bcs many follo
        {
            // Here we are using mongoose.Schema.Types.ObjectId --> bcs we storing the another user id
            type: mongoose.Schema.Types.ObjectId,
        // IMPORTANT
            // Interview-perfect sentence (use this one)
            // “Yes, because multiple models can exist, ref tells Mongoose which model a stored ObjectId belongs to so it can populate the correct collection.”
            // The type take the reference from te User model
            ref : "User",
            default : []
        }
    ],
    following : [
        // Here we are going to give in the array, bcs many follo
        {
            // Here we are using mongoose.Schema.Types.ObjectId --> bcs we storing the another user id
            type: mongoose.Schema.Types.ObjectId,
            // The type take the reference from te User model
            ref : "User",
            default : []
        }
    ],
    profileImg : {
        // We are using string Headers, bcs it stores the image as an address
        // cloudnary , give the address for the image by default
        type : String,
        default : ""
    },
    coverImg : {
        type : String,
        default : ""
    },
    bio : {
        type : String,
        default : ""
    },
    link : {
        type : String,
        default : ""
    }, 
    likedPosts : [
        {
            type : mongoose.Schema.Types.ObjectId,
            ref : "Post",
            default : []
        }
    ]
},
// This takes the created and modified profile of the user
{timestamps : true}
)
// Collection name is User in the bracket 
const User = mongoose.model("User", UserSchema);
export default User;