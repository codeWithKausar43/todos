import express, {Request, Response} from "express"
import {Pool} from "pg"
const app = express()
import dotenv from "dotenv";
dotenv.config();

const port = 5000


//json parser
app.use(express.json())

// database
const pool = new Pool({
  connectionString: `${process.env.CONNECTION_STR}`
})

const initDB = async() => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users(
    id SERIAL PRIMARY KEY, 
    name VARCHAR(100) NOT NULL, 
    email VARCHAR(200) UNIQUE NOT NULL, 
    age INT,
    phone VARCHAR(20), 
    address TEXT, 
    create_at TIMESTAMP DEFAULT NOW(), 
    update_at TIMESTAMP DEFAULT NOW()
    )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS todos(
      id SERIAL PRIMARY KEY,
      user_id INT REFERENCES users(id) ON DELETE CASCADE, 
      title VARCHAR(100), 
      description text, 
      complited BOOLEAN DEFAULT false,
      due_date DATE, 
      created_at TIMESTAMP DEFAULT NOW(), 
      updated_at TIMESTAMP DEFAULT NOW()
      )`)
}
initDB()


app.get('/', (req: Request, res: Response) => {
  res.send('hello shahin !')
})
 
// post users
app.post("/users", async (req: Request, res: Response) => {
  try{
    const {name, email, phone} = req.body; 
const result = await pool.query(`INSERT INTO users(name, email, phone) VALUES($1, $2, $3) RETURNING *`,[name, email, phone]); 

res.status(201).json({
  success: true, 
   message: "User created successfully", 
   data: result.rows[0]
})
  }catch(err:any){
    res.status(500).json({
      success: false, 
      messagge: "api is not working", 
      error: err.message
    })
  }
})

// get users
app.get("/users", async(req: Request, res: Response) => {
  try{
const result = await pool.query(`SELECT * FROM users`)
res.status(200).json({
  success: true, 
  message: "api is working now", 
  data: result.rows
})
  }catch(err: any){
    res.status(500).json({
      success: false, 
      message: "api is not working", 
      error: err.message
    })
  }
})



app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})
