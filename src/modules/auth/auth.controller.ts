import { Request, Response } from "express";
import { authService } from "./auth.service.js";

const signup = async(req: Request, res: Response) => {
    try {
        const result = await authService.signup(req.body);
        delete result.rows[0].password;
        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: result.rows[0],
        });
    } catch (error: unknown) {
        res.status(400).json({
            success: false,
            message: "validation failure",
        });
    }
}

const login=async(req:Request,res:Response)=>{
    try {
        // const {email,password}= req.body;
        const {user,token}=await authService.login(req,res);
        delete user.password;
        res.send({
            message:"User logged in successfully",
            data:{
                token,user
            }
        })
        
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "validation failure",
    })
}}
export const authController = {
    signup,login
}