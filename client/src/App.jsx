import { useEffect, useState } from "react";

const API_URL = "http://localhost:3000/api/v1";

function App() {
  const [loggedIn, setLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  const [showSignup, setShowSignup] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const [balance, setBalance] = useState(null);
  const [transactions, setTransactions] = useState([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [receiverId, setReceiverId] = useState("");
  const [receiverName, setReceiverName] = useState("");

  const [amount, setAmount] = useState("");
  const [transferMessage, setTransferMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // -------------------------
  // BALANCE
  // -------------------------
  const fetchBalance = async () => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        `${API_URL}/wallet/balance`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error(data);
        return;
      }

      setBalance(data.balance);
    } catch (error) {
      console.error("Balance error:", error);
    }
  };

  // -------------------------
  // TRANSACTIONS
  // -------------------------
  const fetchTransactions = async () => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        `${API_URL}/wallet/transactions`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error(data);
        return;
      }

      setTransactions(data.transactions);
    } catch (error) {
      console.error("Transaction error:", error);
    }
  };

  // -------------------------
  // SEARCH USERS
  // -------------------------
  const searchUsers = async (query) => {
    if (!query.trim()) {
      setUsers([]);
      return;
    }

    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        `${API_URL}/users/search?query=${encodeURIComponent(query)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error(data);
        return;
      }

      setUsers(data.users);
    } catch (error) {
      console.error("Search error:", error);
    }
  };

  // -------------------------
  // LOGIN
  // -------------------------
  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Login failed");
        return;
      }

      localStorage.setItem("token", data.token);

      if (data.userId) {
        localStorage.setItem("userId", data.userId);
      }

      setLoggedIn(true);

    } catch (error) {
      console.error("Login error:", error);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // -------------------------
  // SIGNUP
  // -------------------------
  const handleSignup = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/auth/signup`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Signup failed");
        return;
      }

      alert("Account created successfully!");

      // Go back to login
      setShowSignup(false);

      setName("");
      setEmail("");
      setPassword("");

    } catch (error) {
      console.error("Signup error:", error);
      alert("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // -------------------------
  // TRANSFER
  // -------------------------
  const handleTransfer = async (e) => {
    e.preventDefault();

    if (!receiverId) {
      setTransferMessage("Please select a receiver");
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setTransferMessage("Enter a valid amount");
      return;
    }

    const token = localStorage.getItem("token");

    try {
      setLoading(true);
      setTransferMessage("");

      const response = await fetch(
        `${API_URL}/wallet/transfer`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            receiverId,
            amount: Number(amount),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setTransferMessage(
          data.message || "Transfer failed"
        );
        return;
      }

      setTransferMessage(
        "Money transferred successfully!"
      );

      setAmount("");
      setReceiverId("");
      setReceiverName("");
      setSearchQuery("");
      setUsers([]);

      await fetchBalance();
      await fetchTransactions();

    } catch (error) {
      console.error("Transfer error:", error);
      setTransferMessage("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // -------------------------
  // LOGOUT
  // -------------------------
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");

    setLoggedIn(false);
    setBalance(null);
    setTransactions([]);
  };

  // -------------------------
  // LOAD DASHBOARD
  // -------------------------
  useEffect(() => {
    if (loggedIn) {
      fetchBalance();
      fetchTransactions();
    }
  }, [loggedIn]);

  // =====================================================
  // DASHBOARD
  // =====================================================

  if (loggedIn) {
    const currentUserId =
      localStorage.getItem("userId");

    return (
      <div className="dashboard">

        <header className="dashboard-header">
          <div>
            <h1>Paytm Clone</h1>
            <p>Your digital wallet</p>
          </div>

          <button onClick={handleLogout}>
            Logout
          </button>
        </header>

        {/* BALANCE */}

        <div className="balance-card">
          <p>Your Balance</p>

          <h2>
            ₹{balance === null
              ? "Loading..."
              : balance}
          </h2>

          <button onClick={fetchBalance}>
            Refresh Balance
          </button>
        </div>

        {/* SEND MONEY */}

        <div className="card">

          <h2>Send Money</h2>

          <input
            type="text"
            placeholder="Search user..."
            value={searchQuery}
            onChange={(e) => {
              const value = e.target.value;

              setSearchQuery(value);
              setReceiverName("");
              setReceiverId("");

              searchUsers(value);
            }}
          />

          {/* SEARCH RESULTS */}

          {users.length > 0 && (
            <div className="user-results">

              {users.map((user) => (
                <div
                  key={user._id}
                  className="user-result"
                  onClick={() => {
                    setReceiverId(
                      user._id
                    );

                    setReceiverName(
                      user.name
                    );

                    setSearchQuery(
                      user.name
                    );

                    setUsers([]);
                  }}
                >
                  <strong>
                    {user.name}
                  </strong>

                  <span>
                    {user.email}
                  </span>
                </div>
              ))}

            </div>
          )}

          {receiverName && (
            <div className="selected-user">
              Sending to{" "}
              <strong>
                {receiverName}
              </strong>
            </div>
          )}

          <input
            type="number"
            placeholder="Amount"
            value={amount}
            onChange={(e) =>
              setAmount(e.target.value)
            }
          />

          <button
            onClick={handleTransfer}
            disabled={loading}
          >
            {loading
              ? "Processing..."
              : "Send Money"}
          </button>

          {transferMessage && (
            <p className="transfer-message">
              {transferMessage}
            </p>
          )}

        </div>

        {/* TRANSACTIONS */}

        <div className="card">

          <div className="transaction-header">
            <h2>Recent Transactions</h2>

            <button
              onClick={fetchTransactions}
            >
              Refresh
            </button>
          </div>

          {transactions.length === 0 ? (
            <p>No transactions yet.</p>
          ) : (
            <div className="transaction-list">

              {transactions.map(
                (transaction) => {

                  const senderId =
                    transaction
                      .sender?._id;

                  const isSender =
                    currentUserId &&
                    senderId ===
                    currentUserId;

                  const otherUser =
                    isSender
                      ? transaction.receiver
                      : transaction.sender;

                  return (
                    <div
                      className="transaction"
                      key={
                        transaction._id
                      }
                    >
                      <div>
                        <strong>
                          {otherUser?.name ||
                            "Unknown User"}
                        </strong>

                        <p>
                          {isSender
                            ? "Sent"
                            : "Received"}
                        </p>
                      </div>

                      <strong>
                        {isSender
                          ? "-"
                          : "+"}
                        ₹
                        {
                          transaction.amount
                        }
                      </strong>
                    </div>
                  );
                }
              )}

            </div>
          )}

        </div>

      </div>
    );
  }

  // =====================================================
  // SIGNUP
  // =====================================================

  if (showSignup) {
    return (
      <div className="login-container">

        <form
          className="login-card"
          onSubmit={handleSignup}
        >
          <h1>Create Account</h1>

          <p>
            Create your Paytm Clone wallet
          </p>

          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
            required
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            required
          />

          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Creating..."
              : "Create Account"}
          </button>

          <p>
            Already have an account?
          </p>

          <button
            type="button"
            onClick={() => {
              setShowSignup(false);
              setName("");
              setEmail("");
              setPassword("");
            }}
          >
            Back to Login
          </button>

        </form>

      </div>
    );
  }

  // =====================================================
  // LOGIN
  // =====================================================

  return (
    <div className="login-container">

      <form
        className="login-card"
        onSubmit={handleLogin}
      >
        <h1>Paytm Clone</h1>

        <p>Login to your wallet</p>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          required
        />

        <button
          type="submit"
          disabled={loading}
        >
          {loading
            ? "Logging in..."
            : "Login"}
        </button>

        <p>Don't have an account?</p>

        <button
          type="button"
          onClick={() => {
            setShowSignup(true);
            setEmail("");
            setPassword("");
          }}
        >
          Create Account
        </button>

      </form>

    </div>
  );
}

export default App;