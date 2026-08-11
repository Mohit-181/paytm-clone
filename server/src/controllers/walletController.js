const Transaction = require("../models/Transaction");
const Wallet = require("../models/Wallet");
const mongoose = require("mongoose");

const getBalance = async (req, res) => {
  try {
    const userId = req.user.id;
    const wallet = await Wallet.findOne({ userId: userId });

    if (!wallet) {
      return res.status(404).json({ message: "Wallet not found" });
    }

    res.status(200).json({ balance: wallet.balance });
  } catch (error) {
    console.error("Error fetching wallet balance:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const transferMoney = async (req, res) => {

  let session;

  try {
    session = await mongoose.startSession();
    session.startTransaction();

    const senderId = req.user.id;

    const { receiverId, amount } = req.body;
    

    if (!receiverId || amount == null) {
      return res.status(400).json({ message: "Receiver ID and amount are required" });
    }

    const transferAmount = Number(amount);

    if (!Number.isFinite(transferAmount) || transferAmount <= 0) {
      return res.status(400).json({ message: "Amount must be greater than zero" });
    }

    if (senderId === receiverId) {
      return res.status(400).json({ message: "Cannot transfer money to yourself" });
    }

    const senderWallet = await Wallet.findOne({ userId: senderId }).session(session);

    if(!senderWallet) {
      return res.status(404).json({ message: "Sender wallet not found" });
    }

    const receiverWallet = await Wallet.findOne({ userId: receiverId }).session(session);

    if (!receiverWallet) {
      return res.status(404).json({ message: "Receiver wallet not found" });
    }

    if (senderWallet.balance < transferAmount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    senderWallet.balance -= transferAmount;
    await senderWallet.save({ session });
    receiverWallet.balance += transferAmount;
    await receiverWallet.save({ session });

    await Transaction.create(
      [
        {
          sender: senderId,
          receiver: receiverId,
          amount: transferAmount,
        },
      ],
      { session }
    );

    await session.commitTransaction();

    res.status(200).json({
      message: "Money transferred successfully"
    })

  } catch (error) {
    if(session) {
      await session.abortTransaction();
    }
    console.error("Error transferring money:", error);
    res.status(500).json({ message: "Internal server error" });
  } finally {
    if(session) {
      session.endSession();
    }
  }

};

const getTransactions = async (req, res) => {
  try {

    const userId = req.user.id;

    const transactions = await Transaction.find({
      $or: [
        { sender: userId },
        { receiver: userId }
      ]
    })
    .populate("sender", "name email")
    .populate("receiver", "name email")
    .sort({ createdAt: -1 })
    .lean();

    res.status(200).json({
      transactions
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal Server Error"
    });
  }
};

module.exports = { getBalance, transferMoney, getTransactions };