import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
// import 
// We are using this to protect the web and to find the user of that page
const protectRoute = async (req, res, next) => {
  try {
    const token = req.cookies.jwt;

    // 1. Get token from cookie or header
    // jwt is the cookies name
    // if (!token) {
    //   token = req.cookies.jwt;
    // } else if (
    //   req.headers.authorization &&
    //   req.headers.authorization.startsWith("Bearer")
    // ) {
    //   token = req.headers.authorization.split(" ")[1];
    // }

    if (!token) {
      return res.status(400).json({ message: "No token provided" });
    }

    // 2. Verify tokencking
    // token --> we are getting from client and checking with our secret key
    // This checks whether the user token have our security key or not?
    // Here everywhere userId, bcs in token gentration we have passed it as userId 
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // 3. Attach user to request (exclude password)
    if(!decoded){
      return res.status(400).json({error : "Unauthorized : Invalaid token"})
    }

    const user = await User.findOne({_id : decoded.userId}).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    req.user = user;
    next();
    // 4. Continue to next middleware
    next();
  } catch (error) {
    console.error("Error in protectRoute middleware:", error.message);
    res.status(401).json({ message: "Not authorized, token failed" });
  }
};

export default protectRoute;