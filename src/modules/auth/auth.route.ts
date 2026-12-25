import { Router } from "express";
import { authController } from "./auth.controller.js";
// import auth


const authRouter = Router();
authRouter.post("/signup",authController.signup);
authRouter.post("/login",authController.login);
// authRouter.post("/book",bookRouter)


export default authRouter;