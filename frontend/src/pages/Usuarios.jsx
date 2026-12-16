
import { useEffect, useState } from 'react'

const API_URL = 'https://sistema-cna-backend.onrender.com/api'

function Usuarios() {
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState('')
  const [editando, setEditando] = useState(null)

  const formularioInicial = {
    username: '',
    password: '',
    rol: 'OPERADOR',
    activo: true
  }

  const [formulario, setFormulario] = useState(formularioInicial)

  const cargarUsuarios = async () => {
    try {
      setCargando(true)

      const respuesta = await fetch(`${API_URL}/usuarios`, {
        credentials: 'include'
      })

      if (!respuesta.ok) {
        throw new Error('No se pudieron cargar los usuarios.')
      }

      const datos = await respuesta.json()
      setUsuarios(datos)
    } catch (error) {
      setMensaje(error.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargarUsuarios()
  }, [])

  const limpiarFormulario = () => {
    setFormulario(formularioInicial)
    setEditando(null)
  }

  const guardarUsuario = async (e) => {
    e.preventDefault()
    setMensaje('')

    if (!editando && formulario.password.length < 12) {
      setMensaje('La contraseña debe tener al menos 12 caracteres.')
      return
    }

    if (editando && formulario.password &&
        formulario.password.length < 12) {
      setMensaje('La nueva contraseña debe tener al menos 12 caracteres.')
      return
    }

    try {
      const url = editando
        ? `${API_URL}/usuarios/${editando}`
        : `${API_URL}/usuarios`

      const respuesta = await fetch(url, {
        method: editando ? 'PUT' : 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formulario)
      })

      const datos = await respuesta.json().catch(() => ({}))

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || datos.message || 'No se pudo guardar el usuario.'
        )
      }

      setMensaje(
        editando
          ? 'Usuario actualizado correctamente.'
          : 'Usuario registrado correctamente.'
      )

      limpiarFormulario()
      await cargarUsuarios()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  const editarUsuario = (usuario) => {
    setEditando(usuario.id)

    setFormulario({
      username: usuario.username || '',
      password: '',
      rol: usuario.rol || 'OPERADOR',
      activo: usuario.activo ?? true
    })

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cambiarEstado = async (usuario) => {
    try {
      const respuesta = await fetch(`${API_URL}/usuarios/${usuario.id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: usuario.username,
          rol: usuario.rol,
          activo: !usuario.activo
        })
      })

      const datos = await respuesta.json().catch(() => ({}))

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo cambiar el estado.')
      }

      setMensaje('Estado del usuario actualizado.')
      await cargarUsuarios()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  const eliminarUsuario = async (usuario) => {
    const confirmar = window.confirm(
      `¿Deseas eliminar al usuario "${usuario.username}"?`
    )

    if (!confirmar) return

    try {
      const respuesta = await fetch(`${API_URL}/usuarios/${usuario.id}`, {
        method: 'DELETE',
        credentials: 'include'
      })

      const datos = await respuesta.json().catch(() => ({}))

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo eliminar el usuario.')
      }

      setMensaje('Usuario eliminado correctamente.')
      await cargarUsuarios()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  const administradores = usuarios.filter(
    usuario => usuario.rol === 'ADMIN'
  ).length

  const operadores = usuarios.filter(
    usuario => usuario.rol === 'OPERADOR'
  ).length

  const activos = usuarios.filter(
    usuario => usuario.activo
  ).length

  const inactivos = usuarios.length - activos

  const formatearFecha = (fecha) => {
    if (!fecha) return '—'

    const fechaConvertida = new Date(fecha)

    if (Number.isNaN(fechaConvertida.getTime())) return '—'

    return fechaConvertida.toLocaleString('es-PE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="admin-content usuarios-page">

      <div className="admin-welcome">
        <div>
          <span className="admin-etiqueta">SEGURIDAD Y ACCESOS</span>
          <h2>Gestión de usuarios</h2>
          <p>Administra las cuentas y permisos de acceso al sistema CNA.</p>
        </div>

        <button type="button" onClick={cargarUsuarios}>
          ↻ Actualizar datos
        </button>
      </div>

      <div className="usuarios-resumen">

        <article className="usuario-resumen-card">
          <span>Total de usuarios</span>
          <strong>{usuarios.length}</strong>
          <small>Cuentas registradas</small>
        </article>

        <article className="usuario-resumen-card">
          <span>Administradores</span>
          <strong>{administradores}</strong>
          <small>Acceso administrativo</small>
        </article>

        <article className="usuario-resumen-card">
          <span>Operadores</span>
          <strong>{operadores}</strong>
          <small>Usuarios operativos</small>
        </article>

        <article className="usuario-resumen-card">
          <span>Cuentas activas</span>
          <strong>{activos}</strong>
          <small>{inactivos} cuentas inactivas</small>
        </article>

      </div>

      {mensaje && (
        <div className="usuarios-mensaje" role="status">
          <span>{mensaje}</span>
          <button
            type="button"
            onClick={() => setMensaje('')}
            aria-label="Cerrar mensaje"
          >
            ×
          </button>
        </div>
      )}

      <section className="admin-table-section usuarios-formulario-section">

        <div className="usuarios-seccion-heading">
          <div>
            <span className="admin-etiqueta">
              {editando ? 'ACTUALIZACIÓN DE CUENTA' : 'NUEVA CUENTA'}
            </span>

            <h2>{editando ? 'Editar usuario' : 'Registrar usuario'}</h2>

            <p>
              {editando
                ? 'Actualiza los datos y permisos de la cuenta seleccionada.'
                : 'Completa los datos para crear una nueva cuenta de acceso.'}
            </p>
          </div>

          <div className="usuarios-icono-heading">♙</div>
        </div>

        <form onSubmit={guardarUsuario} className="usuarios-formulario">

          <div className="usuarios-campo">
            <label htmlFor="usuario-username">Nombre de usuario</label>

            <input
              id="usuario-username"
              type="text"
              minLength="3"
              maxLength="100"
              value={formulario.username}
              onChange={(e) =>
                setFormulario({
                  ...formulario,
                  username: e.target.value
                })
              }
              placeholder="Ejemplo: operador01"
              required
            />

            <small>Entre 3 y 100 caracteres.</small>
          </div>

          <div className="usuarios-campo">
            <label htmlFor="usuario-password">
              {editando ? 'Nueva contraseña (opcional)' : 'Contraseña'}
            </label>

            <input
              id="usuario-password"
              type="password"
              minLength="12"
              value={formulario.password}
              onChange={(e) =>
                setFormulario({
                  ...formulario,
                  password: e.target.value
                })
              }
              placeholder={
                editando
                  ? 'Dejar vacío para conservarla'
                  : 'Mínimo 12 caracteres'
              }
              required={!editando}
            />

            <small>
              {editando
                ? 'Solo completa este campo si deseas cambiar la contraseña.'
                : 'La contraseña debe tener al menos 12 caracteres.'}
            </small>
          </div>

          <div className="usuarios-campo">
            <label htmlFor="usuario-rol">Rol del usuario</label>

            <select
              id="usuario-rol"
              value={formulario.rol}
              onChange={(e) =>
                setFormulario({
                  ...formulario,
                  rol: e.target.value
                })
              }
            >
              <option value="OPERADOR">Operador</option>
              <option value="ADMIN">Administrador</option>
            </select>

            <small>Define los permisos de acceso de la cuenta.</small>
          </div>

          <div className="usuarios-campo">
            <label htmlFor="usuario-estado">Estado de la cuenta</label>

            <select
              id="usuario-estado"
              value={String(formulario.activo)}
              onChange={(e) =>
                setFormulario({
                  ...formulario,
                  activo: e.target.value === 'true'
                })
              }
            >
              <option value="true">Activo</option>
              <option value="false">Inactivo</option>
            </select>

            <small>Las cuentas inactivas quedan deshabilitadas.</small>
          </div>

          <div className="usuarios-formulario-acciones">

            <button type="submit" className="usuarios-btn-principal">
              {editando ? '✓ Guardar cambios' : '+ Registrar usuario'}
            </button>

            {editando && (
              <button
                type="button"
                className="usuarios-btn-secundario"
                onClick={limpiarFormulario}
              >
                Cancelar edición
              </button>
            )}

          </div>

        </form>
      </section>

      <section className="admin-table-section usuarios-listado-section">

        <div className="usuarios-seccion-heading">
          <div>
            <span className="admin-etiqueta">CUENTAS DEL SISTEMA</span>
            <h2>Usuarios registrados</h2>
            <p>Consulta y administra las cuentas de acceso al sistema.</p>
          </div>

          <div className="usuarios-total-etiqueta">
            {usuarios.length} registros
          </div>
        </div>

        {cargando ? (
          <div className="usuarios-cargando">
            <span className="usuarios-spinner"></span>
            <p>Cargando usuarios...</p>
          </div>
        ) : usuarios.length === 0 ? (
          <div className="usuarios-vacio">
            <div>♙</div>
            <h3>No hay usuarios registrados</h3>
            <p>Las cuentas que registres aparecerán en este listado.</p>
          </div>
        ) : (
          <div className="tabla-contenedor usuarios-tabla-contenedor">

            <table className="admin-table usuarios-tabla">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Usuario</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Fecha de creación</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {usuarios.map((usuario) => (
                  <tr key={usuario.id}>

                    <td>
                      <span className="usuarios-codigo">
                        #{usuario.id}
                      </span>
                    </td>

                    <td>
                      <div className="usuarios-identidad">
                        <div className="usuarios-avatar">
                          {usuario.username?.charAt(0).toUpperCase() || 'U'}
                        </div>

                        <strong>{usuario.username}</strong>
                      </div>
                    </td>

                    <td>
                      <span className={`usuarios-rol ${String(usuario.rol).toLowerCase()}`}>
                        {usuario.rol === 'ADMIN' ? 'Administrador' : 'Operador'}
                      </span>
                    </td>

                    <td>
                      <span className={`usuarios-estado ${usuario.activo ? 'activo' : 'inactivo'}`}>
                        <span></span>
                        {usuario.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>

                    <td className="usuarios-fecha">
                      {formatearFecha(usuario.fechaCreacion)}
                    </td>

                    <td>
                      <div className="usuarios-acciones">

                        <button
                          type="button"
                          className="usuarios-btn-editar"
                          onClick={() => editarUsuario(usuario)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className="usuarios-btn-estado"
                          onClick={() => cambiarEstado(usuario)}
                        >
                          {usuario.activo ? 'Desactivar' : 'Activar'}
                        </button>

                        <button
                          type="button"
                          className="usuarios-btn-eliminar"
                          onClick={() => eliminarUsuario(usuario)}
                        >
                          Eliminar
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}
      </section>

    </div>
  )
}

export default Usuarios
