import User from "../models/user.model.js"

const authoriseAdmin = async (req, res, next) => {
    try{
        const user = await User.findById(req.user._id);

        if(!user){
            return res.status(401).json({
                success: false,
                message: "User unauthorised"
            })
        }

        if(user.role !== "admin"){
            return res.status(403).json({
                success: false,
                message: "Admin access required..."
            })
        }

        next();
    }
    catch(error){
        next(error);
    }
}

export default authoriseAdmin;