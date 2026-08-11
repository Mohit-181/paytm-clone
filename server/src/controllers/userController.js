const User = require("../models/User");

const searchUsers = async (req, res) => {
    try {
        const { query } = req.query;
        
        if(!query) {
            return res.status(400).json({
                message: "Search query is required"
            });
        }

        const users = await User.find({
            name: {
                $regex: query,
                $options: "i"
            },
            _id: {
                $ne: req.user.id
            }
        })
            .select("_id name email ")
            .limit(10)
            .lean();

        return res.status(200).json({
            users
        });

    } catch (error) {
        console.error("Error searchin users:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = { searchUsers };