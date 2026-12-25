import { RequestHandler, Request,Response, NextFunction } from "express";
import { jwtHelpers } from "../utils/jwt";
import { JwtPayload } from "jsonwebtoken";


const verifyToken=async(req:Request,res:Response,next:NextFunction )=>{
    const token = req.headers.authorization;
    // console.log(token);
    if(!token){
        throw new Error("Access Denied . Token not found ");
    }
    try {
        const decode =jwtHelpers.verifyToken(token as string);
        // console.log(decode);
        req.user =decode as JwtPayload
        next();
        
    } catch {
        throw new Error("Invalid or Expire Token ")
    }
}
const authorizedRoles=(...roles:string[])=>{
    
    return async(req:Request,res:Response,next:NextFunction)=>{
        if(!req.user || !roles.includes(req.user.role)){
            throw new Error("Forbidden: Unauthienticated user");
            
        }
        next();
    }
}

export const authMiddleware={
    verifyToken,authorizedRoles
}