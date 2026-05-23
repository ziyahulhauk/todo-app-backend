const express = require("express");

const router = express.Router();

const Todo = require("../models/Todo");

/* ================= GET TODOS ================= */

router.get("/", async (req, res) => {
  try {
    const todos = await Todo.find().sort({
      createdAt: -1,
    });

    res.json(todos);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

/* ================= CREATE TODO ================= */

router.post("/", async (req, res) => {
  try {
    const todo = new Todo({
      text: req.body.text,
      priority:
        req.body.priority || "Low",

      category:
        req.body.category || "General",
    });

    await todo.save();

    res.json(todo);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

/* ================= UPDATE TODO ================= */

router.put("/:id", async (req, res) => {
  try {
    const todo = await Todo.findById(
      req.params.id
    );

    if (!todo) {
      return res.status(404).json({
        message: "Todo not found",
      });
    }

    if (req.body.text !== undefined) {
      todo.text = req.body.text;
    }

    if (
      req.body.completed !== undefined
    ) {
      todo.completed =
        req.body.completed;
    }

    if (req.body.status) {
      todo.status = req.body.status;
    }

    if (req.body.priority) {
      todo.priority =
        req.body.priority;
    }

    if (req.body.category) {
      todo.category =
        req.body.category;
    }

   if (req.body.completed !== undefined) {
  todo.status = req.body.completed
    ? "done"
    : "todo";
}

    await todo.save();

    res.json(todo);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

/* ================= DELETE TODO ================= */

router.delete("/:id", async (req, res) => {
  try {
    await Todo.findByIdAndDelete(
      req.params.id
    );

    res.json({
      message: "Todo Deleted",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

module.exports = router;