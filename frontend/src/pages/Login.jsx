
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const API_URL = 'https://sistema-cna-backend.onrender.com/api'

function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)
  const [mostrarPassword, setMostrarPassword] = useState(false)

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
      <div className="login-panel">

        <section className="login-presentacion">
          <div className="login-presentacion-contenido">
            <div className="login-marca">
              <div className="login-logo">CNA</div>
              <div>
                <span>INSTITUTO DE EDUCACIÓN SUPERIOR</span>
                <strong>ANDRÉS AVELINO CÁCERES DORREGARAY</strong>
              </div>
            </div>

            <div className="login-presentacion-texto">
              <span className="login-etiqueta">PLATAFORMA DE GESTIÓN</span>
              <h1>Bienvenido al<br />panel administrativo</h1>
              <p>
                Gestiona las inscripciones, programas académicos,
                convocatorias y usuarios desde un solo lugar.
              </p>
            </div>

            <div className="login-presentacion-pie">
              <span className="login-punto"></span>
              Sistema de gestión CNA
            </div>
          </div>
        </section>

        <section className="login-acceso">
          <form className="login-formulario" onSubmit={iniciarSesion}>
            <div className="login-icono-acceso">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <path
                  d="M4.5 20a7.5 7.5 0 0 1 15 0"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <span className="login-subtitulo">ACCESO SEGURO</span>
            <h2>Iniciar sesión</h2>
            <p className="login-descripcion">
              Ingresa tus credenciales de administrador para continuar.
            </p>

            <div className="login-campo">
              <label htmlFor="username">Nombre de usuario</label>
              <div className="login-input-contenedor">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M4.5 20a7.5 7.5 0 0 1 15 0"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ingresa tu usuario"
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="login-campo">
              <label htmlFor="password">Contraseña</label>
              <div className="login-input-contenedor">
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <rect
                    x="4"
                    y="10"
                    width="16"
                    height="11"
                    rx="2"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M8 10V7a4 4 0 0 1 8 0v3"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
                <input
                  id="password"
                  type={mostrarPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingresa tu contraseña"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="login-ver-password"
                  onClick={() => setMostrarPassword(!mostrarPassword)}
                  aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {mostrarPassword ? (
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
                      <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5 0 8.5 4.5 9.5 7-.4 1-1.2 2.1-2.3 3.1M6.2 6.2C3.9 7.7 2.7 10 2.5 12c1 2.5 4.5 7 9.5 7 1.2 0 2.3-.3 3.3-.7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" stroke="currentColor" strokeWidth="1.7"/>
                      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {mensaje && (
              <div className="login-mensaje" role="alert">
                <span>!</span>
                {mensaje}
              </div>
            )}

            <button
              type="submit"
              className="login-boton-ingresar"
              disabled={cargando}
            >
              {cargando ? 'Verificando acceso...' : 'Ingresar al sistema'}
              {!cargando && <span>→</span>}
            </button>

            <div className="login-seguridad">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 3 4.5 6v5.5c0 4.5 3.1 7.8 7.5 9.5 4.4-1.7 7.5-5 7.5-9.5V6L12 3Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="m9 12 2 2 4-4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Acceso exclusivo para personal autorizado
            </div>

            <button
              type="button"
              className="login-volver"
              onClick={() => navigate('/')}
            >
              <span>←</span> Volver a la página principal
            </button>
          </form>
        </section>
      </div>

      <footer className="login-footer">
        © {new Date().getFullYear()} CNA · Instituto de Educación Superior
        Tecnológico Público
      </footer>
    </main>
  )
}

export default Login
