const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Product = require("../models/Product");
const { handleSignup } = require("../controllers/signup");
const { handleSignin } = require("../controllers/signin");
const {
  handleProduct,
  handleDeleteProduct,
  handleUpdateProduct,
} = require("../controllers/product");
const { handleCart } = require("../controllers/cart");
const upload = require("../config/multer");

router.get("/", async (req, res) => {
  let user = null;
  if (req.session.user) {
    user = await User.findById(req.session.user);
  }
  try {
    const products = await Product.find();
    res.render("home", { user, products });
  } catch (error) {
    console.log(error);
  }
});

router.get("/about", (req, res) => {
  res.render("about");
});

router.get("/signup", async (req, res) => {
  res.render("signup");
});

router.post("/signup", async (req, res) => {
  await handleSignup(req, res);
});

router.get("/signin", (req, res) => {
  res.render("signin");
});

router.post("/signin", async (req, res) => {
  await handleSignin(req, res);
});

router.get("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.log(err);
      return res.status(500).send("Internal Server Error");
    }
    res.redirect("/");
  });
});

router.get("/profile", async (req, res) => {
  let user = await User.findById(req.session.user);
  if (!user) {
    return res.redirect("/signin");
  } else {
    return res.render("profile", { user });
  }
});

router.get("/profile/update", async (req, res) => {
  let user = await User.findById(req.session.user);
  if (!user) {
    return res.redirect("/signin");
  } else {
    return res.render("updateprofile", { user });
  }
});

router.post("/profile/update", async (req, res) => {
  let user = await User.findById(req.session.user);
  if (!user) {
    return res.redirect("/signin");
  } else {
    try {
      const { username, email, password } = req.body;
      const updatedData = {};

      if (username) updatedData.username = username;
      if (email) updatedData.email = email;
      if (password) updatedData.password = password;

      const user = await User.findOneAndUpdate(
        User.findById(req.session.user),
        updatedData,
        {
          new: true,
        },
      );
      if (!user) {
        return res.status(404).send("User not found");
      }
      res.redirect("/profile");
    } catch (error) {
      console.log(error);
      res.status(500).send("Internal Server Error");
    }
  }
});

router.get("/admin", async (req, res) => {
  let user = await User.findById(req.session.user);
  if (!user || user.username !== "admin") {
    return res.status(403).send("Access denied");
  } else {
    return res.render("admin", { user });
  }
});

router.get("/admin/product", async (req, res) => {
  let user = await User.findById(req.session.user);
  if (!user || user.username !== "admin") {
    return res.status(403).send("Access denied");
  } else {
    return res.render("addproduct", { user });
  }
});

router.post("/admin/product", upload.single("image"), async (req, res) => {
  await handleProduct(req, res);
});

router.get("/product/:id", async (req, res) => {
  const productId = req.params.id;
  try {
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).send("Product not found");
    }
    res.render("product", { product });
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  }
});

router.get("/cart", async (req, res) => {
  const user = await User.findById(req.session.user).populate("cart.productId");
  if (!user) {
    return res.redirect("/signin");
  } else {
    return res.render("cart", { user });
  }
});

router.post("/cart", async (req, res) => {
  await handleCart(req, res);
});

router.get("/admin/delete", async (req, res) => {
  const user = await User.findById(req.session.user);
  if (!user || user.username !== "admin") {
    return res.status(403).send("Access denied");
  } else {
    const products = await Product.find();
    return res.render("deleteproduct", { user, products });
  }
});

router.post("/admin/delete", async (req, res) => {
  await handleDeleteProduct(req, res);
});

router.get("/admin/update", async (req, res) => {
  const user = await User.findById(req.session.user);
  if (!user || user.username !== "admin") {
    return res.status(403).send("Access denied");
  } else {
    const products = await Product.find();
    return res.render("updateproduct", { user, products });
  }
});

router.post("/admin/update", upload.single("image"), async (req, res) => {
  await handleUpdateProduct(req, res);
});

router.get("/products/filter", async (req, res) => {
  const { type, price } = req.query;
  const filter = {};

  // Type filter
  if (type) {
    filter.type = {
      $in: Array.isArray(type) ? type : [type],
    };
  }

  // Price filter
  if (price) {
    const prices = Array.isArray(price) ? price : [price];
    filter.$or = [];
    prices.forEach((range) => {
      if (range === "0-1000") {
        filter.$or.push({
          price: { $gte: 0, $lte: 1000 },
        });
      }
      if (range === "1000-5000") {
        filter.$or.push({
          price: { $gte: 1000, $lte: 5000 },
        });
      }
      if (range === "5000-10000") {
        filter.$or.push({
          price: { $gte: 5000, $lte: 10000 },
        });
      }
      if (range === "10000+") {
        filter.$or.push({
          price: { $gte: 10000 },
        });
      }
    });
  }
  const products = await Product.find(filter);
  res.render("home", { products });
});

router.get("/search", async (req, res) => {
  const searchTerm = req.query.search;
  console.log(searchTerm);
  const products = await Product.find({
    name: {
      $regex: searchTerm,
      $options: "i",
    },
  });
  res.render("home", { products });
});

module.exports = router;
