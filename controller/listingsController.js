const mongoose = require("mongoose");
const passport = require("passport")
const listings = require("../models/listing");

// Listings
module.exports.index = async (req, res) => {
  let allListings = await listings.find({});
  res.render("./listings/home.ejs", { allListings });
}

module.exports.renderNewForm = (req, res) => {
  console.log(req.user);
  res.render("./listings/new.ejs");
}

module.exports.createListing = async (req, res) => {
  let url = req.file.path;
  let filename = req.file.filename;
  
  const data = req.body.listing;
  const newListing = new listings(data);
  newListing.owner = req.user._id;
  newListing.image = {url, filename};
  await newListing.save();
  req.flash("success", "New Listing Created")
  res.redirect("/listings");
}

module.exports.showListing = async (req, res) => {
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
}


module.exports.renderEditForm = async (req, res) => {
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
  let originalImageUrl = listing.image.url;
  originalImageUrl= originalImageUrl.replace("/upload", "/upload/w_450");
  res.render("./listings/edit.ejs", { listing, originalImageUrl });
}

module.exports.udpateListing = async (req, res) => {
  let { id } = req.params;

  let listing = await listings.findByIdAndUpdate(id, { ...req.body.listing });
  
  if(typeof req.file !== "undefined"){
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = {url, filename};
    await listing.save();
  }

  req.flash("success", "Listing Updated!")
  res.redirect(`/listings/${id}`);
}

module.exports.destroyListing = async (req, res) => {
  let { id } = req.params;
  await listings.findByIdAndDelete(id);
  req.flash("success", "Listing Deleted")
  res.redirect("/listings");
}