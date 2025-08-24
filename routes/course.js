const {Router} = require("express")
const { userMiddleware } = require("../middleware/user")
const courseRouter = Router()
const {purchaseModel, courseModel} = require("../db")
const user = require("./user")

courseRouter.get('/',(req,res)=>{
    res.json({
        message:"You are at / course"
    })
})

courseRouter.post('/purchase',userMiddleware,async(req,res)=>{
    const userId = req.userId
    const courseId = req.body.courseId

    await purchaseModel.create({
        userId,
        courseId
    })

    res.json({
        message:"You have purchased this course"
    })

})

courseRouter.get('/preview',async (req,res)=>{
    const courses = await courseModel.find({})
      res.json({
       courses:courses
    })

})

module.exports = {
    courseRouter : courseRouter
}