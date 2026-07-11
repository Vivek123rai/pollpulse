const Poll = require("../models/Poll");

// @route POST /api/polls
const createPoll = async (req, res) => {
  try {
    const { question, options } = req.body;

    if (!question || !options || options.length < 2) {
      return res.status(400).json({ message: "Question and at least 2 options are required" });
    }

    const poll = await Poll.create({
      question,
      options: options.map((text) => ({ text, votes: 0 })),
      createdBy: req.user._id,
    });

    res.status(201).json(poll);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/polls
const getPolls = async (req, res) => {
  try {
    const polls = await Poll.find().sort({ createdAt: -1 }).populate("createdBy", "name");
    res.json(polls);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route GET /api/polls/:id
const getPollById = async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id).populate("createdBy", "name");
    if (!poll) return res.status(404).json({ message: "Poll not found" });
    res.json(poll);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route POST /api/polls/:id/vote
// body: { optionIndex }
const votePoll = async (req, res, io) => {
  try {
    const { optionIndex } = req.body;
    const poll = await Poll.findById(req.params.id);

    if (!poll) return res.status(404).json({ message: "Poll not found" });
    if (!poll.isActive) return res.status(400).json({ message: "This poll is closed" });

    if (poll.voters.includes(req.user._id)) {
      return res.status(400).json({ message: "You have already voted on this poll" });
    }

    if (optionIndex < 0 || optionIndex >= poll.options.length) {
      return res.status(400).json({ message: "Invalid option" });
    }

    poll.options[optionIndex].votes += 1;
    poll.voters.push(req.user._id);
    await poll.save();

    // Emit real-time update to everyone viewing this poll
    io.to(poll._id.toString()).emit("pollUpdated", poll);

    res.json(poll);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @route PATCH /api/polls/:id/close
const closePoll = async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.id);
    if (!poll) return res.status(404).json({ message: "Poll not found" });

    if (poll.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to close this poll" });
    }

    poll.isActive = false;
    await poll.save();
    res.json(poll);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createPoll, getPolls, getPollById, votePoll, closePoll };
