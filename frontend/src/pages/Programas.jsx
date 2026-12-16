
import { useEffect, useState } from 'react'

const API_URL = 'https://sistema-cna-backend.onrender.com/api'

function Programas() {
  const [programas, setProgramas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState('')
  const [editando, setEditando] = useState(null)

  const formularioInicial = {
    nombre: '',
    descripcion: '',
    activo: true
  }

  const [formulario, setFormulario] = useState(formularioInicial)

  const cargarProgramas = async () => {
    try {
      setCargando(true)

      const respuesta = await fetch(`${API_URL}/programas`, {
        credentials: 'include'
      })

      if (!respuesta.ok) {
        throw new Error('No se pudieron cargar los programas.')
      }

      const datos = await respuesta.json()
      setProgramas(datos)
    } catch (error) {
      setMensaje(error.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargarProgramas()
  }, [])

  const limpiarFormulario = () => {
    setFormulario(formularioInicial)
    setEditando(null)
  }

  const guardarPrograma = async (e) => {
    e.preventDefault()
    setMensaje('')

    try {
      const url = editando
        ? `${API_URL}/programas/${editando}`
        : `${API_URL}/programas`

      const respuesta = await fetch(url, {
        method: editando ? 'PUT' : 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formulario)
      })

      const datos = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || 'No se pudo guardar el programa.'
        )
      }

      setMensaje(
        editando
          ? 'Programa actualizado correctamente.'
          : 'Programa registrado correctamente.'
      )

      limpiarFormulario()
      await cargarProgramas()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  const editarPrograma = (programa) => {
    setEditando(programa.id)

    setFormulario({
      nombre: programa.nombre || '',
      descripcion: programa.descripcion || '',
      activo: programa.activo
    })

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  const cambiarEstado = async (programa) => {
    const nuevoEstado = !programa.activo

    try {
      const respuesta = await fetch(
        `${API_URL}/programas/${programa.id}`,
        {
          method: 'PUT',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            nombre: programa.nombre,
            descripcion: programa.descripcion,
            activo: nuevoEstado
          })
        }
      )

      const datos = await respuesta.json()

      if (!respuesta.ok) {
        throw new Error(datos.mensaje || 'No se pudo cambiar el estado.')
      }

      setMensaje(
        nuevoEstado
          ? 'Programa activado correctamente.'
          : 'Programa desactivado correctamente.'
      )

      await cargarProgramas()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  const eliminarPrograma = async (programa) => {
    const confirmar = window.confirm(
      `¿Eliminar el programa "${programa.nombre}"?`
    )

    if (!confirmar) return

    try {
      const respuesta = await fetch(
        `${API_URL}/programas/${programa.id}`,
        {
          method: 'DELETE',
          credentials: 'include'
        }
      )

      if (!respuesta.ok) {
        throw new Error(
          respuesta.status === 409
            ? 'No se puede eliminar porque tiene inscripciones asociadas.'
            : 'No se pudo eliminar el programa.'
        )
      }

      setMensaje('Programa eliminado correctamente.')
      await cargarProgramas()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  return (
    <div className="admin-content">

      <div className="admin-welcome">
        <div>
          <h2>Programas de estudio</h2>
          <p>Administra los programas disponibles para las inscripciones.</p>
        </div>

        <button onClick={cargarProgramas}>
          Actualizar datos
        </button>
      </div>

      {mensaje && <p role="status">{mensaje}</p>}

      <section className="admin-table-section">
        <h2>{editando ? 'Editar programa' : 'Registrar programa'}</h2>

        <form onSubmit={guardarPrograma}>

          <label>Nombre del programa</label>
          <input
            type="text"
            maxLength="150"
            value={formulario.nombre}
            onChange={(e) =>
              setFormulario({
                ...formulario,
                nombre: e.target.value
              })
            }
            placeholder="Ejemplo: Computación e Informática"
            required
          />

          <label>Descripción</label>
          <textarea
            maxLength="500"
            value={formulario.descripcion}
            onChange={(e) =>
              setFormulario({
                ...formulario,
                descripcion: e.target.value
              })
            }
            placeholder="Descripción del programa"
          />

          <label>
            <input
              type="checkbox"
              checked={formulario.activo}
              onChange={(e) =>
                setFormulario({
                  ...formulario,
                  activo: e.target.checked
                })
              }
            />
            Programa activo
          </label>

          <div className="acciones-inscripcion">
            <button type="submit">
              {editando ? 'Guardar cambios' : 'Registrar programa'}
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
        <h2>Listado de programas</h2>

        {cargando ? (
          <p>Cargando programas...</p>
        ) : (
          <div className="tabla-contenedor">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Descripción</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {programas.map((programa) => (
                  <tr key={programa.id}>
                    <td>{programa.id}</td>
                    <td>{programa.nombre}</td>
                    <td>{programa.descripcion || 'Sin descripción'}</td>
                    <td>
                      {programa.activo ? 'Activo' : 'Inactivo'}
                    </td>
                    <td>
                      <div className="acciones-inscripcion">
                        <button onClick={() => editarPrograma(programa)}>
                          Editar
                        </button>

                        <button onClick={() => cambiarEstado(programa)}>
                          {programa.activo ? 'Desactivar' : 'Activar'}
                        </button>

                        <button
                          className="boton-eliminar"
                          onClick={() => eliminarPrograma(programa)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {programas.length === 0 && (
                  <tr>
                    <td colSpan="5">
                      No hay programas registrados.
                    </td>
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

export default Programas
