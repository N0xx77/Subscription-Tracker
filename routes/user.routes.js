import { Router } from 'express';
import { getUser, getUsers, createUser, updateUserPassword, updateUserRole, deleteUser} from '../controllers/user.contoller.js';
import authorize from '../middlewares/auth.middleware.js';
import authoriseAdmin from '../middlewares/isAdmin.middleware.js';

const userRouter = Router();

userRouter.get('/', authorize, authoriseAdmin, getUsers); //admin
userRouter.get('/:id', authorize, authoriseAdmin, getUser); //admin

userRouter.post('/', authorize, authoriseAdmin, createUser);

userRouter.put('/:id', authorize, authoriseAdmin, updateUserRole); //admin changes
userRouter.put('/', authorize, updateUserPassword); //user changes

userRouter.delete('/:id', authorize, authoriseAdmin, deleteUser); //admin delete

export default userRouter;