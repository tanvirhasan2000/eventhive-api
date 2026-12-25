import { Request, Response } from "express";
import { pool } from "../../config/db";
import { IEvent } from "../../types/event.interface"


const createEvents = async (data: IEvent, organizer_id: string) => {
    const { title, description, category, date, location, total_seats, price } = data;
    const id = Number(organizer_id);
    const result = await pool.query(
        `
  INSERT INTO events(title,description,category,date,location,total_seats,available_seats,price,organizer_id)
  VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING * ;
  `,
        [title, description, category, date, location, total_seats, total_seats, price, id]
    );
    return result.rows[0];
}

// const getBooks = async (search: string) => {
//     let sql = `SELECT * FROM books`;
//     let params: any[] = [];
//     if (search) {
//         sql = `SELECT *FROM books WHERE titile ILIKE $1 OR description ILIKE $1`;
//         params = [`%${search}%`]
//     }
//     const result = await pool.query(sql, params
//     );

//     return result.rows;
//  }
const getAllEvents=async(req:Request,res:Response)=>{
    let sql = `SELECT * FROM events`;
    const result =await pool.query(sql);
    return result.rows;
}
const getEventById=async(req:Request,res:Response)=>{
    const {id}=req.params;
    console.log(id);
    const numId=[Number(id)];
    console.log(numId);
    let sql = `
    SELECT
      e.id,
      e.title,
      e.description,
      e.category,
      e.date,
      e.location,
      e.total_seats,
      e.available_seats,
      e.price,
      e.organizer_id,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer,
      e.created_at,
      e.updated_at
    FROM events e
    JOIN users u ON u.id = e.organizer_id
    WHERE e.id = $1 
    
  `;
    const result = await pool.query(sql,numId);
    if(result.rowCount ===0){
        throw new Error("event not found")
    }
    return result.rows[0];

}
const updateEvent = async (req:Request,res:Response)=>{
    const organizerId = req.user?.id;
    const id =req.params.id;
    // destructing all the book info from payload 
    const event= pool.query(`
        SELECT * FROM events WHERE id=$1
        `,[id])
    if(!event.organizer_id ,)
     const { title, description, category, date, location, total_seats, price } = req.body;
    // update in database 
    const sql = `
        UPDATE books 
        SET title =COALESCE($1,title),
        description=COALESCE($2,description),
        author=COALESCE($3,author),
        isbn=COALESCE($4,isbn),
        total_copies=COALESCE($5,total_copies),
        available_copies=COALESCE($6,available_copies)
        WHERE id =$7 RETURNING *
    `

    const result = await pool.query(sql, [title ?? null, description ?? null, author ?? null, isbn ?? null, total_copies ?? null, available_copies ?? null, Number(id)])
    return result ;
}
export const eventServices = {
    createEvents,getAllEvents,getEventById
}