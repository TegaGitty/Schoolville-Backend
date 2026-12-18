import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import config from "../helpers/config.js";

const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const checkExistingUser = await User.findOne({
      $or: [{ email }, { username }],
    });
    if (checkExistingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email or username already exists",
      });
    } else {
      // hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const user = await User.create({
        username,
        email,
        password: hashedPassword,
      });

      res.status(201).json({
        message: "User created successfully",
        data: {
          username: user.username,
          email: user.email,
          _id: user._id,
        },
      });
    }
  } catch (error) {
    res
      .status(500)
      .json({ message: "Something went wrong, please try again later." });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Please provide login credentials" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: "Invalid login credentials",
      });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        message: "Invalid login credentials",
      });
    } else {
      const token = jwt.sign(
        {
          user_id: user._id.toString(),
          email: user.email,
          role: user.role,
        },
        config.JWT_SECRET_KEY,
        { expiresIn: "1d" },
      );

      // set token to cookie

      return res
        .cookie("token", token, {
          httpOnly: true,
          secure: config.NODE_ENV === "production",
          path: "/",
          maxAge: 24 * 60 * 60 * 1000, // 1 day
        })
        .status(200)
        .json({
          message: "Login successful",
          data: {
            _id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
          },
        });
    }
  } catch (error) {
    console.error(`login error`, error.message);
    return res
      .status(500)
      .json({ message: "Something went wrong, please try again later." });
  }
};

const logoutUser = async (req, res) => {
  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        message: "Unauthorised: token not provided.",
      });
    }

    const user = req.user;
    const findUser = await User.findById(user.user_id);

    if (!user && !findUser) {
      return res.status(401).json({
        message: "Unrecognised user",
      });
    }

    res.clearCookie("token", {
      httpOnly: true,
      secure: config.NODE_ENV === "production",
      path: "/",
    });
  } catch (error) {
    console.error("Logout Error", error.message);
    res.status(500).json({
      message: "Something went wrong, please try again.",
    });
  }
};

const changePassword = async (req, res) => {
  try {
    const user_id = req.user.user_id;
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword && !newPassword) {
      return res.status(404).json({
        message:"MIssing required fields"
      })
  }

  const user = await User.findById(user_id);
  if (!user) {
    return res.status(404).json({
      message: "user not found."
    })
  }

  const comparePassword = await bcrypt.compare(oldPassword);

  if (!comparePassword) {
    return res.status(404).json({
      message: "Incorrect password"
    })
  }

  const salt = await bcrypt.genSalt(10);
  const newHashedPassword = await bcrypt.hash(newPassword, salt);

  user.password = newHashedPassword;
  await user.save();

  res.status(200).json({
    message: "Password changed successfully"
  });
} catch (error) {
  console.error("Change Password Error", error.message);
  res.status(500).json({
    message: "Something went wrong, please try again."
  })
}
};

export { registerUser, loginUser, logoutUser, changePassword };