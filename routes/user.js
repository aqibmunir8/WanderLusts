const express = require("express");
const router = express.Router();
const WrapAsync = require("../utils/WrapAsync");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware");

const usersController = require("../controller/usersController");

//  SignUp User 

router.get("/signup", usersController.renderSignupForm)

router.post("/signup", WrapAsync(usersController.signup))

//  Login User

router.get("/login", usersController.renderLoginForm);

router.post(
  "/login", 
  saveRedirectUrl,
  passport.authenticate('local',{
    failureRedirect: '/login',
    failureFlash: true,
  }), 
  usersController.login
  )

// Logout

router.get("/logout", usersController.logout);



module.exports = router;
