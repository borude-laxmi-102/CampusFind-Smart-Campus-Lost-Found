
const User = require("../models/User");
const Item = require("../models/Item");

// Admin Dashboard Data
const getAdminDashboard = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalItems = await Item.countDocuments();
        const activeItems = await Item.countDocuments({ status: "active" });
        const resolvedItems = await Item.countDocuments({ status: "claimed" });

        const items = await Item.find()
            .populate("reportedBy", "fullName email")
            .sort({ createdAt: -1 });

        res.json({
            totalUsers,
            totalItems,
            activeItems,
            resolvedItems,
            items
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getAdminDashboard };
