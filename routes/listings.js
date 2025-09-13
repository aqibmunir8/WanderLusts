const express = require("express");
const router = express.Router();
const passport = require("passport")
const listings = require("../models/listing");
const asyncWrap = require("../utils/WrapAsync");
const mongoose = require("mongoose");

const {isLoggedIn, isOwner, validateListing} = require("../middleware");


// Home (all listings)
router.get("/", asyncWrap(async (req, res) => {
  let allListings = await listings.find({});
  res.render("./listings/home.ejs", { allListings });
}));

// New form
router.get("/new", isLoggedIn ,(req, res) => {
  console.log(req.user);
  res.render("./listings/new.ejs");
});

// Create
router.post("/", validateListing, isLoggedIn , asyncWrap(async (req, res) => {
  const data = req.body.listing;
  const newListing = new listings(data);
  newListing.owner = req.user._id;
  await newListing.save();
  req.flash("success", "New Listing Created")
  res.redirect("/listings");
}));

// Show
router.get("/:id", asyncWrap(async (req, res) => {
  let { id } = req.params;



  // ✅ Validate ID first
  if (!mongoose.isValidObjectId(id)) {
    console.log("Hello123");
    req.flash("error", "Invalid Listing ID");
    return res.redirect("/listings");
  }
  let Listings = await listings.findById(id)
  .populate({
    path: "reviews",
    populate: {
      path: "author",
    }
  }).populate("owner");
  console.log(Listings);
  if (!Listings) {
    req.flash("error", "This Listing does not exist");
    return res.redirect("/listings");
  }
  res.render("./listings/show.ejs", { Listings });
}));

// Edit form
router.get("/:id/edit", isLoggedIn, isOwner , asyncWrap(async (req, res) => {
  let { id } = req.params;

  // 1️⃣ Validate ID format
  if (!mongoose.isValidObjectId(id)) {
    req.flash("error", "Invalid Listing ID");
    return res.redirect("/listings");
  }

  // 2️⃣ Try finding the listing
  let listing = await listings.findById(id);

  // 3️⃣ Listing existence check
  if (!listing) {
    req.flash("error", "This Listing does not exist");
    return res.redirect("/listings");
  }

  // 5️⃣ Render edit form
  res.render("./listings/edit.ejs", { listing });
}));





// Update
router.put("/:id",  isLoggedIn , validateListing,  isOwner ,  asyncWrap(async (req, res) => {
  let { id } = req.params;

  await listings.findByIdAndUpdate(id, { ...req.body.listing });
  req.flash("success", "Listing Updated!")
  res.redirect(`/listings/${id}`);
}));

// Delete
router.delete("/:id", isLoggedIn ,  isOwner , asyncWrap(async (req, res) => {
  let { id } = req.params;
  await listings.findByIdAndDelete(id);
  req.flash("success", "Listing Deleted")
  res.redirect("/listings");
}));

module.exports = router;
