const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const { getBalance, transferMoney, getTransactions } = require("../controllers/walletController");

router.get("/balance", authMiddleware, getBalance);
router.post("/transfer", authMiddleware, transferMoney);
router.get("/transactions", authMiddleware, getTransactions);


module.exports = router;