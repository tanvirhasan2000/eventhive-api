import { Request, Response } from "express";
import { IUser } from "../../types/user.interface.js";
import { passwordHelpers } from "../../utils/passwordHelpers.js";
import { pool } from "../../config/db.js";
import { jwtHelpers } from "../../utils/jwt.js";

const signup = async (payload: IUser) => {
    const { name, email, password, role } = payload;

    const hashPassword = await passwordHelpers.hashPassword(password);

    const query = `
            INSERT INTO users (name, email, password, role)
            VALUES ($1, $2, $3, $4) RETURNING *;
        `;
    const values = [name, email, hashPassword, role];

    const result = await pool.query(query, values);
    return result;

}
const login = async (req: Request, res: Response) => {
    // checking if user exists or not 
    const { email, password } = req.body;
    const isUserExists = await pool.query(`
        SELECT id, name, email, password, role FROM users
        WHERE email = $1
        `, [email]);
    const user = isUserExists.rows[0];
    if (!user || !passwordHelpers.compareHash(password, user.password)) {
        res.status(401).json({
            message: "invalid email or password"
        })
    }
    // email:string,password:string
    const token = jwtHelpers.generateToken({ id: user.id, email: user.email, role: user.role });
    return { user, token }
}
export const authService = {
    signup, login
}