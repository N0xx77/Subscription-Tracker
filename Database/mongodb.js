import mongoose from "mongoose";
import { DB_URI } from "../config/env.js";

if(!DB_URI){
    throw new Error('Define MongoDB_URI environment variable in .env.<development/production>.local');
}

const connectToDatabase = async () => {
    try{
        await mongoose.connect(DB_URI);
        console.log("Connected to database");
    }
    catch(error){
        console.error("Error Connecting to the Database: ", error);
        process.exit(1);
    }
}

export default connectToDatabase;