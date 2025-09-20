const express = require("express");
const router = express.Router();
const WrapAsync = require("../utils/WrapAsync");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware");

const usersController = require("../controller/usersController");
const { route } = require("./listings");

//  SignUp User 
router
.route("/signup")
.get(usersController.renderSignupForm)
.post(WrapAsync(usersController.signup))

//  Login User
router
.route("/login")
.get(usersController.renderLoginForm)
.post( 
  saveRedirectUrl,
  passport.authenticate('local',{
    failureRedirect: '/login',
    failureFlash: true,
  }), 
  usersController.login
  );



// Logout

router.get("/logout", usersController.logout);



module.exports = router;
