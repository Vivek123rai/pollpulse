const express = require("express");
const { protect } = require("../middleware/auth");
const {
  createPoll,
  getPolls,
  getPollById,
  votePoll,
  closePoll,
} = require("../controllers/pollController");

// This function receives io so vote route can emit real-time events
module.exports = (io) => {
  const router = express.Router();

  router.route("/").get(getPolls).post(protect, createPoll);
  router.route("/:id").get(getPollById);
  router.route("/:id/vote").post(protect, (req, res) => votePoll(req, res, io));
  router.route("/:id/close").patch(protect, closePoll);

  return router;
};
