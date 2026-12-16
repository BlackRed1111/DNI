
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
      setMensaje(datos.mensaje || 'No se pudo cambiar el estado.')
      return
    }

    setMensaje('Estado del usuario actualizado.')
    await cargarUsuarios()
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

  return (
    <div className="admin-content">

      <div className="admin-welcome">
        <div>
          <h2>Gestión de usuarios</h2>
          <p>Administra las cuentas de acceso al sistema CNA.</p>
        </div>

        <button onClick={cargarUsuarios}>
          Actualizar datos
        </button>
      </div>

      {mensaje && <p role="status">{mensaje}</p>}

      <section className="admin-table-section">
        <h2>{editando ? 'Editar usuario' : 'Registrar usuario'}</h2>

        <form onSubmit={guardarUsuario}>

          <label>Nombre de usuario</label>
          <input
            type="text"
            minLength="3"
            maxLength="100"
            value={formulario.username}
            onChange={(e) =>
              setFormulario({ ...formulario, username: e.target.value })
            }
            placeholder="Ejemplo: operador01"
            required
          />

          <label>
            {editando ? 'Nueva contraseña (opcional)' : 'Contraseña'}
          </label>
          <input
            type="password"
            minLength="12"
            value={formulario.password}
            onChange={(e) =>
              setFormulario({ ...formulario, password: e.target.value })
            }
            placeholder={editando ? 'Dejar vacío para conservarla' : 'Mínimo 12 caracteres'}
            required={!editando}
          />

          <label>Rol</label>
          <select
            value={formulario.rol}
            onChange={(e) =>
              setFormulario({ ...formulario, rol: e.target.value })
            }
          >
            <option value="OPERADOR">Operador</option>
            <option value="ADMIN">Administrador</option>
          </select>

          <label>Estado de la cuenta</label>
          <select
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

          <div className="acciones-inscripcion">
            <button type="submit">
              {editando ? 'Guardar cambios' : 'Registrar usuario'}
            </button>

            {editando && (
              <button type="button" onClick={limpiarFormulario}>
                Cancelar
              </button>
            )}
          </div>

        </form>
      </section>

      <section className="admin-table-section">
        <h2>Usuarios registrados</h2>

        {cargando ? (
          <p>Cargando usuarios...</p>
        ) : (
          <div className="tabla-contenedor">
            <table className="admin-table">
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
                    <td>{usuario.id}</td>
                    <td>{usuario.username}</td>
                    <td>{usuario.rol}</td>
                    <td>
                      {usuario.activo ? 'Activo' : 'Inactivo'}
                    </td>
                    <td>
                      {usuario.fechaCreacion
                        ? new Date(usuario.fechaCreacion).toLocaleString('es-PE')
                        : '-'}
                    </td>
                    <td>
                      <div className="acciones-inscripcion">
                        <button onClick={() => editarUsuario(usuario)}>
                          Editar
                        </button>

                        <button onClick={() => cambiarEstado(usuario)}>
                          {usuario.activo ? 'Desactivar' : 'Activar'}
                        </button>

                        <button
                          className="boton-eliminar"
                          onClick={() => eliminarUsuario(usuario)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {usuarios.length === 0 && (
                  <tr>
                    <td colSpan="6">No hay usuarios registrados.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
  )
}

export default Usuarios
