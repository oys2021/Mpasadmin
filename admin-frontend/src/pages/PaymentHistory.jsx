"use client"

"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../context/AuthContext" 
import "../styles/Pages.css"


function PaymentHistory() {
  const [searchTerm, setSearchTerm] = useState("")
  const [dateRange, setDateRange] = useState("all")
  const [paymentHistory, setPaymentHistory] = useState([])
const [paymentDetails, setPaymentDetails] = useState([])

const { secureFetch } = useAuth()

useEffect(() => {
  fetchPaymentData()
}, [])

const fetchPaymentData = async () => {
  try {
    const history = await secureFetch("https://oys25.pythonanywhere.com/api/core/history/")
    console.log("Fetched history:", history)  // ⬅️ Add this
    setPaymentHistory(Array.isArray(history) ? history : [])
  } catch (error) {
    console.error("Error fetching payment history:", error)
    setPaymentHistory([])
  }
}



  // // Mock payment history data
  // const paymentHistory = [
  //   {
  //     id: "PH-2025-001",
  //     academicYear: "2024/2025",
  //     semester: "First Semester",
  //     totalAmount: 458623.0,
  //     paidAmount: 325450.0,
  //     pendingAmount: 98750.0,
  //     startDate: "2024-09-01",
  //     endDate: "2024-12-15",
  //     status: "active",
  //   },
  //   {
  //     id: "PH-2024-002",
  //     academicYear: "2023/2024",
  //     semester: "Second Semester",
  //     totalAmount: 412580.0,
  //     paidAmount: 412580.0,
  //     pendingAmount: 0.0,
  //     startDate: "2024-01-15",
  //     endDate: "2024-05-30",
  //     status: "completed",
  //   },
  //   {
  //     id: "PH-2024-001",
  //     academicYear: "2023/2024",
  //     semester: "First Semester",
  //     totalAmount: 398750.0,
  //     paidAmount: 398750.0,
  //     pendingAmount: 0.0,
  //     startDate: "2023-09-01",
  //     endDate: "2023-12-15",
  //     status: "completed",
  //   },
  //   {
  //     id: "PH-2023-002",
  //     academicYear: "2022/2023",
  //     semester: "Second Semester",
  //     totalAmount: 375420.0,
  //     paidAmount: 375420.0,
  //     pendingAmount: 0.0,
  //     startDate: "2023-01-15",
  //     endDate: "2023-05-30",
  //     status: "completed",
  //   },
  //   {
  //     id: "PH-2023-001",
  //     academicYear: "2022/2023",
  //     semester: "First Semester",
  //     totalAmount: 362180.0,
  //     paidAmount: 362180.0,
  //     pendingAmount: 0.0,
  //     startDate: "2022-09-01",
  //     endDate: "2022-12-15",
  //     status: "completed",
  //   },
  // ]

 const filteredPaymentHistory = paymentHistory.filter((payment) => {
  const id = (payment.id || "").toString().toLowerCase();
  const transaction = (payment.transaction || "").toString().toLowerCase();
  const student = (payment.student || "").toString().toLowerCase();
  const search = searchTerm.toLowerCase();

  return id.includes(search) || transaction.includes(search) || student.includes(search);
});


  return (
    <div className="page-container">
      <div className="page-header">
        <div className="header-left">
          <h1>Payment History</h1>
          <p>View and analyze historical payment data and trends.</p>
        </div>
        <div className="header-right">
          <button className="primary-btn">
            <span>📥</span> Export Report
          </button>
        </div>
      </div>

      <div className="search-filter-container">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search payment history..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button>🔍</button>
        </div>
        {/* <div className="filter-options">
          <select value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
            <option value="all">All Academic Years</option>
            <option value="current">Current Academic Year</option>
            <option value="past">Past Academic Years</option>
          </select>
        </div> */}
      </div>

      <div className="stats-container">
        
        

  
      </div>

      <div className="section-header">
        <h2>Academic Year Payment History</h2>
      </div>

      <div className="table-container">
        <table>
        <thead>
  <tr>
    <th>ID</th>
    <th>Amount (GH₵)</th>
    <th>Date Paid</th>
    <th>Transaction ID</th>
    <th>Full Name</th>
    <th>Student ID</th>
    <th>Program</th>
    <th>Level</th>
    <th>Status</th>
  </tr>
</thead>

<tbody>
  {paymentHistory.length === 0 ? (
    <tr>
      <td colSpan="9" style={{ textAlign: "center" }}>
        No payment history available.
      </td>
    </tr>
  ) : (
    paymentHistory.map((payment) => (
      <tr key={payment.id}>
        <td>{payment.id}</td>
        <td>GH₵ {parseFloat(payment.amount).toFixed(2)}</td>
        <td>{new Date(payment.date_paid).toLocaleString()}</td>
        <td>TR-{payment.transaction}</td>
        <td>{payment.student?.full_name}</td>
        <td>{payment.student?.student_id}</td>
        <td>{payment.student?.student_profile?.program}</td>
        <td>{payment.student?.student_profile?.level}</td>
        <td>{payment.student?.student_profile?.status}</td>
      </tr>
    ))
  )}
</tbody>


        </table>
      </div>

     

      <div className="charts-container">
       

      </div>
    </div>
  )
}

// Chart Components
function BarChart() {
  return (
    <div className="bar-chart-placeholder">
      {/* In a real implementation, you would use a library like Chart.js or Recharts */}
      <div className="chart-bars">
        <div className="chart-bar" style={{ height: "60%" }}>
          <span>Sep</span>
        </div>
        <div className="chart-bar" style={{ height: "80%" }}>
          <span>Oct</span>
        </div>
        <div className="chart-bar" style={{ height: "65%" }}>
          <span>Nov</span>
        </div>
        <div className="chart-bar" style={{ height: "90%" }}>
          <span>Dec</span>
        </div>
        <div className="chart-bar" style={{ height: "50%" }}>
          <span>Jan</span>
        </div>
        <div className="chart-bar" style={{ height: "70%" }}>
          <span>Feb</span>
        </div>
        <div className="chart-bar" style={{ height: "55%" }}>
          <span>Mar</span>
        </div>
        <div className="chart-bar" style={{ height: "85%" }}>
          <span>Apr</span>
        </div>
      </div>
    </div>
  )
}

function PieChart() {
  return (
    <div className="pie-chart-placeholder">
      {/* In a real implementation, you would use a library like Chart.js or Recharts */}
      <div className="pie-chart">
        <div className="pie-segment" style={{ "--percentage": "71%", "--color": "#0B2447" }}></div>
        <div className="pie-segment" style={{ "--percentage": "22%", "--color": "#FFCC00" }}></div>
        <div className="pie-segment" style={{ "--percentage": "7%", "--color": "#19A7CE" }}></div>
      </div>
      <div className="pie-legend">
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: "#0B2447" }}></span>
          <span>Tuition Fees (71%)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: "#FFCC00" }}></span>
          <span>Hostel Fees (22%)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: "#19A7CE" }}></span>
          <span>Other Fees (7%)</span>
        </div>
      </div>
    </div>
  )
}

export default PaymentHistory
