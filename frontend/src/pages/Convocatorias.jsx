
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

  const programadas = convocatorias.filter(c => c.estado === 'PROGRAMADA').length
  const activas = convocatorias.filter(c => c.estado === 'ACTIVA').length
  const finalizadas = convocatorias.filter(c => c.estado === 'FINALIZADA').length

  const formatearFecha = (fecha) => {
    if (!fecha) return '—'

    const partes = fecha.split('-')
    if (partes.length !== 3) return fecha

    return `${partes[2]}/${partes[1]}/${partes[0]}`
  }

  const nombreEstado = (estado) => {
    const nombres = {
      PROGRAMADA: 'Programada',
      ACTIVA: 'Activa',
      FINALIZADA: 'Finalizada'
    }

    return nombres[estado] || estado
  }

  return (
    <div className="admin-content convocatorias-page">

      <div className="admin-welcome">
        <div>
          <span className="admin-etiqueta">GESTIÓN DE ADMISIONES</span>
          <h2>Convocatorias</h2>
          <p>Administra los periodos de inscripción del CNA.</p>
        </div>

        <button type="button" onClick={cargarConvocatorias}>
          ↻ Actualizar datos
        </button>
      </div>

      <div className="convocatorias-resumen">
        <article className="convocatoria-resumen-card">
          <span>Total de convocatorias</span>
          <strong>{convocatorias.length}</strong>
          <small>Periodos registrados</small>
        </article>

        <article className="convocatoria-resumen-card">
          <span>Programadas</span>
          <strong>{programadas}</strong>
          <small>Pendientes de inicio</small>
        </article>

        <article className="convocatoria-resumen-card">
          <span>Activas</span>
          <strong>{activas}</strong>
          <small>Periodos habilitados</small>
        </article>

        <article className="convocatoria-resumen-card">
          <span>Finalizadas</span>
          <strong>{finalizadas}</strong>
          <small>Periodos concluidos</small>
        </article>
      </div>

      {mensaje && (
        <div className="convocatorias-mensaje" role="status">
          <span>{mensaje}</span>
          <button type="button" onClick={() => setMensaje('')} aria-label="Cerrar mensaje">
            ×
          </button>
        </div>
      )}

      <section className="admin-table-section convocatorias-formulario-section">
        <div className="convocatorias-seccion-heading">
          <div>
            <span className="admin-etiqueta">
              {editando ? 'ACTUALIZACIÓN' : 'NUEVO REGISTRO'}
            </span>
            <h2>{editando ? 'Editar convocatoria' : 'Registrar convocatoria'}</h2>
            <p>
              {editando
                ? 'Modifica la información del periodo de inscripción.'
                : 'Registra un nuevo periodo de inscripción para los postulantes.'}
            </p>
          </div>

          <div className="convocatorias-icono-heading">▣</div>
        </div>

        <form onSubmit={guardarConvocatoria} className="convocatorias-formulario">

          <div className="convocatorias-campo">
            <label htmlFor="convocatoria-nombre">Nombre de la convocatoria</label>
            <input
              id="convocatoria-nombre"
              type="text"
              maxLength="150"
              value={formulario.nombre}
              onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })}
              placeholder="Ejemplo: CNA 2027-I"
              required
            />
          </div>

          <div className="convocatorias-campo">
            <label htmlFor="convocatoria-descripcion">Descripción</label>
            <textarea
              id="convocatoria-descripcion"
              maxLength="500"
              value={formulario.descripcion}
              onChange={(e) => setFormulario({ ...formulario, descripcion: e.target.value })}
              placeholder="Descripción de la convocatoria..."
              rows="4"
            />
            <small>Máximo 500 caracteres.</small>
          </div>

          <div className="convocatorias-campo">
            <label htmlFor="convocatoria-inicio">Fecha de inicio</label>
            <input
              id="convocatoria-inicio"
              type="date"
              value={formulario.fechaInicio}
              onChange={(e) => setFormulario({ ...formulario, fechaInicio: e.target.value })}
              required
            />
          </div>

          <div className="convocatorias-campo">
            <label htmlFor="convocatoria-fin">Fecha de fin</label>
            <input
              id="convocatoria-fin"
              type="date"
              min={formulario.fechaInicio || undefined}
              value={formulario.fechaFin}
              onChange={(e) => setFormulario({ ...formulario, fechaFin: e.target.value })}
              required
            />
          </div>

          <div className="convocatorias-campo">
            <label htmlFor="convocatoria-estado">Estado de la convocatoria</label>
            <select
              id="convocatoria-estado"
              value={formulario.estado}
              onChange={(e) => setFormulario({ ...formulario, estado: e.target.value })}
            >
              <option value="PROGRAMADA">Programada</option>
              <option value="ACTIVA">Activa</option>
              <option value="FINALIZADA">Finalizada</option>
            </select>
          </div>

          <div className="convocatorias-formulario-acciones">
            <button type="submit" className="convocatorias-btn-principal">
              {editando ? '✓ Guardar cambios' : '+ Registrar convocatoria'}
            </button>

            {editando && (
              <button
                type="button"
                className="convocatorias-btn-secundario"
                onClick={limpiarFormulario}
              >
                Cancelar edición
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-table-section convocatorias-listado-section">
        <div className="convocatorias-seccion-heading">
          <div>
            <span className="admin-etiqueta">REGISTROS DEL SISTEMA</span>
            <h2>Listado de convocatorias</h2>
            <p>Consulta y administra los periodos de inscripción registrados.</p>
          </div>

          <div className="convocatorias-total-etiqueta">
            {convocatorias.length} registros
          </div>
        </div>

        {cargando ? (
          <div className="convocatorias-cargando">
            <span className="convocatorias-spinner"></span>
            <p>Cargando convocatorias...</p>
          </div>
        ) : convocatorias.length === 0 ? (
          <div className="convocatorias-vacio">
            <div>▣</div>
            <h3>No hay convocatorias registradas</h3>
            <p>Las convocatorias que registres aparecerán aquí.</p>
          </div>
        ) : (
          <div className="tabla-contenedor convocatorias-tabla-contenedor">
            <table className="admin-table convocatorias-tabla">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Fecha de inicio</th>
                  <th>Fecha de fin</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {convocatorias.map((convocatoria) => (
                  <tr key={convocatoria.id}>
                    <td>
                      <span className="convocatorias-codigo">#{convocatoria.id}</span>
                    </td>

                    <td>
                      <strong className="convocatorias-nombre">
                        {convocatoria.nombre}
                      </strong>
                    </td>

                    <td>{formatearFecha(convocatoria.fechaInicio)}</td>
                    <td>{formatearFecha(convocatoria.fechaFin)}</td>

                    <td>
                      <span className={`convocatorias-estado ${String(convocatoria.estado).toLowerCase()}`}>
                        <span></span>
                        {nombreEstado(convocatoria.estado)}
                      </span>
                    </td>

                    <td>
                      <div className="convocatorias-acciones">
                        <button
                          type="button"
                          className="convocatorias-btn-editar"
                          onClick={() => editarConvocatoria(convocatoria)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className="convocatorias-btn-estado"
                          onClick={() => cambiarEstado(convocatoria)}
                        >
                          Cambiar estado
                        </button>

                        <button
                          type="button"
                          className="convocatorias-btn-eliminar"
                          onClick={() => eliminarConvocatoria(convocatoria)}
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

export default Convocatorias
