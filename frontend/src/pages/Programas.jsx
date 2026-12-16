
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
        throw new Error(datos.mensaje || 'No se pudo guardar el programa.')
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
      const respuesta = await fetch(`${API_URL}/programas/${programa.id}`, {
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
      })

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
      const respuesta = await fetch(`${API_URL}/programas/${programa.id}`, {
        method: 'DELETE',
        credentials: 'include'
      })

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

  const activos = programas.filter((programa) => programa.activo).length
  const inactivos = programas.length - activos

  return (
    <div className="admin-content programas-page">

      <div className="admin-welcome">
        <div>
          <span className="admin-etiqueta">GESTIÓN ACADÉMICA</span>
          <h2>Programas de estudio</h2>
          <p>Administra los programas disponibles para las inscripciones.</p>
        </div>

        <button type="button" onClick={cargarProgramas}>
          ↻ Actualizar datos
        </button>
      </div>

      <div className="programas-resumen">
        <article className="programa-resumen-card">
          <span>Total de programas</span>
          <strong>{programas.length}</strong>
          <small>Programas registrados</small>
        </article>

        <article className="programa-resumen-card">
          <span>Programas activos</span>
          <strong>{activos}</strong>
          <small>Disponibles para gestión</small>
        </article>

        <article className="programa-resumen-card">
          <span>Programas inactivos</span>
          <strong>{inactivos}</strong>
          <small>Temporalmente deshabilitados</small>
        </article>
      </div>

      {mensaje && (
        <div className="programas-mensaje" role="status">
          <span>{mensaje}</span>
          <button type="button" onClick={() => setMensaje('')} aria-label="Cerrar mensaje">
            ×
          </button>
        </div>
      )}

      <section className="admin-table-section programas-formulario-section">
        <div className="programas-seccion-heading">
          <div>
            <span className="admin-etiqueta">
              {editando ? 'ACTUALIZACIÓN' : 'NUEVO REGISTRO'}
            </span>
            <h2>{editando ? 'Editar programa' : 'Registrar programa'}</h2>
            <p>
              {editando
                ? 'Modifica la información del programa seleccionado.'
                : 'Completa los datos para incorporar un nuevo programa de estudio.'}
            </p>
          </div>
          <div className="programas-icono-heading">▤</div>
        </div>

        <form onSubmit={guardarPrograma} className="programas-formulario">

          <div className="programas-campo">
            <label htmlFor="programa-nombre">Nombre del programa</label>
            <input
              id="programa-nombre"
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
            <small>Máximo 150 caracteres.</small>
          </div>

          <div className="programas-campo">
            <label htmlFor="programa-descripcion">Descripción</label>
            <textarea
              id="programa-descripcion"
              maxLength="500"
              value={formulario.descripcion}
              onChange={(e) =>
                setFormulario({
                  ...formulario,
                  descripcion: e.target.value
                })
              }
              placeholder="Escribe una breve descripción del programa..."
              rows="4"
            />
            <small>Máximo 500 caracteres.</small>
          </div>

          <label className="programas-checkbox">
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
            <span>
              <strong>Programa activo</strong>
              <small>El programa se encuentra habilitado.</small>
            </span>
          </label>

          <div className="programas-formulario-acciones">
            <button type="submit" className="programas-btn-principal">
              {editando ? '✓ Guardar cambios' : '+ Registrar programa'}
            </button>

            {editando && (
              <button
                type="button"
                className="programas-btn-secundario"
                onClick={limpiarFormulario}
              >
                Cancelar edición
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="admin-table-section programas-listado-section">
        <div className="programas-seccion-heading">
          <div>
            <span className="admin-etiqueta">REGISTROS DEL SISTEMA</span>
            <h2>Listado de programas</h2>
            <p>Consulta y administra los programas de estudio registrados.</p>
          </div>
          <div className="programas-total-etiqueta">
            {programas.length} registros
          </div>
        </div>

        {cargando ? (
          <div className="programas-cargando">
            <span className="programas-spinner"></span>
            <p>Cargando programas de estudio...</p>
          </div>
        ) : programas.length === 0 ? (
          <div className="programas-vacio">
            <div>▤</div>
            <h3>No hay programas registrados</h3>
            <p>Cuando registres un programa, aparecerá en este listado.</p>
          </div>
        ) : (
          <div className="tabla-contenedor programas-tabla-contenedor">
            <table className="admin-table programas-tabla">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre del programa</th>
                  <th>Descripción</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>

              <tbody>
                {programas.map((programa) => (
                  <tr key={programa.id}>
                    <td>
                      <span className="programas-codigo">#{programa.id}</span>
                    </td>
                    <td>
                      <strong className="programas-nombre">
                        {programa.nombre}
                      </strong>
                    </td>
                    <td className="programas-descripcion">
                      {programa.descripcion || 'Sin descripción'}
                    </td>
                    <td>
                      <span className={`programas-estado ${programa.activo ? 'activo' : 'inactivo'}`}>
                        <span></span>
                        {programa.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td>
                      <div className="programas-acciones">
                        <button
                          type="button"
                          className="programas-btn-editar"
                          onClick={() => editarPrograma(programa)}
                        >
                          Editar
                        </button>

                        <button
                          type="button"
                          className="programas-btn-estado"
                          onClick={() => cambiarEstado(programa)}
                        >
                          {programa.activo ? 'Desactivar' : 'Activar'}
                        </button>

                        <button
                          type="button"
                          className="programas-btn-eliminar"
                          onClick={() => eliminarPrograma(programa)}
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

export default Programas
