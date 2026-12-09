import { Router } from 'express';
import authorize from '../middlewares/auth.middleware.js';
import authoriseAdmin from '../middlewares/isAdmin.middleware.js';
import { createSubscription, getUserSubscriptions, getAllSubscriptions, getSubscription, deleteSubscription, updateSubscription, cancelSubscription, getUpcomingSubscription, getAllUpcomingSubscription, renewSubscription, pauseSubscription, resumeSubscription } from '../controllers/subscription.controller.js';

const subscriptionRouter = Router();

//admin
subscriptionRouter.get('/', authorize, authoriseAdmin, getAllSubscriptions);
subscriptionRouter.get('/admin/upcoming-renewals', authorize, authoriseAdmin, getAllUpcomingSubscription);

//users

subscriptionRouter.get('/my-subscriptions/', authorize, getUserSubscriptions); //personal subscriptions
subscriptionRouter.get('/details/:id', authorize, getSubscription); //specific ones
subscriptionRouter.get('/upcoming-renewals', authorize, getUpcomingSubscription);

//subscription operations
subscriptionRouter.post('/', authorize, createSubscription);
subscriptionRouter.patch('/:id', authorize, updateSubscription);
subscriptionRouter.patch('/:id/cancel', authorize, cancelSubscription);
subscriptionRouter.delete('/:id', authorize, deleteSubscription);
subscriptionRouter.patch('/:id/renew', authorize, renewSubscription);
subscriptionRouter.patch('/:id/pause', authorize, pauseSubscription);
subscriptionRouter.patch('/:id/resume', authorize, resumeSubscription);

export default subscriptionRouter;