
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API_URL = 'https://sistema-cna-backend.onrender.com/api'

function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)

  const navigate = useNavigate()

  const iniciarSesion = async (e) => {
    e.preventDefault()
    setMensaje('')
    setCargando(true)

    try {
      const respuesta = await fetch(`${API_URL}/login`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      })

      const datos = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo iniciar sesión.')
      }

      if (datos.rol !== 'ROLE_ADMIN') {
        throw new Error('La cuenta no tiene permisos de administrador.')
      }

      onLogin(datos)
      navigate('/admin')
    } catch (error) {
      setMensaje(error.message || 'No se pudo conectar con el servidor.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="login-container">
      <form className="login-formulario" onSubmit={iniciarSesion}>
        <h1>CNA</h1>
        <h2>Acceso administrativo</h2>
        <p>Ingresa tus credenciales para continuar.</p>

        <label htmlFor="username">Usuario</label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Nombre de usuario"
          autoComplete="username"
          required
        />

        <label htmlFor="password">Contraseña</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Contraseña"
          autoComplete="current-password"
          required
        />

        {mensaje && (
          <p className="login-mensaje" role="alert">{mensaje}</p>
        )}

        <button type="submit" disabled={cargando}>
          {cargando ? 'Ingresando...' : 'Iniciar sesión'}
        </button>

        <button
          type="button"
          className="login-volver"
          onClick={() => navigate('/')}
        >
          Volver a la página principal
        </button>
      </form>
    </main>
  )
}

export default Login
