
import { useEffect, useState } from 'react'
import { jsPDF } from 'jspdf'
import Programas from './Programas'
import Convocatorias from './Convocatorias'
import Usuarios from './Usuarios'

const API_URL = 'https://sistema-cna-backend.onrender.com/api'

function Admin({ usuario }) {
  const [inscripciones, setInscripciones] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [filtroEstado, setFiltroEstado] = useState('TODOS')
  const [filtroPrograma, setFiltroPrograma] = useState('TODOS')
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState('')
  const [seccion, setSeccion] = useState('inscripciones')

  const [postulanteSeleccionado, setPostulanteSeleccionado] = useState(null)
  const [postulanteEditando, setPostulanteEditando] = useState(null)

  const cargarInscripciones = async () => {
    try {
      setCargando(true)
      setMensaje('')

      const respuesta = await fetch(`${API_URL}/inscripciones`, {
        credentials: 'include'
      })

      if (!respuesta.ok) {
        throw new Error(
          respuesta.status === 401 || respuesta.status === 403
            ? 'Tu sesión no es válida. Inicia sesión nuevamente.'
            : 'No se pudieron cargar las inscripciones.'
        )
      }

      setInscripciones(await respuesta.json())
    } catch (error) {
      setMensaje(error.message)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargarInscripciones()
  }, [])

  const cerrarSesion = async () => {
    const confirmacion = window.confirm(
      '¿Estás seguro de cerrar tu sesión?'
    )

    if (!confirmacion) return

    try {
      const respuesta = await fetch(`${API_URL}/logout`, {
        method: 'POST',
        credentials: 'include'
      })

      if (!respuesta.ok) {
        throw new Error('No se pudo cerrar la sesión.')
      }

      window.location.href = '/admin'
    } catch (error) {
      setMensaje(error.message)
    }
  }

  const cambiarEstado = async (id, estado) => {
    const confirmacion = window.confirm(
      `¿Estás seguro de cambiar el estado a ${estado}?`
    )

    if (!confirmacion) return

    try {
      const respuesta = await fetch(
        `${API_URL}/inscripciones/${id}/estado`,
        {
          method: 'PUT',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ estado })
        }
      )

      const datos = await respuesta.json().catch(() => ({}))

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || datos.message ||
          'No se pudo actualizar el estado.'
        )
      }

      setMensaje(`Inscripción ${id} actualizada a ${estado}.`)
      await cargarInscripciones()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  const eliminarInscripcion = async (id) => {
    const confirmacion = window.confirm(
      `¿Estás seguro de eliminar la inscripción ${id}? Esta acción no se puede deshacer.`
    )

    if (!confirmacion) return

    try {
      const respuesta = await fetch(`${API_URL}/inscripciones/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      })

      if (!respuesta.ok) {
        throw new Error('No se pudo eliminar la inscripción.')
      }

      setMensaje(`Inscripción ${id} eliminada correctamente.`)
      await cargarInscripciones()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  const verDetalles = async (postulanteId) => {
    if (!postulanteId) return

    try {
      const respuesta = await fetch(
        `${API_URL}/postulantes/${postulanteId}`,
        { credentials: 'include' }
      )

      if (!respuesta.ok) {
        throw new Error('No se pudieron consultar los datos del postulante.')
      }

      setPostulanteSeleccionado(await respuesta.json())
    } catch (error) {
      setMensaje(error.message)
    }
  }

  const abrirEdicion = async (postulanteId) => {
    if (!postulanteId) return

    try {
      const respuesta = await fetch(
        `${API_URL}/postulantes/${postulanteId}`,
        { credentials: 'include' }
      )

      if (!respuesta.ok) {
        throw new Error('No se pudieron cargar los datos del postulante.')
      }

      setPostulanteEditando(await respuesta.json())
    } catch (error) {
      setMensaje(error.message)
    }
  }

  const guardarEdicion = async (e) => {
    e.preventDefault()

    try {
      const respuesta = await fetch(
        `${API_URL}/postulantes/${postulanteEditando.id}`,
        {
          method: 'PUT',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(postulanteEditando)
        }
      )

      const datos = await respuesta.json().catch(() => ({}))

      if (!respuesta.ok) {
        throw new Error(
          datos.mensaje || datos.message ||
          'No se pudieron actualizar los datos.'
        )
      }

      setMensaje('Datos del postulante actualizados correctamente.')
      setPostulanteEditando(null)
      await cargarInscripciones()
    } catch (error) {
      setMensaje(error.message)
    }
  }

  // Obtener programas diferentes a partir de las inscripciones
  const programasDisponibles = [
    ...new Map(
      inscripciones
        .filter((i) => i.programaEstudio)
        .map((i) => [
          i.programaEstudio.id,
          i.programaEstudio
        ])
    ).values()
  ]

  // Aplicar busqueda y filtros
  const filtradas = inscripciones.filter((inscripcion) => {
    const postulante = inscripcion.postulante || {}

    const texto = [
      postulante.dni,
      postulante.nombres,
      postulante.apellidos,
      inscripcion.programaEstudio?.nombre,
      inscripcion.convocatoria?.nombre
    ].join(' ').toLowerCase()

    const coincideBusqueda = texto.includes(busqueda.toLowerCase())

    const coincideEstado =
      filtroEstado === 'TODOS' ||
      inscripcion.estado === filtroEstado

    const coincidePrograma =
      filtroPrograma === 'TODOS' ||
      String(inscripcion.programaEstudio?.id) === filtroPrograma

    return coincideBusqueda && coincideEstado && coincidePrograma
  })

  const pendientes = inscripciones.filter(
    (i) => i.estado === 'PENDIENTE'
  ).length

  const aprobadas = inscripciones.filter(
    (i) => i.estado === 'APROBADA'
  ).length

  const rechazadas = inscripciones.filter(
    (i) => i.estado === 'RECHAZADA'
  ).length

  const cambiarSeccion = (nuevaSeccion) => {
    setSeccion(nuevaSeccion)
    setMensaje('')
  }

  // Generar reporte PDF de las inscripciones filtradas
  const descargarReportePDF = () => {
    if (filtradas.length === 0) {
      setMensaje('No hay inscripciones para exportar.')
      return
    }

    try {
      const documento = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      })

      const ancho = documento.internal.pageSize.getWidth()
      const alto = documento.internal.pageSize.getHeight()
      const margen = 10

      const columnas = [
        { titulo: 'CODIGO', ancho: 14 },
        { titulo: 'DNI', ancho: 23 },
        { titulo: 'POSTULANTE', ancho: 58 },
        { titulo: 'PROGRAMA', ancho: 55 },
        { titulo: 'CONVOCATORIA', ancho: 52 },
        { titulo: 'ESTADO', ancho: 27 },
        { titulo: 'FECHA', ancho: 38 }
      ]

      let pagina = 1
      let y = 0
      let x = margen

      const fechaActual = new Date().toLocaleString('es-PE')

      const dibujarEncabezado = () => {
        documento.setFillColor(112, 73, 232)
        documento.rect(0, 0, ancho, 28, 'F')

        documento.setTextColor(255, 255, 255)
        documento.setFont('helvetica', 'bold')
        documento.setFontSize(13)

        documento.text(
          'INSTITUTO DE EDUCACION SUPERIOR TECNOLOGICO PUBLICO',
          margen,
          10
        )

        documento.setFontSize(11)
        documento.text(
          'ANDRES AVELINO CACERES DORREGARAY - CNA',
          margen,
          17
        )

        documento.setFont('helvetica', 'normal')
        documento.setFontSize(9)
        documento.text(
          'REPORTE DE INSCRIPCIONES',
          margen,
          23
        )

        documento.setTextColor(40, 40, 40)
        documento.setFontSize(8)

        documento.text(
          `Fecha de emision: ${fechaActual}`,
          ancho - margen,
          34,
          { align: 'right' }
        )

        documento.setFont('helvetica', 'bold')
        documento.text(
          `Total de registros: ${filtradas.length}`,
          margen,
          34
        )

        const estadoTexto =
          filtroEstado === 'TODOS' ? 'Todos' : filtroEstado

        const programaSeleccionado =
          programasDisponibles.find(
            (p) => String(p.id) === filtroPrograma
          )

        const programaTexto =
          filtroPrograma === 'TODOS'
            ? 'Todos'
            : programaSeleccionado?.nombre || 'Seleccionado'

        documento.setFont('helvetica', 'normal')
        documento.text(
          `Filtro estado: ${estadoTexto} | Programa: ${programaTexto}`,
          margen,
          40
        )

        y = 49
        x = margen

        documento.setFillColor(235, 230, 250)
        documento.rect(
          margen,
          y - 5,
          ancho - margen * 2,
          9,
          'F'
        )

        documento.setFont('helvetica', 'bold')
        documento.setFontSize(7)
        documento.setTextColor(35, 35, 35)

        columnas.forEach((columna) => {
          documento.text(columna.titulo, x + 1, y)
          x += columna.ancho
        })

        y += 7
      }

      const agregarPiePagina = (numeroPagina) => {
        documento.setFont('helvetica', 'normal')
        documento.setFontSize(8)
        documento.setTextColor(100, 100, 100)

        documento.text(
          `Reporte generado por el sistema CNA | Pagina ${numeroPagina}`,
          margen,
          alto - 7
        )
      }

      dibujarEncabezado()

      documento.setFont('helvetica', 'normal')
      documento.setFontSize(7)
      documento.setTextColor(40, 40, 40)

      filtradas.forEach((inscripcion, indice) => {
        const postulante = inscripcion.postulante || {}

        const nombre = [
          postulante.nombres || '',
          postulante.apellidos || ''
        ].join(' ').trim() || 'No registrado'

        const fechaRegistro =
          inscripcion.fechaInscripcion ||
          postulante.fechaRegistro

        const fecha = fechaRegistro &&
          !Number.isNaN(new Date(fechaRegistro).getTime())
          ? new Date(fechaRegistro).toLocaleDateString('es-PE')
          : 'No disponible'

        const valores = [
          String(inscripcion.id ?? ''),
          String(postulante.dni || 'No registrado'),
          nombre,
          inscripcion.programaEstudio?.nombre || 'No registrado',
          inscripcion.convocatoria?.nombre || 'No registrada',
          inscripcion.estado || 'Sin estado',
          fecha
        ]

        const textos = valores.map((valor, i) =>
          documento.splitTextToSize(
            String(valor),
            columnas[i].ancho - 2
          )
        )

        const altura = Math.max(
          8,
          ...textos.map((lineas) => lineas.length * 3.2 + 2)
        )

        // Crear otra pagina cuando no exista espacio suficiente
        if (y + altura > alto - 17) {
          agregarPiePagina(pagina)

          documento.addPage()
          pagina++

          dibujarEncabezado()

          documento.setFont('helvetica', 'normal')
          documento.setFontSize(7)
          documento.setTextColor(40, 40, 40)
        }

        // Fondo alternado para facilitar la lectura
        if (indice % 2 === 0) {
          documento.setFillColor(248, 246, 253)
          documento.rect(
            margen,
            y - 4,
            ancho - margen * 2,
            altura,
            'F'
          )
        }

        x = margen

        textos.forEach((lineas, i) => {
          documento.text(lineas, x + 1, y)
          x += columnas[i].ancho
        })

        documento.setDrawColor(220, 220, 220)
        documento.line(
          margen,
          y + altura - 3,
          ancho - margen,
          y + altura - 3
        )

        y += altura
      })

      // Agregar numero de pagina a la ultima pagina
      agregarPiePagina(pagina)

      // Agregar numeracion a todas las paginas
      const totalPaginas = documento.getNumberOfPages()

      for (let i = 1; i <= totalPaginas; i++) {
        documento.setPage(i)
        documento.setFontSize(8)
        documento.setTextColor(100, 100, 100)

        documento.text(
          `Pagina ${i} de ${totalPaginas}`,
          ancho - margen,
          alto - 7,
          { align: 'right' }
        )
      }

      documento.save('reporte_inscripciones_CNA.pdf')

      setMensaje('Reporte PDF descargado correctamente.')
    } catch (error) {
      console.error('Error al generar PDF:', error)
      setMensaje('Ocurrio un error al generar el reporte PDF.')
    }
  }

  return (
    <div className="admin-container">

      <aside className="admin-sidebar">
        <h2>CNA Admin</h2>

        <nav>
          <button
            type="button"
            className={seccion === 'inscripciones' ? 'menu-activo' : ''}
            onClick={() => cambiarSeccion('inscripciones')}
          >
            Inscripciones
          </button>

          <button
            type="button"
            className={seccion === 'programas' ? 'menu-activo' : ''}
            onClick={() => cambiarSeccion('programas')}
          >
            Programas de estudio
          </button>

          <button
            type="button"
            className={seccion === 'convocatorias' ? 'menu-activo' : ''}
            onClick={() => cambiarSeccion('convocatorias')}
          >
            Convocatorias
          </button>

          <button
            type="button"
            className={seccion === 'usuarios' ? 'menu-activo' : ''}
            onClick={() => cambiarSeccion('usuarios')}
          >
            Usuarios
          </button>

          <a href="/">Pagina publica</a>
        </nav>
      </aside>

      <main className="admin-main">

        <header className="admin-header">
          <h1>Panel administrativo</h1>

          <div className="admin-usuario">
            <span>
              Administrador: {usuario?.username || 'Usuario'}
            </span>

            <button type="button" onClick={cerrarSesion}>
              Cerrar sesion
            </button>
          </div>
        </header>

        {seccion === 'inscripciones' && (
          <section className="admin-content">

            <div className="admin-welcome">
              <div>
                <h2>Gestion de inscripciones</h2>
                <p>
                  Administra y revisa las solicitudes de los postulantes.
                </p>
              </div>

              <button
                type="button"
                onClick={cargarInscripciones}
                disabled={cargando}
              >
                {cargando ? 'Actualizando...' : 'Actualizar datos'}
              </button>
            </div>

            {mensaje && (
              <p role="status" aria-live="polite">
                {mensaje}
              </p>
            )}

            <div className="admin-stats">
              <div>
                <h3>Total de inscripciones</h3>
                <strong>{inscripciones.length}</strong>
              </div>

              <div>
                <h3>Pendientes</h3>
                <strong>{pendientes}</strong>
              </div>

              <div>
                <h3>Aprobadas</h3>
                <strong>{aprobadas}</strong>
              </div>

              <div>
                <h3>Rechazadas</h3>
                <strong>{rechazadas}</strong>
              </div>
            </div>

            <section className="admin-table-section">
              <h2>Listado de postulantes</h2>

              <div className="admin-filtros">

                <input
                  type="text"
                  placeholder="Buscar por DNI, nombre o programa..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />

                <select
                  value={filtroEstado}
                  onChange={(e) => setFiltroEstado(e.target.value)}
                >
                  <option value="TODOS">Todos los estados</option>
                  <option value="PENDIENTE">Pendientes</option>
                  <option value="APROBADA">Aprobadas</option>
                  <option value="RECHAZADA">Rechazadas</option>
                </select>

                <select
                  value={filtroPrograma}
                  onChange={(e) => setFiltroPrograma(e.target.value)}
                >
                  <option value="TODOS">Todos los programas</option>

                  {programasDisponibles.map((programa) => (
                    <option
                      key={programa.id}
                      value={String(programa.id)}
                    >
                      {programa.nombre}
                    </option>
                  ))}
                </select>

              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                margin: '15px 0'
              }}>
                <p style={{ margin: 0 }}>
                  Mostrando {filtradas.length} de {inscripciones.length} inscripciones.
                </p>

                <button
                  type="button"
                  onClick={descargarReportePDF}
                  disabled={cargando || filtradas.length === 0}
                  style={{
                    backgroundColor: '#7049e8',
                    color: '#ffffff',
                    padding: '11px 18px',
                    border: 'none',
                    borderRadius: '7px',
                    cursor: filtradas.length === 0 ? 'not-allowed' : 'pointer',
                    fontWeight: 'bold',
                    opacity: filtradas.length === 0 ? 0.6 : 1
                  }}
                >
                  Descargar reporte PDF
                </button>
              </div>

              {cargando ? (
                <p>Cargando inscripciones...</p>
              ) : (
                <div className="tabla-contenedor">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Codigo</th>
                        <th>DNI</th>
                        <th>Postulante</th>
                        <th>Programa</th>
                        <th>Convocatoria</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filtradas.map((inscripcion) => (
                        <tr key={inscripcion.id}>
                          <td>{inscripcion.id}</td>
                          <td>{inscripcion.postulante?.dni}</td>
                          <td>
                            {inscripcion.postulante?.nombres}{' '}
                            {inscripcion.postulante?.apellidos}
                          </td>
                          <td>{inscripcion.programaEstudio?.nombre}</td>
                          <td>{inscripcion.convocatoria?.nombre}</td>
                          <td>
                            <span className={`admin-status ${inscripcion.estado?.toLowerCase()}`}>
                              {inscripcion.estado}
                            </span>
                          </td>

                          <td>
                            <div className="acciones-inscripcion">
                              <button
                                type="button"
                                onClick={() => verDetalles(inscripcion.postulante?.id)}
                              >
                                Ver detalles
                              </button>

                              <button
                                type="button"
                                onClick={() => abrirEdicion(inscripcion.postulante?.id)}
                              >
                                Editar
                              </button>

                              {inscripcion.estado === 'PENDIENTE' && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => cambiarEstado(inscripcion.id, 'APROBADA')}
                                  >
                                    Aprobar
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => cambiarEstado(inscripcion.id, 'RECHAZADA')}
                                  >
                                    Rechazar
                                  </button>
                                </>
                              )}

                              <button
                                type="button"
                                className="boton-eliminar"
                                onClick={() => eliminarInscripcion(inscripcion.id)}
                              >
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}

                      {filtradas.length === 0 && (
                        <tr>
                          <td colSpan="7">
                            No se encontraron inscripciones.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </section>
        )}

        {seccion === 'programas' && <Programas />}

        {seccion === 'convocatorias' && <Convocatorias />}

        {seccion === 'usuarios' && <Usuarios />}

      </main>

      {postulanteEditando && (
        <div className="modal-detalles">
          <div className="modal-detalles-contenido">

            <h2>Editar postulante</h2>

            <form onSubmit={guardarEdicion}>
              <label>DNI</label>
              <input
                type="text"
                value={postulanteEditando.dni || ''}
                disabled
              />

              <label>Nombres</label>
              <input
                type="text"
                value={postulanteEditando.nombres || ''}
                onChange={(e) =>
                  setPostulanteEditando({
                    ...postulanteEditando,
                    nombres: e.target.value
                  })
                }
                required
              />

              <label>Apellidos</label>
              <input
                type="text"
                value={postulanteEditando.apellidos || ''}
                onChange={(e) =>
                  setPostulanteEditando({
                    ...postulanteEditando,
                    apellidos: e.target.value
                  })
                }
                required
              />

              <label>Celular</label>
              <input
                type="text"
                value={postulanteEditando.celular || ''}
                onChange={(e) =>
                  setPostulanteEditando({
                    ...postulanteEditando,
                    celular: e.target.value
                  })
                }
              />

              <label>Correo</label>
              <input
                type="email"
                value={postulanteEditando.correo || ''}
                onChange={(e) =>
                  setPostulanteEditando({
                    ...postulanteEditando,
                    correo: e.target.value
                  })
                }
              />

              <label>Colegio</label>
              <input
                type="text"
                value={postulanteEditando.colegio || ''}
                onChange={(e) =>
                  setPostulanteEditando({
                    ...postulanteEditando,
                    colegio: e.target.value
                  })
                }
              />

              <div className="acciones-inscripcion">
                <button type="submit">Guardar cambios</button>

                <button
                  type="button"
                  onClick={() => setPostulanteEditando(null)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {postulanteSeleccionado && (
        <div className="modal-detalles">
          <div className="modal-detalles-contenido">

            <h2>Detalles del postulante</h2>

            <p><strong>Codigo:</strong> {postulanteSeleccionado.id}</p>
            <p><strong>DNI:</strong> {postulanteSeleccionado.dni}</p>
            <p><strong>Nombres:</strong> {postulanteSeleccionado.nombres}</p>
            <p><strong>Apellidos:</strong> {postulanteSeleccionado.apellidos}</p>
            <p><strong>Celular:</strong> {postulanteSeleccionado.celular || 'No registrado'}</p>
            <p><strong>Correo:</strong> {postulanteSeleccionado.correo || 'No registrado'}</p>
            <p><strong>Colegio:</strong> {postulanteSeleccionado.colegio || 'No registrado'}</p>

            <p>
              <strong>Fecha de registro:</strong>{' '}
              {postulanteSeleccionado.fechaRegistro
                ? new Date(postulanteSeleccionado.fechaRegistro).toLocaleString('es-PE')
                : 'No disponible'}
            </p>

            <button
              type="button"
              onClick={() => setPostulanteSeleccionado(null)}
            >
              Cerrar
            </button>

          </div>
        </div>
      )}

    </div>
  )
}

export default Admin
