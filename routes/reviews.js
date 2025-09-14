const express = require("express");
const router = express.Router({ mergeParams: true }); // mergeParams needed for :id from parent route
const asyncWrap = require("../utils/WrapAsync");
const {validateReview, isLoggedIn, isReviewAuthor} = require("../middleware");

const reviewsController = require("../controller/reviewsController")

// Create review
router.post("/", isLoggedIn, validateReview, asyncWrap(reviewsController.createReview));

// Delete review
router.delete("/:reviewId", isLoggedIn, isReviewAuthor,asyncWrap(reviewsController.destroyReview));

module.exports = router;
