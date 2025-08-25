"use client"

import { useEffect, useState } from "react"
import "../styles/Pages.css"
import { useAuth } from "../context/AuthContext"

const API_BASE_URL = "https://oys25.pythonanywhere.com"

function Transactions() {
  const { secureFetch } = useAuth()
  const [transactions, setTransactions] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("all")

  useEffect(() => {
    fetchTransactions()
  }, [])

  const fetchTransactions = async () => {
    try {
      const data = await secureFetch(`${API_BASE_URL}/api/core/transactions/`)
      if (!data) throw new Error("Failed to fetch transactions")
      setTransactions(data)
    } catch (err) {
      console.error("Failed to fetch transactions:", err)
    }
  }

  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
      transaction.id?.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.student_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transaction.payment_type?.toLowerCase().includes(searchTerm.toLowerCase())

    if (activeTab === "all") return matchesSearch
    return matchesSearch && transaction.status === activeTab
  })

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="header-left">
          <h1>Transactions</h1>
          <p>View and manage all payment transactions in the system.</p>
        </div>
        <div className="header-right">
          <button className="primary-btn"><span>📥</span> Export</button>
        </div>
      </div>

      <div className="search-filter-container">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search transactions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button>🔍</button>
        </div>
      </div>

      <div className="tabs-container">
        <div className="tabs">
          {["all", "completed", "pending", "failed"].map((status) => (
            <button
              key={status}
              className={activeTab === status ? "active" : ""}
              onClick={() => setActiveTab(status)}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Transaction ID</th>
              <th>Student</th>
              <th>Type</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Method</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.map((tx) => (
              <tr key={tx.id}>
                <td>TR-{tx.id}</td>
                <td>
                  <div className="student-cell">
                    <div>{tx.student_name}</div>
                    <div className="student-id">{tx.student_id}</div>
                  </div>
                </td>
                <td>{tx.payment_type}</td>
                <td>GH₵ {parseFloat(tx.amount).toFixed(2)}</td>
                <td>{tx.date}</td>
                <td>{tx.method}</td>
                <td>
                  <span className={`status-badge ${tx.status.toLowerCase()}`}>
                    {tx.status}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button className="action-btn view">👁️</button>
                    <button className="action-btn receipt">🧾</button>
                    {tx.status === "pending" && (
                      <button className="action-btn refresh">🔄</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filteredTransactions.length === 0 && (
          <div className="no-results">No transactions found.</div>
        )}
      </div>
    </div>
  )
}

export default Transactions
