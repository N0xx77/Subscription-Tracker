import { Router } from 'express';
import authorize from '../middlewares/auth.middleware.js';
import { createSubscription, getUserSubscriptions } from '../controllers/subscription.controller.js';

const subscriptionRouter = Router();

subscriptionRouter.get('/', (req, res) => {
    res.send({title: 'GET all subscription'});
});

subscriptionRouter.get('/:id', (req, res) => {
    res.send({title: 'GET subscription'});
});

subscriptionRouter.get('/user/:id', authorize, getUserSubscriptions);

subscriptionRouter.get('/upcoming-renewals', (req, res) => {
    res.send({title: 'GET upcoming renewals'});
});

subscriptionRouter.post('/', authorize, createSubscription);

subscriptionRouter.put('/', (req, res) => {
    res.send({title: 'Update subscription'});
});

subscriptionRouter.put('/:id/cancel', (req, res) => {
    res.send({title: 'Cancel subscription'});
});

subscriptionRouter.delete('/', (req, res) => {
    res.send({title: 'Remove subscription'});
});

export default subscriptionRouter;