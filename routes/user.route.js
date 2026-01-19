import express from "express"
import protectRoute  from "../middleware/protectRoute.js";
import { getProfile, followUnFollowUser, getSuggestedUsers, updateUser } from "../controllers/user.controller.js";

const router = express.Router();

//Going to get the username in the router even
//profile/John
//protectRoute is used here, because then only they can access the page after the login
// Here we are using protectedRoute for each and every time bcs the user can access these things only when the user logged in
router.get("/profile/:username", protectRoute, getProfile);
// To follow and unfollow the person
router.post("/follow/:id",protectRoute, followUnFollowUser);
router.get("/suggested", protectRoute, getSuggestedUsers);
router.post("/update", protectRoute, updateUser)

export default router; 