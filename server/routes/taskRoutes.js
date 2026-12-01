const express = require("express");
const Task = require("../models/Task");
const requireAuth = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

// List only the signed-in user's tasks
router.get("/", async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch {
    res.status(500).json({ error: "Could not load tasks." });
  }
});

// Create a task for the signed-in user
router.post("/", async (req, res) => {
  try {
    const title = String(req.body.title || "").trim();
    const description = String(req.body.description || "").trim();

    if (!title) {
      return res.status(400).json({ error: "A task title is required." });
    }

    const task = await Task.create({
      title,
      description,
      user: req.userId,
    });

    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update a task owned by the signed-in user
router.put("/:id", async (req, res) => {
  try {
    const updates = {};

    if (Object.hasOwn(req.body, "title")) {
      if (typeof req.body.title !== "string" || !req.body.title.trim()) {
        return res.status(400).json({ error: "Task title cannot be empty." });
      }
      updates.title = req.body.title.trim();
    }

    if (Object.hasOwn(req.body, "description")) {
      if (typeof req.body.description !== "string") {
        return res.status(400).json({ error: "Description must be text." });
      }
      updates.description = req.body.description.trim();
    }

    if (Object.hasOwn(req.body, "completed")) {
      if (typeof req.body.completed !== "boolean") {
        return res.status(400).json({ error: "Completed must be true or false." });
      }
      updates.completed = req.body.completed;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "Provide a field to update." });
    }

    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ error: "Task not found." });
    }

    res.json(task);
  } catch (error) {
    res.status(400).json({ error: "Invalid task ID or task data." });
  }
});

// Delete a task owned by the signed-in user
router.delete("/:id", async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!task) {
      return res.status(404).json({ error: "Task not found." });
    }

    res.json({ message: "Task deleted.", task });
  } catch {
    res.status(400).json({ error: "Invalid task ID." });
  }
});

module.exports = router;