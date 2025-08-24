const {Router} = require("express")
const adminRouter = Router()
const {adminModel,courseModel} = require('../db')
const {z} = require('zod')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const {JWT_ADMIN_PASSWORD} = require("../config")
const {adminMiddleware} = require('../middleware/admin')


adminRouter.get('/',(req,res)=>{
    res.json({
        message:"HI WELCOME"
    })
})

adminRouter.post('/signup',async(req,res)=>{
     const requiredBody = z.object({
        email: z.string().email(),
        password: z.string(),
        FirstName: z.string(),
        LastName: z.string(),
    });

    const parsedData = requiredBody.safeParse(req.body);

    if (!parsedData.success) {
        res.json({
            message: "Please Enter Correct Details",
            error: parsedData.error,
        });
        return;
    }

    const { email, password, FirstName, LastName } = req.body;
    if (!email || !password || !FirstName || !LastName) {
        res.status(400).json({
            message: "Email, Password, FirstName, LastName are required!!",
        });
        return;
    }

    // adding in the db
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log("hashedPassword: " + hashedPassword);

        await adminModel.create({
            email: email,
            password: hashedPassword,
            FirstName: FirstName,
            LastName: LastName,
        });

        res.json({
            message: "user signed up!",
        });
        console.log("------userSignedup-------");
    } catch (e) {
        res.status(400).json({
            message: "User already exist",
        });
    }

})


adminRouter.post('/signin',async(req,res)=>{
      const { email, password } = req.body;
    const admin = await adminModel.findOne({
        email: email,
        // password:password   //will give an error as the password stored is hashed and we cant compare
    });

    if (!admin) {
        res.json({
            message: "Increct Credentials",
        });
        return;
    }

    const passwordMatch = await bcrypt.compare(password, admin.password);

    if (passwordMatch) {
        const token = jwt.sign(
            {
                id: admin._id,
            },
            JWT_ADMIN_PASSWORD
        );
        // do cookie logic
        res.json({
            token: token,
            message: "Signed in successfully!",
        });
    } else {
        res.status(403).json({
            message: "Incorrect Credentials",
        });
    }

})


adminRouter.post('/course',adminMiddleware,async(req,res)=>{
    const adminId = req.userId
    const {title, description,imageUrl,price} = req.body

    const course = await courseModel.create({
        title, description,price,imageUrl,creatorId:adminId
    })

    res.json({
        message:"Course Created!",
        courseId:course._id
    })

})

adminRouter.put('/course', adminMiddleware ,async(req,res)=>{
    const adminId = req.userId
    const {title, description,imageUrl,price,courseId} = req.body

    const course = await courseModel.updateOne({
        _id:courseId,
        creatorId:adminId
    },
        {
        title, description,price,imageUrl
    })

    res.json({
        message:"Course updated!",
        courseId:course._id
    })

})
adminRouter.get('/course/bulk',adminMiddleware,async(req,res)=>{
    const adminId = req.userId

    const course = await courseModel.find({
        creatorId:adminId
    })

    res.send({
        message:"your courses",
        courses:course
    })

})

module.exports = {
    adminRouter : adminRouter
}