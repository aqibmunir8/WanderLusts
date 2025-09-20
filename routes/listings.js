const express = require("express");
const router = express.Router();
const asyncWrap = require("../utils/WrapAsync");
const {isLoggedIn, isOwner, validateListing} = require("../middleware");

const listingController = require("../controller/listingsController")

const multer  = require('multer')
const upload = multer({ dest: 'uploads/' })

router
    .route("/")
    .get(asyncWrap(listingController.index)) 
    // .post(validateListing, isLoggedIn , asyncWrap(listingController.createListing));  // Create
    .post(  upload.single('listing[image][url]'), (req, res) => {
        res.send(req.body);
    })

// New Route
router.get("/new", isLoggedIn , listingController.renderNewForm);

router
    .route("/:id")
    // Show Route
    .get(asyncWrap(listingController.showListing))
    // Update
    .put(isLoggedIn , validateListing,  isOwner ,  asyncWrap(listingController.udpateListing))
    // Delete
    .delete( isLoggedIn ,  isOwner , asyncWrap(listingController.destroyListing));


// Edit form
router.get("/:id/edit", isLoggedIn, isOwner , asyncWrap(listingController.renderEditForm));


module.exports = router;
