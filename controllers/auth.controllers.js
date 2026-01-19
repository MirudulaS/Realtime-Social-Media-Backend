// Connection between the frontend and backend
import User from '../models/user.model.js';
import bcrypt from 'bcryptjs';
// import generateToken  from '../utils/genetrateToken.js';
import generateToken  from '../utils/genetrateToken.js';


export const signup = async(req,res)=>{
    try{ 
        //This is destructing
        const {username, fullName, email, password} = req.body;
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if(!emailRegex.test(email)){
            return res.status(400).json({error : "Invalid email Format!"});
        }

        // To find the existing User Name
        const existingUser = await User.findOne({email : email})
        const existingUsername = await User.findOne({username})

        if(existingUser || existingUsername){
            return res.status(400).json({error : "Email or Username already exists"})
        }

        if(password.length < 6){
            return res.status(400).json({error : "Password must be more than 6 characters"});
        }

        //Hashing the password
        //the (10) is how many times i need to hash the hash it
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
           username,
           fullName,
           email,
           password : hashedPassword
        })

        if (newUser) {
            //This is for the authentication in client side
            generateToken(newUser._id, res)
            //This save() function will save the user in the mongodb
            await newUser.save();
            res.status(201).json({username : newUser.username});
        }
        else{
            // For testing purpose, we are going to do this
            // res.status(400).json({username : newUser.username});
            res.status(400).json({error : "Invalid User Data"});
        }
    }
    catch(error){
        console.log(`Error in the signup controller! - ${error}`);
        res.status(500).json({error : "Internal server error!"}); //Send with the error as a msg
    }
}

export const login = async(req,res)=>{
    try {
        const {username, password} = req.body;
        const user = await User.findOne({username});
        // Here ?, this is because, if the user exists give this, give the value or return null
        const isPasswordCorrect = await bcrypt.compare(password, user?.password || "");
        if(!user || !isPasswordCorrect){
            return res.status(400).json({error : "Invalid username or password"});
        } 
        generateToken(user._id,res);
        res.status(200).json({message : "Welcome!"});
    } catch (error) {
        console.log(`Error in the login Controller : ${error}`);
        res.status(500).json({error : "Internal server error"})
    }
}

export const logout = async(req, res)=>{
    try {
        // We can delete the token to delete the data 
        // The first is the cookie name, second is the token and the third is maxAge, this says this is not a token and the age is zero
        res.cookie("jwt", "", {maxAge : 0} );
        res.status(200).json({message : "Logout successful!"});
    } catch (error) {
        console.log("Error in logout controller");
        res.status(500).json({error : "Internal error occured!"});
    }
}
// This gives the user id as a response
// This works only when the cookie is present
export const getMe = async(req, res) => {
    try {
        // Here we are finding the cookie with id, bcs we have saved with id there
        // We have to create the req for getMe
        // here the req is from the protectedRoute request, not that asyn(req)
        const user = await User.findOne({_id : req.user._id}).select("-password");
        res.status(200).json(user);
    } catch (error) {
        console.log("Error in getMe controller");
        res.status(500).json({error : "Internal error occured!"});
    }
}