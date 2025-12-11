const router = require("express").Router();
const multer = require("multer");
const auth = require("../middleware/authMiddleware");
const sanitize = require("../middleware/sanitize");
const {
  getMemes,
  uploadMeme,
  addReaction,
} = require("../controllers/memesController");

const storage = multer.diskStorage({
  destination: "./uploads",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

// GET all memes
router.get("/", getMemes);

// POST upload meme
router.post("/", auth, upload.single("image"), sanitize, uploadMeme);

// POST reaction
router.post("/:memeId/reactions", auth, sanitize, addReaction);

module.exports = router;
