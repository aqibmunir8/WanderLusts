const express = require("express");
const router = express.Router();
const asyncWrap = require("../utils/WrapAsync");
const {isLoggedIn, isOwner, validateListing} = require("../middleware");

const listingController = require("../controller/listingsController")

const multer  = require('multer')
const {storage} = require("../cloudConfig.js");

const upload = multer({ storage })

router
    .route("/")   
    .get(asyncWrap(listingController.index))    // Homepage -> Listings
    .post(                                      // Create
        isLoggedIn,  
        upload.single('listing[image][url]'), 
        validateListing, 
        asyncWrap(listingController.createListing));

// New Route
router.get("/new", isLoggedIn , listingController.renderNewForm);

router
    .route("/:id")
    // Show Route
    .get(asyncWrap(listingController.showListing))
    // Update
    .put(
        isLoggedIn , 
        isOwner ,  
        upload.single('listing[image][url]'), 
        validateListing,  
        asyncWrap(listingController.udpateListing))
    // Delete
    .delete( isLoggedIn ,  isOwner , asyncWrap(listingController.destroyListing));


// Edit form
router.get("/:id/edit", isLoggedIn, isOwner , asyncWrap(listingController.renderEditForm));


module.exports = router;
