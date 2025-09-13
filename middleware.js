const listings = require("./models/listing");
const reviews = require("./models/reviews");
const ExpressError = require("./utils/ExpressError");
const { reviewSchemaJoi, listingSchemaJoi } = require("./validationSchemas");

module.exports.isLoggedIn = (req, res, next) => {
    if(!req.isAuthenticated()){

    req.session.redirectUrl = req.originalUrl;
    req.flash("error","You must logged-in");
    return res.redirect("/login")
  }
  next();
}

module.exports.saveRedirectUrl = (req, res, next) => {
  if(req.session.redirectUrl){
    res.locals.redirectUrl = req.session.redirectUrl
  }
  next();
}

module.exports.isOwner = async (req, res, next) => {
    let { id } = req.params;

  // 1️⃣ Try finding the listing
  let listing = await listings.findById(id);

	// 2️⃣ Ownership check
  if(!listing.owner._id.equals(res.locals.currUser._id)){
    req.flash("error", "This listing doesn't belongs to you!")
    return res.redirect(`/listings/${id}`);
  }
  next();
   
}

module.exports.isReviewAuthor = async (req, res, next) => {
    let { id, reviewId } = req.params;

  // 1️⃣ Try finding the listing
  let review = await reviews.findById(reviewId);

	// 2️⃣ Ownership check
  if(!review.author._id.equals(res.locals.currUser._id)){
    req.flash("error", "You are not the Author of the Review!")
    return res.redirect(`/listings/${id}`);
  }
  next();
   
}


// Middleware for validation
module.exports.validateListing = (req, res, next) => {
  const { error } = listingSchemaJoi.validate(req.body);
  if (error) throw new ExpressError(400, error);
  next();
};

// Middleware for validation
module.exports.validateReview = (req, res, next) => {
  const { error } = reviewSchemaJoi.validate(req.body);
  if (error) throw new ExpressError(400, error);
  next();
};