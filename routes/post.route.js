import express from "express";
import protectRoute from "../middleware/protectRoute.js";
import { createPost, deletePost, createComment, likeUnlikePost, getAllPosts, getLikedPost, getFollowingPosts, getUserPost} from "../controllers/post.controller.js";

const router = express.Router();
// Here we are using protectedRoute for each and every time bcs the user can access these things only when the user logged in
router.post("/create", protectRoute, createPost);
//the id of that post, then only we can delete the particular post, right?
router.delete("/:id", protectRoute, deletePost);
router.post("/comment/:id", protectRoute, createComment);
// The id in the link is the postId
router.post("/like/:id",protectRoute,likeUnlikePost);
// To get all the post of the respective users
router.get("/all", protectRoute, getAllPosts);
// To get all the likes of the particular user
router.get("/likes/:id", protectRoute, getLikedPost);
// To get the post of the people we are following
router.get("/following", protectRoute, getFollowingPosts);
// To get all the post of the current user
router.get("/user/:username", protectRoute, getUserPost);

export default router;