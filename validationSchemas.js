const Joi = require("joi");

const listingSchemaJoi = Joi.object({
  listing: Joi.object({
    title: Joi.string().required(),
    description: Joi.string().required(),
    price: Joi.number().min(0).required(),
    image: Joi.object({
      filename: Joi.string().allow("", null), 
      url: Joi.string().uri().allow(""),
    }),
    location: Joi.string().required(),
    country: Joi.string().required()
  }).required()
});

const reviewSchemaJoi = Joi.object({
  review: Joi.object({
    rating: Joi.number().min(1).max(5).required(),
    comment: Joi.string().required(),
  }).required()
});


module.exports = { listingSchemaJoi, reviewSchemaJoi };
