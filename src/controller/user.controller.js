import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const checkExistingUser = await User.findOne({$or: [{ email }, { username }] });
    if (checkExistingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email or username already exists" 
      });
    } else {
      // hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

     const user = await User.create({
        username,
        email,
        password: hashedPassword
      })

      res.status(201).json({
        message: "User created successfully",
        data: user,
      })
    }
  } catch (error) {
    res.status(500).json({ message: "Something went wrong, please try again later."
   });
    
  }
};

export { registerUser };