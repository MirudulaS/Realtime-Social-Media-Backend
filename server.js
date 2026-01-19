// const express = require('express')
import express from "express"
import dotenv from "dotenv"
import connectDB from "./db/connectionDB.js"
import cookieParser from "cookie-parser"                       
import authRoute from "./routes/auth.route.js" // .js is imporant, bcs we have changes the type into module, so the written file by ourself to be imported by the extension too
import userRoute from "./routes/user.route.js"
import cloudinary from "cloudinary";
import postRoute from "./routes/post.route.js";
import notificationRoute from "./routes/notification.route.js";
const app =  express();
// This is used to export the hided things used for security purpose

// aync returns a Promise
// What is Promise? I will give you the value later like we have used that in the db connection, file I/O operatino and then api call like axios and fetch.
 
// Response code
  // 500 --> Internal Server Error
  // 201 --> Something has been created. Example : Post has been created
  // 401 --> Minor error and no authorization
  // 404 --> Not Found
  // 200 --> OK


// MVC : 
  // Model --> Interaction with db
  // Controller --> Client and server interaction
  // View --> Frontend things


dotenv.config(); //This is the that enable the values from the env, enable Port, we are writing that in diff files, bcs we are hiding it from hacker

const PORT = process.env.PORT; //We use to get the value from the file
// app.use(cookieParser());
// Here we are separating the server alone for the image, bcs when the image server crash, 
// others work normally
cloudinary.config({
  cloud_name : process.env.CLOUDINARY_CLOUD_NAME,
  api_key : process.env.CLOUDINARY_API_KEY,
  api_secret : process.env.CLOUDINARY_API_SECRET_KEY
})

//In package.json we have usede type : "module" Here we are having this bcs to import the packet as like in react import express from "express"
// To get the json parses from the user, we have to use one skipMiddlewareFunction, this is what, the below one is 
// This allow only the json type request

// and we have used the {name, email} --> for  doing this also, we need this app.use(express.json()) Middleware
app.use(express.json());

// If we have to use the cookie from the frontend or the client for working, we have to use this middleware, 
// in this project we have used in protectedRoute
app.use(cookieParser());
app.use("/api/auth", authRoute); //auth means related to authentication, /api/auth --> means that the website of the url starts like this, item from routes-->auth.route.js
app.use("/api/users", userRoute);
app.use("/api/posts", postRoute);
app.use("/api/notifications", notificationRoute);

//app.use() --> run the middleware for that specific path

app.listen(PORT, () => {
  console.log(`Server running in the ${PORT}`)
  connectDB();
});

// export default app;