import mongoose from "mongoose";

const connectDB = async () =>{
    try{
        await mongoose.connect(process.env.MONGO_URL);
        console.log("MongoDB Connected");
    }
    catch(err){
        console.log(`Error in connecting DB: ${err}`);
        process.exit(1); // This will make the whole process to be stopped, the entire web, 1 --> true
    }
}

export default connectDB;