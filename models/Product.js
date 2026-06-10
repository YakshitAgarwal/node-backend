const mongoose = require("mongoose");
const productType = ["Electronics", "Clothing", "Shoes"];

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  description: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
  },
  imageUrl: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
    enum: productType,
  },
});

module.exports = mongoose.model("Product", productSchema);
