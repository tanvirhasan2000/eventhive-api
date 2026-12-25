import { Request, Response } from "express";
import { eventServices } from "./events.service";
import { success } from "zod";


const createEvents = async (req: Request, res: Response) => {
   try {
      const organizerId = req.user?.id;

      console.log(`organizerId:${organizerId}`)
      if (!organizerId) {
         return res.status(401).json({ success: false, message: "Unauthorized" });
      }
      const { title, description, category, date, location, total_seats, price } = req.body;
      if (!title || !description || !category || !date || !location || !total_seats || !price) {
         res.status(400).json({
            success: false,
            message: "title, description, category, date, location,  total_seats, price are required",
         });
         return;
      }

      if (typeof total_seats !== "number" || typeof price !== "number") {
         res.status(400).json({
            success: false,
            message: "total_Seat and price must be numbers",
         });
         return;
      }

      const result = await eventServices.createEvents(req.body, organizerId);

      res.status(201).json({
         success: true,
         message: "Event created successfully",
         data: result,
      });
   } catch (error) {
      console.error(error);
      res.status(500).json({
         success: false,
         message: "Failed to create event",
      });
   }
}
const getAllEvents = async(req: Request, res: Response) => {
      try {
         const result = await eventServices.getAllEvents(req,res);

         res.status(200).json({
            success: false,
            message: "Events retrieved successfully",
            data: result
         });

      } catch (error) {
         console.error(error);
         res.status(500).json({
            success: false,
            message: "Failed to retrieved events ",
         });
      }
   }
const getEventById=async(req:Request,res:Response)=>{
   try {
         const result = await eventServices.getEventById(req,res);

         res.status(200).json({
            success: false,
            message: "Events retrieved successfully",
            data: result
         });

      } catch (error) {
         console.error(error);
         res.status(500).json({
            success: false,
            message: "Failed to retrieved events ",
         });
      }
}
const updateEvent=async(req:Request,res:Response)=>{
   try {
         const result = await eventServices.getEventById(req,res);

         res.status(200).json({
            success: false,
            message: "Event updated successfully",
            data: result
         });

      } catch (error) {
         console.error(error);
         res.status(500).json({
            success: false,
            message: "Failed to update events ",
         });
      }
}
export const eventController = {
   createEvents, getAllEvents,getEventById,updateEvent
}