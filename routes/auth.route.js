import express from "express";

import {signup, login, logout, getMe} from "../controllers/auth.controllers.js";
import protectRoute from "../middleware/protectRoute.js";

const router = express.Router(); //By this we can split them into modules, instead of one big messy file, by this we create the sub line of the url and connect it to the main page

//post like getting values from the google form
// These values are sent to the backend, that's why we are using the post method here
router.post("/signup", signup)
router.post("/login", login)
router.post("/logout", logout)
// Valid whether the user is there in db by cookie only it validate
// This is going to be a protected router
router.get("/me", protectRoute, getMe)

export default router;