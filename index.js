require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const app = express()
const port = 3000

app.use(express.json()) //middleware to parse json body

const {userRouter} = require('./routes/user')
const {courseRouter} = require('./routes/course')
const {adminRouter} = require('./routes/admin')

app.use('/api/v1/user',userRouter) //all the routes that start with this /user
app.use('/api/v1/course',courseRouter)
app.use('/api/v1/admin',adminRouter)



async function main(){
    await mongoose.connect(process.env.MONGO_URL)
    console.log("DB connected");
    app.listen(port,()=>{
    console.log("Listening at 3000");
})
}

main()