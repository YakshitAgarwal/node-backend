const Product = require("../models/Product");

async function handleProduct(req, res) {
  console.log(req.body);
  const newProduct = new Product({
    name: req.body.name,
    description: req.body.description,
    price: req.body.price,
    quantity: req.body.quantity,
    imageUrl: `/uploads/${req.file.filename}`,
    type: req.body.type,
  });
  try {
    await newProduct.save();
    res.redirect("/admin");
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  }
}

async function handleDeleteProduct(req, res) {
  const user = await User.findById(req.session.user);
  if (!user || user.username !== "admin") {
    return res.status(403).send("Access denied");
  } else {
    const productName = req.body.name;
    try {
      await Product.findOneAndDelete({
        name: new RegExp(`^${productName}$`, "i"),
      });
      res.redirect("/admin");
    } catch (error) {
      console.log(error);
      res.status(500).send("Internal Server Error");
    }
  }
}

async function handleUpdateProduct(req, res) {
  try {
    const { productName, name, description, price, quantity, type } = req.body;
    const updateData = {};
    if (name) updateData.name = name;
    if (description) updateData.description = description;
    if (price) updateData.price = price;
    if (quantity) updateData.quantity = quantity;
    if (type) updateData.type = type;
    if (req.file) {
      updateData.imageUrl = `/uploads/${req.file.filename}`;
    }
    const product = await Product.findOneAndUpdate(
      {
        name: new RegExp(`^${productName}$`, "i"),
      },
      updateData,
      { new: true },
    );
    if (!product) {
      return res.status(404).send("Product not found");
    }
    res.redirect("/admin");
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  }
}

module.exports = { handleProduct, handleDeleteProduct, handleUpdateProduct };
