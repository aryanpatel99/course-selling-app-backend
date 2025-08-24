const { Router } = require("express");
const userRouter = Router();
const { userModel, purchaseModel, courseModel } = require("../db");
const { z } = require("zod");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const {JWT_USER_PASSWORD} = require("../config")
const { userMiddleware } = require("../middleware/user");   

userRouter.get("/", (req, res) => {
    res.json({
        message: "HI WELCOME",
    });
});

userRouter.post("/signup", async (req, res) => {
    // Doing the zod validation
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

        await userModel.create({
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
});

userRouter.post("/signin", async (req, res) => {
    const { email, password } = req.body;
    const user = await userModel.findOne({
        email: email,
        // password:password   //will give an error as the password stored is hashed and we cant compare
    });

    if (!user) {
        res.json({
            message: "User not in Db",
        });
        return;
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (passwordMatch) {
        const token = jwt.sign(
            {
                id: user._id,
            },
            JWT_USER_PASSWORD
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
});

userRouter.get("/purchases",userMiddleware,async (req, res) => {
  const userId = req.userId
  const purchases = await purchaseModel.find({
    userId
  })

  const courseData = await courseModel.find({
    _id: { $in: purchases.map(x=>x.courseId.toString())}
  })

  res.json({
     purchases,
     courseData
  })
});

module.exports = {
    userRouter: userRouter,
};
