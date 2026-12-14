
const Item = require("../models/Item");

// Add Item
const addItem = async (req, res) => {
    try {
        const { title, description, category, type, location, image } = req.body;

        const newItem = await Item.create({
            title,
            description,
            category,
            type,
            location,
            image,
            reportedBy: req.user.id
        });

        res.status(201).json({
            message: "Item added successfully!",
            item: newItem
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get All Items
const getItems = async (req, res) => {
    try {
        const items = await Item.find()
            .populate("reportedBy", "fullName email")
            .sort({ createdAt: -1 });

        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get My Items
const getMyItems = async (req, res) => {
    try {
        const items = await Item.find({
            reportedBy: req.user.id
        }).sort({ createdAt: -1 });

        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Search Items
const searchItems = async (req, res) => {
    try {
        const { keyword, type, category } = req.query;
        let filter = {};

        if (keyword) {
            filter.title = { $regex: keyword, $options: "i" };
        }

        if (type) filter.type = type;
        if (category) filter.category = category;

        const items = await Item.find(filter)
            .populate("reportedBy", "fullName email")
            .sort({ createdAt: -1 });

        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Single Item
const getSingleItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({ message: "Item not found" });
        }

        res.json(item);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Claim Item
const claimItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (item.reportedBy.toString() === req.user.id) {
            return res.status(403).json({
                message: "You cannot claim your own reported item."
            });
        }

        if (item.status === "claimed") {
            return res.status(400).json({
                message: "This item has already been claimed."
            });
        }

        item.status = "claimed";
        await item.save();

        res.json({
            message: "Item claimed successfully!",
            item
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update Item
const updateItem = async (req, res) => {
    try {
        const item = await Item.findOneAndUpdate(
            { _id: req.params.id, reportedBy: req.user.id },
            req.body,
            { new: true, runValidators: true }
        );

        if (!item) {
            return res.status(404).json({
                message: "Item not found or unauthorized"
            });
        }

        res.json({ message: "Item updated successfully!", item });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete Item
const deleteItem = async (req, res) => {
    try {
        const item = await Item.findOneAndDelete({
            _id: req.params.id,
            reportedBy: req.user.id
        });

        if (!item) {
            return res.status(404).json({
                message: "Item not found or unauthorized"
            });
        }

        res.json({ message: "Item deleted successfully!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    addItem,
    getItems,
    getMyItems,
    searchItems,
    getSingleItem,
    claimItem,
    updateItem,
    deleteItem
};
