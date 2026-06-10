const User = require("../models/User");
const bcrypt = require("bcrypt");

async function handleSignin(req, res) {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).send("Invalid username or password");
    }
    req.session.user = user._id;
    req.session.save((err) => {
      if (err) {
        console.log(err);
        return res.status(500).send("Session save failed");
      }

      res.redirect("/");
    });
    console.log(user.username);
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  }
}

module.exports = { handleSignin };
