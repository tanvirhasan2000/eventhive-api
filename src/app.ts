
import express, { Application, type Request, type Response } from "express";
import authRouter from "./modules/auth/auth.route.js";
import eventRouter from "./modules/events/event.route.js";


const app:Application = express()
app.use(express.json());
app.use(express.text());
app.use(express.urlencoded({ extended: true }))

app.get('/', (req:Request, res:Response) => {
  res.status(200).json({
    success: true,
    message: "This is the root router",
    author: "ph",
  });
})
app.use("/api/v1/auth", authRouter)
app.use("/api/v1/events",eventRouter)

export default app;