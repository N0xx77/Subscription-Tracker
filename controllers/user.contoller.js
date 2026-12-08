import mongoose from "mongoose";
import User from "../models/user.model.js"; 
import bcrypt from "bcryptjs"

export const getUsers = async (req, res, next) => {
    try{
        const users = await User.find().select('-password');
        
        if(users.length === 0){
            const error = new Error("No users found");
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({success: true, data: users});
    }   
    catch(error){
        next(error);
    }
}

export const getUser = async (req, res, next) =>{
    try{
        const user = await User.findById(req.params.id).select('-password');

        if(!user){
            const error = new Error("User not found");
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({success: true, data: user});
    }
    catch(error){
        next(error);
    }
}

export const createUser = async (req, res, next) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try{
        const { name, email, password, role } = req.body;
        const existingUser = await User.findOne({email});

        if(existingUser){
            const error = new Error("User already exists");
            error.statusCode = 409;
            throw error;
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create([{name, email, password: hashedPassword, role}], {session})
        const userData = newUser[0].toObject();
        
        delete userData.password;

        await session.commitTransaction();

        res.status(201).json({
            success: true,
            message: "User created successfully",
            data: {
                user: userData
            }
        })
    }
    catch(error){
        await session.abortTransaction();
        next(error);
    }
    finally{
        await session.endSession();
    }
}

export const updateUserRole = async (req, res, next) => {
    try{
        const { role } = req.body;
        
        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            { role },
            { new: true, runValidators: true }
        ).select('-password');
        
        if(!updatedUser){
            const error = new Error("User not found");
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({
            success: true,
            message: "User role updated successfully",
            data: updatedUser
        });

    }
    catch(error){
        next(error);
    }
}

export const updateUserPassword = async (req, res, next) => {
    try{
        const { password } = req.body;

        if(!password || password.length < 8){
            const error = new Error("Password must be 8 characters long");
            error.statusCode = 400;
            throw error;
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id, 
            { password: hashedPassword },
            { new: true, runValidators: true }
        ).select('-password');

        if(!updatedUser){
            const error = new Error("User not found");
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({
            success: true,
            message: "Updated password",
        })
        
    }
    catch(error){
        next(error);
    }
}

export const deleteUser = async (req, res, next) => {
    try{
        const deletedUser = await User.findByIdAndDelete(req.params.id).select('-password');

        if(!deletedUser){
            const error = new Error("User not found");
            error.statusCode = 404;
            throw error;
        }

        res.status(200).json({
            success: true,
            message: "User deleted",
            data: deletedUser
        });
    }
    catch(error){
        next(error);
    }
}