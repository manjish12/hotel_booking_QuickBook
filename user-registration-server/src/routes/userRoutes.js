import express from 'express';
import UserController from '../controllers/userController';

const router = express.Router();
const userController = new UserController();

const setRoutes = (app) => {
    app.use('/api/users', router);
    router.post('/register', userController.registerUser.bind(userController));
};

export default setRoutes;