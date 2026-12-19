
import express, { Application, type Request, type Response } from "express";
import { config } from "./config/env.js";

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

export default app;