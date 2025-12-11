const router = require("express").Router();
const sanitize = require("../middleware/sanitize");
const { register, login } = require("../controllers/authController");

router.post("/register", sanitize, register);
router.post("/login", sanitize, login);

module.exports = router;
