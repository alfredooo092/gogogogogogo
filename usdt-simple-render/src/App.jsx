import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [user, setUser] = useState(null)
  const [wallets, setWallets] = useState([])
  const [currentPage, setCurrentPage] = useState('login')
  const [loading, setLoading] = useState(false)

  // Login
  const handleLogin = (e) => {
    e.preventDefault()
    const username = e.target.username.value
    const password = e.target.password.value
    
    if (username === 'admin' && password === '123456') {
      setUser({ username })
      setCurrentPage('dashboard')
    } else {
      alert('Credenciais inválidas')
    }
  }

  // Logout
  const handleLogout = () => {
    setUser(null)
    setCurrentPage('login')
  }

  // Adicionar carteira
  const addWallet = async (nickname, address) => {
    setLoading(true)
    try {
      // Simular busca de saldo via API Tron
      const response = await fetch(`https://apilist.tronscanapi.com/api/account?address=${address}`)
      const data = await response.json()
      
      const balance = data.balance || 0
      const newWallet = {
        id: Date.now(),
        nickname,
        address,
        balance: (balance / 1000000).toFixed(2), // Converter de SUN para TRX
        lastSync: new Date().toLocaleString('pt-BR')
      }
      
      setWallets([...wallets, newWallet])
    } catch (error) {
      console.error('Erro ao buscar saldo:', error)
      const newWallet = {
        id: Date.now(),
        nickname,
        address,
        balance: '0.00',
        lastSync: new Date().toLocaleString('pt-BR')
      }
      setWallets([...wallets, newWallet])
    }
    setLoading(false)
  }

  // Remover carteira
  const removeWallet = (id) => {
    setWallets(wallets.filter(w => w.id !== id))
  }

  // Calcular totais
  const totalBalance = wallets.reduce((sum, wallet) => sum + parseFloat(wallet.balance || 0), 0)

  if (!user) {
    return (
      <div className="login-container">
        <div className="login-box">
          <h1>🔐 USDT Tron Monitor</h1>
          <p>Sistema de Gestão de Carteiras USDT TRC20</p>
          <form onSubmit={handleLogin}>
            <input 
              type="text" 
              name="username" 
              placeholder="Utilizador" 
              required 
            />
            <input 
              type="password" 
              name="password" 
              placeholder="Senha" 
              required 
            />
            <button type="submit">Entrar</button>
          </form>
          <p className="credentials">
            <strong>Credenciais:</strong> admin / 123456
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <nav className="navbar">
        <h1>💰 USDT Tron Monitor</h1>
        <div className="nav-buttons">
          <button 
            className={currentPage === 'dashboard' ? 'active' : ''} 
            onClick={() => setCurrentPage('dashboard')}
          >
            📊 Dashboard
          </button>
          <button 
            className={currentPage === 'wallets' ? 'active' : ''} 
            onClick={() => setCurrentPage('wallets')}
          >
            💼 Carteiras
          </button>
          <button onClick={handleLogout}>🚪 Sair</button>
        </div>
      </nav>

      <main className="main-content">
        {currentPage === 'dashboard' && (
          <div className="dashboard">
            <h2>📊 Dashboard</h2>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>💰 Saldo Total</h3>
                <p className="stat-value">{totalBalance.toFixed(2)} TRX</p>
                <small>{wallets.length} carteiras ativas</small>
              </div>
              <div className="stat-card">
                <h3>📤 Total Enviado</h3>
                <p className="stat-value">0.00 TRX</p>
                <small>Transações de saída</small>
              </div>
              <div className="stat-card">
                <h3>📥 Total Recebido</h3>
                <p className="stat-value">0.00 TRX</p>
                <small>Transações de entrada</small>
              </div>
            </div>
            
            <div className="recent-activity">
              <h3>📋 Atividade Recente</h3>
              {wallets.length === 0 ? (
                <p>Nenhuma carteira adicionada ainda.</p>
              ) : (
                <div className="wallet-list">
                  {wallets.map(wallet => (
                    <div key={wallet.id} className="wallet-item">
                      <strong>{wallet.nickname}</strong>
                      <span>{wallet.address.substring(0, 10)}...{wallet.address.substring(-6)}</span>
                      <span>{wallet.balance} TRX</span>
                      <small>Última sync: {wallet.lastSync}</small>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {currentPage === 'wallets' && (
          <div className="wallets">
            <div className="page-header">
              <h2>💼 Minhas Carteiras</h2>
              <button 
                className="add-wallet-btn"
                onClick={() => {
                  const nickname = prompt('Nome da carteira:')
                  const address = prompt('Endereço TRC20:')
                  if (nickname && address) {
                    addWallet(nickname, address)
                  }
                }}
                disabled={loading}
              >
                {loading ? '⏳ Adicionando...' : '➕ Adicionar Carteira'}
              </button>
            </div>

            <div className="wallets-grid">
              {wallets.map(wallet => (
                <div key={wallet.id} className="wallet-card">
                  <div className="wallet-header">
                    <h3>{wallet.nickname}</h3>
                    <button 
                      className="remove-btn"
                      onClick={() => removeWallet(wallet.id)}
                    >
                      🗑️
                    </button>
                  </div>
                  <p className="wallet-address">{wallet.address}</p>
                  <div className="wallet-balance">
                    <span className="balance">{wallet.balance} TRX</span>
                  </div>
                  <small>Última sincronização: {wallet.lastSync}</small>
                </div>
              ))}
            </div>

            {wallets.length === 0 && (
              <div className="empty-state">
                <p>📭 Nenhuma carteira adicionada ainda.</p>
                <p>Clique em "Adicionar Carteira" para começar!</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default App

