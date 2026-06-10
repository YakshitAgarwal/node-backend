const User = require("../models/User");
const bcrypt = require("bcrypt");

async function handleSignup(req, res) {
  try {
    const { username, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, email, password: hashedPassword });
    await newUser.save();
    console.log(newUser);
    req.session.user = newUser._id;
    req.session.save((err) => {
      if (err) {
        console.log(err);
        return res.status(500).send("Session save failed");
      }

      res.redirect("/");
    });
    console.log(newUser.username);
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  }
}

module.exports = { handleSignup };
