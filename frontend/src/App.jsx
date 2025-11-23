import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [status, setStatus] = useState('Checking backend...')
  const [backendUrl] = useState('http://localhost:8080')

  useEffect(() => {
    checkBackend()
  }, [])

  const checkBackend = async () => {
    try {
      const response = await fetch(`${backendUrl}/api/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      if (response.ok) {
        setStatus('✅ Backend is running!')
      } else {
        setStatus('⚠️ Backend responded but with error')
      }
    } catch (error) {
      setStatus('❌ Backend not reachable. Make sure it\'s running on port 8080')
    }
  }

  return (
    <div className="App">
      <header className="App-header">
        <h1>🐕 MullaiFarm</h1>
        <p>Multi-tenant Dog Breeding Platform</p>
        <div className="status">
          <h2>Backend Status:</h2>
          <p>{status}</p>
          <button onClick={checkBackend}>Refresh Status</button>
        </div>
        <div className="info">
          <p>Frontend running on: <code>http://localhost:3000</code></p>
          <p>Backend should be on: <code>{backendUrl}</code></p>
        </div>
      </header>
    </div>
  )
}

export default App

