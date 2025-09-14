const express = require("express");
const router = express.Router();
const asyncWrap = require("../utils/WrapAsync");
const {isLoggedIn, isOwner, validateListing} = require("../middleware");

const listingController = require("../controller/listingsController")

// Home (all listings)
router.get("/", asyncWrap(listingController.index));


// New Route
router.get("/new", isLoggedIn , listingController.renderNewForm);
  
// Create
router.post("/", validateListing, isLoggedIn , asyncWrap(listingController.createListing));

// Show Route
router.get("/:id", asyncWrap(listingController.showListing));

// Edit form
router.get("/:id/edit", isLoggedIn, isOwner , asyncWrap(listingController.renderEditForm));

// Update
router.put("/:id",  isLoggedIn , validateListing,  isOwner ,  asyncWrap(listingController.udpateListing));

// Delete
router.delete("/:id", isLoggedIn ,  isOwner , asyncWrap(listingController.destroyListing));


module.exports = router;
