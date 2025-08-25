import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { useState, useEffect } from "react"
import "./App.css"
import Dashboard from "./components/Dashboard"
import Students from "./pages/Students"
import Admins from "./pages/Admins"
import Transactions from "./pages/Transactions"
import PaymentHistory from "./pages/PaymentHistory"
import Login from "./Login"
import { useAuth } from "./context/AuthContext"


 const API_BASE_URL ="https://oys25.pythonanywhere.com"
function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      
      <Route path="/" element={<Dashboard />}>
        <Route index element={<DashboardHome />} />
        <Route path="students" element={<Students />} />
        <Route path="admins" element={<Admins />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="payment-history" element={<PaymentHistory />} />
      </Route>

      <Route path="*" element={<div>Page not found</div>} />
    </Routes>
  );
}


function DashboardHome() {
  const { secureFetch } = useAuth() 
  const [dashboardStats, setDashboardStats] = useState({
  total_students: 0,
  total_admins: 0,
  total_amount_paid: 0,
  total_active_users: 0
})

// const [students, setStudents] = useState([])
const [recentTransactions, setRecentTransactions] = useState([])

// const fetchRecentTransactions = async () => {
//   try {
//     const response = await fetchWithTokenRefresh(`${API_BASE_URL}/api/core/transactions/recent/`)
//     if (!response.ok) throw new Error("Failed to fetch recent transactions")
//     const data = await response.json()
//     setRecentTransactions(data)
//   } catch (err) {
//     console.error("Error fetching transactions:", err)
//   }
// }

const fetchRecentTransactions = async () => {
  try {
    const data = await secureFetch(`${API_BASE_URL}/api/core/transactions/recent/`)
    if (!data) throw new Error("Failed to fetch recent transactions")
    setRecentTransactions(data)
  } catch (err) {
    console.error("Error fetching transactions:", err)
  }
}

const fetchDashboardStats = async () => {
  try {
    const data = await secureFetch(`${API_BASE_URL}/api/users/dashboard/stats/`)
    if (!data) throw new Error("Failed to fetch dashboard stats")
    setDashboardStats(data)
  } catch (err) {
    console.error("Error fetching dashboard stats:", err)
  }
}



const [studentStats, setStudentStats] = useState({
    total_students: 0,
    total_active_students: 0,
    new_students_this_month: 0,
    total_inactive_students:0
  })

useEffect(() => {
  const fetchData = async () => {
    await fetchStudentStats()
    await fetchDashboardStats()
    await fetchRecentTransactions()
  }
  fetchData()
}, [])



  const fetchWithTokenRefresh = async (url, options = {}) => {
    let token = localStorage.getItem("accessToken")
    let response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
        ...options.headers
      }
    })

    if (response.status === 401) {
      const newToken = await refreshAccessToken()
      if (newToken) {
        token = newToken
        response = await fetch(url, {
          ...options,
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${newToken}`,
            ...options.headers
          }
        })
      }
    }

    return response
  }

   const fetchStudentStats = async () => {
    try {
      const response = await fetchWithTokenRefresh(`${API_BASE_URL}/api/users/student-stats/`)
      
      if (!response.ok) throw new Error("Failed to fetch student stats")
      
      const data = await response.json()
      setStudentStats(data)
    } catch (err) {
      console.error("Error fetching student stats:", err)
    }
  }

  return (
    <div className="dashboard-home">
      <div className="page-header">
        <h1>Dashboard Overview</h1>
        <p>Welcome to the GCTU Mobile Payment Application System dashboard.</p>
      </div>

     <div className="stats-container">
  <div className="stat-card">
    <div className="stat-header">
      <h3>Total Students</h3>
      <span className="icon">👥</span>
    </div>
    <div className="stat-value">{dashboardStats.total_students}</div>
    <div className="stat-footer">+12% from last month</div>
  </div>

  <div className="stat-card">
    <div className="stat-header">
      <h3>Total Admins</h3>
      <span className="icon">🧑‍💼</span>
    </div>
    <div className="stat-value">{dashboardStats.total_admins}</div>
    <div className="stat-footer">+8% from last month</div>
  </div>

  <div className="stat-card">
    <div className="stat-header">
      <h3>Total Payments</h3>
      <span className="icon">💰</span>
    </div>
    <div className="stat-value">GH₵ {parseFloat(dashboardStats.total_amount_paid).toFixed(2)}</div>
    <div className="stat-footer">+20.1% from last month</div>
  </div>

  <div className="stat-card">
    <div className="stat-header">
      <h3>Active Users</h3>
      <span className="icon">👤</span>
    </div>
    <div className="stat-value">{dashboardStats.total_active_users}</div>
    <div className="stat-footer">Live active count</div>
  </div>
</div>


      <div className="charts-container">
        {/* <div className="chart-card">
          <div className="chart-header">
            <h2>Payment Overview</h2>
            <p>Monthly payment trends for the current academic year</p>
          </div>
          <div className="chart-body">
            <BarChart />
          </div>
        </div> */}

        {/* <div className="chart-card">
          <div className="chart-header">
            <h2>Payment Methods</h2>
            <p>Distribution of payment methods</p>
          </div>
          <div className="chart-body">
            <PieChart />
          </div>
        </div> */}
      </div>

      <div className="recent-transactions">
        <div className="section-header">
          <h2>Recent Transactions</h2>
          <button className="view-all-btn">View All</button>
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
                <th>Status</th>
              </tr>
            </thead>
           <tbody>
  {recentTransactions.map((tx) => (
    <tr key={tx.id}>
      <td>TR-{tx.id}</td>
      <td>
        <div className="student-cell">
          <div>{tx.student_name}</div>
          <div className="student-id">{tx.student_id}</div>
        </div>
      </td>
      <td>{tx.payment_type.charAt(0).toUpperCase() + tx.payment_type.slice(1)} Fee</td>
      <td>GH₵ {parseFloat(tx.amount).toFixed(2)}</td>
      <td>{tx.date}</td>
      <td>
        <span className={`status-badge ${tx.status.toLowerCase()}`}>{tx.status}</span>
      </td>
    </tr>
  ))}
</tbody>

          </table>
        </div>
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
          <span>Jan</span>
        </div>
        <div className="chart-bar" style={{ height: "80%" }}>
          <span>Feb</span>
        </div>
        <div className="chart-bar" style={{ height: "65%" }}>
          <span>Mar</span>
        </div>
        <div className="chart-bar" style={{ height: "90%" }}>
          <span>Apr</span>
        </div>
        <div className="chart-bar" style={{ height: "50%" }}>
          <span>May</span>
        </div>
        <div className="chart-bar" style={{ height: "70%" }}>
          <span>Jun</span>
        </div>
        <div className="chart-bar" style={{ height: "55%" }}>
          <span>Jul</span>
        </div>
        <div className="chart-bar" style={{ height: "85%" }}>
          <span>Aug</span>
        </div>
        <div className="chart-bar" style={{ height: "75%" }}>
          <span>Sep</span>
        </div>
        <div className="chart-bar" style={{ height: "45%" }}>
          <span>Oct</span>
        </div>
        <div className="chart-bar" style={{ height: "50%" }}>
          <span>Nov</span>
        </div>
        <div className="chart-bar" style={{ height: "60%" }}>
          <span>Dec</span>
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
        <div className="pie-segment" style={{ "--percentage": "65%", "--color": "#0B2447" }}></div>
        <div className="pie-segment" style={{ "--percentage": "25%", "--color": "#FFCC00" }}></div>
        <div className="pie-segment" style={{ "--percentage": "10%", "--color": "#19A7CE" }}></div>
      </div>
      <div className="pie-legend">
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: "#0B2447" }}></span>
          <span>Mobile Money (65%)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: "#FFCC00" }}></span>
          <span>Bank Transfer (25%)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color" style={{ backgroundColor: "#19A7CE" }}></span>
          <span>Credit Card (10%)</span>
        </div>
      </div>
    </div>
  )
}

export default App
