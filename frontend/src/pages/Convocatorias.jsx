
import { useEffect, useState } from 'react'

const API_URL = 'https://sistema-cna-backend.onrender.com/api'

function Convocatorias() {
  const [convocatorias, setConvocatorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState('')
  const [editando, setEditando] = useState(null)

  const formularioInicial = {
    nombre: '',
    descripcion: '',
    fechaInicio: '',
    fechaFin: '',
    estado: 'PROGRAMADA'
  }

  const [formulario, setFormulario] = useState(formularioInicial)

  const cargarConvocatorias = async () => {
    try {
      setCargando(true)

      const respuesta = await fetch(`${API_URL}/convocatorias`, {
        credentials: 'include'
      })

      if (!respuesta.ok) {
        throw new Error('No se pudieron cargar las convocatorias.')
      }

      setConvocatorias(await respuesta.json())
    } catch (error) {
      setMensaje(error.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargarConvocatorias()
  }, [])

  const limpiarFormulario = () => {
    setFormulario(formularioInicial)
    setEditando(null)
  }

  const guardarConvocatoria = async (e) => {
    e.preventDefault()
    setMensaje('')

    if (formulario.fechaFin < formulario.fechaInicio) {
      setMensaje('La fecha de fin no puede ser anterior a la fecha de inicio.')
      return
    }

    try {
      const url = editando
        ? `${API_URL}/convocatorias/${editando}`
        : `${API_URL}/convocatorias`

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
        throw new Error(datos.message || datos.mensaje || 'No se pudo guardar la convocatoria.')
      }

      setMensaje(
        editando
          ? 'Convocatoria actualizada correctamente.'
          : 'Convocatoria registrada correctamente.'
      )

      limpiarFormulario()
      await cargarConvocatorias()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  const editarConvocatoria = (convocatoria) => {
    setEditando(convocatoria.id)

    setFormulario({
      nombre: convocatoria.nombre || '',
      descripcion: convocatoria.descripcion || '',
      fechaInicio: convocatoria.fechaInicio || '',
      fechaFin: convocatoria.fechaFin || '',
      estado: convocatoria.estado || 'PROGRAMADA'
    })

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const cambiarEstado = async (convocatoria) => {
    const estados = ['PROGRAMADA', 'ACTIVA', 'FINALIZADA']
    const siguiente = estados[(estados.indexOf(convocatoria.estado) + 1) % estados.length]

    try {
      const respuesta = await fetch(
        `${API_URL}/convocatorias/${convocatoria.id}`,
        {
          method: 'PUT',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombre: convocatoria.nombre,
            descripcion: convocatoria.descripcion,
            fechaInicio: convocatoria.fechaInicio,
            fechaFin: convocatoria.fechaFin,
            estado: siguiente
          })
        }
      )

      const datos = await respuesta.json().catch(() => ({}))

      if (!respuesta.ok) {
        throw new Error(datos.message || datos.mensaje || 'No se pudo cambiar el estado.')
      }

      setMensaje(`Convocatoria cambiada a ${siguiente}.`)
      await cargarConvocatorias()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  const eliminarConvocatoria = async (convocatoria) => {
    const confirmar = window.confirm(
      `¿Eliminar la convocatoria "${convocatoria.nombre}"?`
    )

    if (!confirmar) return

    try {
      const respuesta = await fetch(
        `${API_URL}/convocatorias/${convocatoria.id}`,
        {
          method: 'DELETE',
          credentials: 'include'
        }
      )

      if (!respuesta.ok) {
        throw new Error(
          respuesta.status === 409
            ? 'No se puede eliminar porque tiene inscripciones asociadas.'
            : 'No se pudo eliminar la convocatoria.'
        )
      }

      setMensaje('Convocatoria eliminada correctamente.')
      await cargarConvocatorias()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  return (
    <div className="admin-content">

      <div className="admin-welcome">
        <div>
          <h2>Convocatorias</h2>
          <p>Administra los periodos de inscripción del CNA.</p>
        </div>

        <button onClick={cargarConvocatorias}>
          Actualizar datos
        </button>
      </div>

      {mensaje && <p role="status">{mensaje}</p>}

      <section className="admin-table-section">
        <h2>{editando ? 'Editar convocatoria' : 'Registrar convocatoria'}</h2>

        <form onSubmit={guardarConvocatoria}>

          <label>Nombre de la convocatoria</label>
          <input
            type="text"
            maxLength="150"
            value={formulario.nombre}
            onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })}
            placeholder="Ejemplo: CNA 2027-I"
            required
          />

          <label>Descripción</label>
          <textarea
            maxLength="500"
            value={formulario.descripcion}
            onChange={(e) => setFormulario({ ...formulario, descripcion: e.target.value })}
            placeholder="Descripción de la convocatoria"
          />

          <label>Fecha de inicio</label>
          <input
            type="date"
            value={formulario.fechaInicio}
            onChange={(e) => setFormulario({ ...formulario, fechaInicio: e.target.value })}
            required
          />

          <label>Fecha de fin</label>
          <input
            type="date"
            min={formulario.fechaInicio || undefined}
            value={formulario.fechaFin}
            onChange={(e) => setFormulario({ ...formulario, fechaFin: e.target.value })}
            required
          />

          <label>Estado</label>
          <select
            value={formulario.estado}
            onChange={(e) => setFormulario({ ...formulario, estado: e.target.value })}
          >
            <option value="PROGRAMADA">Programada</option>
            <option value="ACTIVA">Activa</option>
            <option value="FINALIZADA">Finalizada</option>
          </select>

          <div className="acciones-inscripcion">
            <button type="submit">
              {editando ? 'Guardar cambios' : 'Registrar convocatoria'}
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
        <h2>Listado de convocatorias</h2>

        {cargando ? (
          <p>Cargando convocatorias...</p>
        ) : (
          <div className="tabla-contenedor">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Inicio</th>
                  <th>Fin</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {convocatorias.map((convocatoria) => (
                  <tr key={convocatoria.id}>
                    <td>{convocatoria.id}</td>
                    <td>{convocatoria.nombre}</td>
                    <td>{convocatoria.fechaInicio}</td>
                    <td>{convocatoria.fechaFin}</td>
                    <td>{convocatoria.estado}</td>
                    <td>
                      <div className="acciones-inscripcion">
                        <button onClick={() => editarConvocatoria(convocatoria)}>
                          Editar
                        </button>

                        <button onClick={() => cambiarEstado(convocatoria)}>
                          Cambiar estado
                        </button>

                        <button
                          className="boton-eliminar"
                          onClick={() => eliminarConvocatoria(convocatoria)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {convocatorias.length === 0 && (
                  <tr>
                    <td colSpan="6">No hay convocatorias registradas.</td>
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

export default Convocatorias
