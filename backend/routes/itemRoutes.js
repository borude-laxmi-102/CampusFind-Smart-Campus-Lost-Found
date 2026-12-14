
const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    addItem,
    getItems,
    getMyItems,
    searchItems,
    getSingleItem,
    claimItem,
    updateItem,
    deleteItem
} = require("../controllers/itemController");

router.post("/", protect, addItem);

router.get("/", getItems);

router.get("/search", searchItems);

router.get("/my", protect, getMyItems);

router.patch("/:id/claim", protect, claimItem);

router.get("/:id", getSingleItem);

router.put("/:id", protect, updateItem);

router.delete("/:id", protect, deleteItem);

module.exports = router;
