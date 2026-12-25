import { Router } from "express";
import { eventController } from "./event.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";

// import auth


const eventRouter = Router();
eventRouter.post("/",authMiddleware.verifyToken,authMiddleware.authorizedRoles("organizer"),eventController.createEvents);
eventRouter.get("/",eventController.getAllEvents);
eventRouter.get("/:id",eventController.getEventById);
eventRouter.patch("/:id",authMiddleware.verifyToken,authMiddleware.authorizedRoles("organizer"),eventController.updateEvent)
// authRouter.post("/login",authController.login);
// authRouter.post("/book",bookRouter)


export default eventRouter;