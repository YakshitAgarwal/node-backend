const User = require("../models/User");
const Product = require("../models/Product");

async function handleCart(req, res) {
  const user = await User.findById(req.session.user);
  if (!user) {
    return res.redirect("/signin");
  } else {
    const { productId, quantity } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).send("Product not found");
    }
    const cartItemIndex = user.cart.findIndex(
      (item) => item.productId.toString() === productId,
    );
    if (cartItemIndex > -1) {
      user.cart[cartItemIndex].quantity += parseInt(quantity);
    } else {
      user.cart.push({ productId, quantity: parseInt(quantity) });
    }
    await user.save();
    console.log(user.cart);
    return res.send("Added to cart");
  }
}

module.exports = { handleCart };
