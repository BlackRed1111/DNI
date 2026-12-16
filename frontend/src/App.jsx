
import { useState, useEffect } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Link
} from 'react-router-dom'

import { jsPDF } from 'jspdf'

import Admin from './pages/Admin'
import Login from './pages/Login'
import './App.css'

const API_URL = 'https://sistema-cna-backend.onrender.com/api'

// Validar número de celular peruano
const celularValido = (numero) => {
  return (
    /^9\d{8}$/.test(numero) &&
    numero !== '999999999' &&
    numero !== '987654321'
  )
}

function PaginaPublica() {
  const [dni, setDni] = useState('')
  const [postulanteId, setPostulanteId] = useState(null)

  const [nombres, setNombres] = useState('')
  const [apellidos, setApellidos] = useState('')
  const [celular, setCelular] = useState('')
  const [correo, setCorreo] = useState('')
  const [colegio, setColegio] = useState('')

  const [programas, setProgramas] = useState([])
  const [convocatorias, setConvocatorias] = useState([])

  const [programaSeleccionado, setProgramaSeleccionado] = useState('')
  const [convocatoriaSeleccionada, setConvocatoriaSeleccionada] = useState('')

  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)
  const [consultando, setConsultando] = useState(false)

  const [constancia, setConstancia] = useState(null)

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const [respuestaProgramas, respuestaConvocatorias] =
          await Promise.all([
            fetch(`${API_URL}/programas/activos`),
            fetch(`${API_URL}/convocatorias/estado/ACTIVA`)
          ])

        if (!respuestaProgramas.ok || !respuestaConvocatorias.ok) {
          throw new Error('No se pudieron cargar los datos.')
        }

        setProgramas(await respuestaProgramas.json())
        setConvocatorias(await respuestaConvocatorias.json())
      } catch {
        setMensaje('No se pudieron cargar los programas o convocatorias.')
      }
    }

    cargarDatos()
  }, [])

  // Consultar automáticamente la identidad mediante el DNI
  const consultarDni = async (dniConsulta = dni) => {
    if (!/^\d{8}$/.test(dniConsulta)) {
      setMensaje('Ingresa un DNI válido de 8 dígitos.')
      return
    }

    try {
      setConsultando(true)
      setMensaje('')
      setPostulanteId(null)

      // 1. Consultar identidad mediante APISPERU
      const respuestaDni = await fetch(
        `${API_URL}/consulta-dni/${dniConsulta}`
      )

      if (respuestaDni.status === 404) {
        throw new Error('No se encontraron datos para ese DNI.')
      }

      if (respuestaDni.status === 401 || respuestaDni.status === 403) {
        throw new Error('El servicio de consulta DNI no tiene autorización.')
      }

      if (respuestaDni.status === 429 || respuestaDni.status === 503) {
        throw new Error('El servicio de consulta DNI no está disponible o alcanzó su límite de consultas.')
      }

      if (!respuestaDni.ok) {
        throw new Error('No se pudo consultar el DNI en APISPERU.')
      }

      const datosDni = await respuestaDni.json()

      const nombresObtenidos = datosDni.nombres || ''

      const apellidosObtenidos = [
        datosDni.apellidoPaterno || '',
        datosDni.apellidoMaterno || ''
      ].filter(Boolean).join(' ')

      if (!nombresObtenidos || !apellidosObtenidos) {
        throw new Error('La consulta no devolvió los nombres y apellidos esperados.')
      }

      // 2. Completar automáticamente los nombres y apellidos
      setNombres(nombresObtenidos)
      setApellidos(apellidosObtenidos)

      // 3. Comprobar si el postulante ya existe en CNA
      const respuestaPostulante = await fetch(
        `${API_URL}/postulantes/dni/${dniConsulta}`
      )

      if (respuestaPostulante.ok) {
        const datosPostulante = await respuestaPostulante.json()

        setPostulanteId(datosPostulante.id)
        setCelular(datosPostulante.celular || '')
        setCorreo(datosPostulante.correo || '')
        setColegio((datosPostulante.colegio || '').toUpperCase())

        setMensaje(
          'Identidad verificada. Postulante encontrado; verifica tus datos.'
        )
      } else if (respuestaPostulante.status === 404) {
        setPostulanteId(null)
        setCelular('')
        setCorreo('')
        setColegio('')

        setMensaje(
          'DNI verificado correctamente. Completa tus datos de contacto para continuar.'
        )
      } else {
        throw new Error(
          'Se verificó el DNI, pero no se pudo consultar el registro en CNA.'
        )
      }

    } catch (error) {
      setMensaje(
        error.message || 'No se pudo conectar con el servidor.'
      )
    } finally {
      setConsultando(false)
    }
  }

  // Registrar la inscripción
  const registrarInscripcion = async (e) => {
    e.preventDefault()

    if (!/^\d{8}$/.test(dni)) {
      setMensaje('El DNI debe tener exactamente 8 dígitos.')
      return
    }

    if (!nombres.trim() || !apellidos.trim()) {
      setMensaje('Consulta y verifica tus nombres y apellidos mediante el DNI.')
      return
    }

    if (!celularValido(celular)) {
      setMensaje(
        'Ingresa un celular válido de 9 dígitos que comience con 9. No se permiten 999999999 ni 987654321.'
      )
      return
    }

    if (!colegio.trim()) {
      setMensaje('Ingresa el colegio de procedencia.')
      return
    }

    if (!programaSeleccionado || !convocatoriaSeleccionada) {
      setMensaje('Selecciona un programa y una convocatoria.')
      return
    }

    try {
      setCargando(true)
      setMensaje('')
      setConstancia(null)

      let idPostulante = postulanteId

      const colegioMayusculas = colegio.trim().toUpperCase()

      // Registrar al postulante si todavía no existe
      if (!idPostulante) {
        const fechaRegistro = new Date().toISOString().slice(0, 19)

        const respuestaPostulante = await fetch(
          `${API_URL}/postulantes`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              dni,
              nombres: nombres.trim(),
              apellidos: apellidos.trim(),
              celular,
              correo: correo.trim(),
              colegio: colegioMayusculas,
              fechaRegistro
            })
          }
        )

        const datosPostulante = await respuestaPostulante.json()

        if (!respuestaPostulante.ok) {
          throw new Error(
            datosPostulante.mensaje || 'No se pudo registrar al postulante.'
          )
        }

        idPostulante = datosPostulante.id
        setPostulanteId(idPostulante)
      }

      // Registrar la inscripción
      const respuestaInscripcion = await fetch(
        `${API_URL}/inscripciones`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            postulante: { id: idPostulante },
            programaEstudio: { id: Number(programaSeleccionado) },
            convocatoria: { id: Number(convocatoriaSeleccionada) },
            estado: 'PENDIENTE'
          })
        }
      )

      const datosInscripcion = await respuestaInscripcion.json()

      if (!respuestaInscripcion.ok) {
        throw new Error(
          datosInscripcion.mensaje || 'No se pudo registrar la inscripción.'
        )
      }

      const programa = programas.find(
        (p) => String(p.id) === programaSeleccionado
      )

      const convocatoria = convocatorias.find(
        (c) => String(c.id) === convocatoriaSeleccionada
      )

      setConstancia({
        codigo: datosInscripcion.id,
        dni,
        nombres: nombres.trim(),
        apellidos: apellidos.trim(),
        celular,
        correo: correo.trim(),
        colegio: colegioMayusculas,
        programa: programa?.nombre || 'No especificado',
        convocatoria: convocatoria?.nombre || 'No especificada',
        fecha: new Date().toLocaleString('es-PE'),
        estado: 'PENDIENTE'
      })

      setMensaje(
        `¡Inscripción registrada correctamente! Código: ${datosInscripcion.id}`
      )

    } catch (error) {
      setMensaje(
        error.message || 'Ocurrió un error al registrar la inscripción.'
      )
    } finally {
      setCargando(false)
    }
  }

  // Generar y descargar constancia PDF
  const descargarConstancia = () => {
    if (!constancia) return

    const documento = new jsPDF()

    const ancho = documento.internal.pageSize.getWidth()
    const margen = 20
    const anchoContenido = ancho - margen * 2

    documento.setDrawColor(112, 73, 232)
    documento.setLineWidth(0.8)
    documento.roundedRect(10, 10, ancho - 20, 277, 3, 3)

    documento.setFillColor(112, 73, 232)
    documento.rect(10, 10, ancho - 20, 38, 'F')

    documento.setTextColor(255, 255, 255)
    documento.setFont('helvetica', 'bold')
    documento.setFontSize(18)
    documento.text('CNA', ancho / 2, 23, { align: 'center' })

    documento.setFontSize(10)
    documento.text(
      'CENTRO DE NIVELACION ACADEMICA',
      ancho / 2,
      31,
      { align: 'center' }
    )

    documento.setFontSize(8)
    documento.text(
      'INSTITUTO DE EDUCACION SUPERIOR TECNOLOGICO PUBLICO',
      ancho / 2,
      39,
      { align: 'center' }
    )

    documento.setTextColor(40, 40, 40)

    documento.setFont('helvetica', 'bold')
    documento.setFontSize(16)
    documento.text('CONSTANCIA DE INSCRIPCION', ancho / 2, 62, {
      align: 'center'
    })

    documento.setDrawColor(112, 73, 232)
    documento.line(margen, 69, ancho - margen, 69)

    documento.setFontSize(11)
    documento.text('Codigo de inscripcion:', margen, 82)

    documento.setTextColor(112, 73, 232)
    documento.setFontSize(14)
    documento.text(
      String(constancia.codigo),
      ancho - margen,
      82,
      { align: 'right' }
    )

    documento.setTextColor(40, 40, 40)

    documento.setFont('helvetica', 'normal')
    documento.setFontSize(10)

    const introduccion =
      'Se deja constancia de que el postulante cuyos datos se detallan a continuacion ha realizado su registro de inscripcion en el Centro de Nivelacion Academica.'

    const lineasIntroduccion = documento.splitTextToSize(
      introduccion,
      anchoContenido
    )

    documento.text(lineasIntroduccion, margen, 97)

    let y = 119

    documento.setFont('helvetica', 'bold')
    documento.setFontSize(12)
    documento.text('DATOS DEL POSTULANTE', margen, y)

    documento.setDrawColor(210, 210, 210)
    documento.line(margen, y + 4, ancho - margen, y + 4)

    y += 16

    const agregarCampo = (etiqueta, valor) => {
      documento.setFont('helvetica', 'bold')
      documento.setFontSize(10)
      documento.text(`${etiqueta}:`, margen, y)

      documento.setFont('helvetica', 'normal')

      const lineas = documento.splitTextToSize(
        String(valor || 'No registrado'),
        anchoContenido - 48
      )

      documento.text(lineas, margen + 48, y)

      y += Math.max(8, lineas.length * 5 + 3)
    }

    agregarCampo('DNI', constancia.dni)
    agregarCampo('Nombres', constancia.nombres)
    agregarCampo('Apellidos', constancia.apellidos)
    agregarCampo('Celular', constancia.celular)
    agregarCampo('Correo', constancia.correo)
    agregarCampo('Colegio', constancia.colegio)

    y += 5

    documento.setFont('helvetica', 'bold')
    documento.setFontSize(12)
    documento.text('DATOS DE INSCRIPCION', margen, y)

    documento.line(margen, y + 4, ancho - margen, y + 4)

    y += 16

    agregarCampo('Programa', constancia.programa)
    agregarCampo('Convocatoria', constancia.convocatoria)
    agregarCampo('Fecha', constancia.fecha)
    agregarCampo('Estado', constancia.estado)

    y += 8

    documento.setDrawColor(210, 210, 210)
    documento.line(margen, y, ancho - margen, y)

    documento.setFont('helvetica', 'italic')
    documento.setFontSize(9)
    documento.setTextColor(90, 90, 90)

    const mensajeFinal =
      'Este documento es una constancia informativa de registro de inscripcion. Conserve el archivo para sus consultas.'

    const lineasFinales = documento.splitTextToSize(
      mensajeFinal,
      anchoContenido
    )

    documento.text(lineasFinales, ancho / 2, y + 10, {
      align: 'center'
    })

    documento.setFont('helvetica', 'normal')
    documento.setFontSize(8)
    documento.text(
      'Centro de Nivelacion Academica - CNA',
      ancho / 2,
      275,
      { align: 'center' }
    )

    documento.save(`constancia_inscripcion_CNA_${constancia.codigo}.pdf`)
  }

  return (
    <main className="pagina-cna">
      <header className="encabezado">
        <div className="logo-cna">
          <h1>CNA</h1>
          <span>Centro de Nivelación Académica</span>
        </div>

        <nav>
          <a href="#inicio">Inicio</a>
          <a href="#inscripcion">Inscripción</a>
          <a href="#requisitos">Requisitos</a>
          <Link to="/admin">Administración</Link>
        </nav>
      </header>

      <section id="inicio" className="bienvenida">
        <div>
          <span className="etiqueta">Proceso de admisión</span>
          <h2>Bienvenido al Centro de Nivelación Académica</h2>
          <p>
            Realiza tu inscripción de manera sencilla y segura
            a través de nuestra plataforma virtual.
          </p>
          <a href="#inscripcion" className="boton-principal">
            Iniciar inscripción
          </a>
        </div>
      </section>

      <section id="inscripcion" className="seccion-inscripcion">
        <h2>Formulario de inscripción</h2>
        <p>Completa tus datos para realizar tu inscripción.</p>

        <form className="formulario" onSubmit={registrarInscripcion}>
          <h3>1. Datos personales</h3>

          <label htmlFor="dni">Documento Nacional de Identidad (DNI)</label>

          <div className="grupo-dni">
            <input
              id="dni"
              type="text"
              placeholder="Ingresa tu DNI"
              maxLength="8"
              value={dni}
              onChange={(e) => {
                const nuevoDni = e.target.value.replace(/\D/g, '').slice(0, 8)

                setDni(nuevoDni)
                setPostulanteId(null)
                setNombres('')
                setApellidos('')
                setCelular('')
                setCorreo('')
                setColegio('')
                setConstancia(null)
                setMensaje('')

                // Consultar automáticamente al completar los 8 dígitos
                if (nuevoDni.length === 8) {
                  consultarDni(nuevoDni)
                }
              }}
              required
            />

            <button
              type="button"
              onClick={() => consultarDni()}
              disabled={consultando || dni.length !== 8}
            >
              {consultando ? 'Consultando...' : 'Consultar DNI'}
            </button>
          </div>

          <label htmlFor="nombres">Nombres</label>
          <input
            id="nombres"
            type="text"
            value={nombres}
            placeholder="Se completará automáticamente"
            readOnly
            required
          />

          <label htmlFor="apellidos">Apellidos</label>
          <input
            id="apellidos"
            type="text"
            value={apellidos}
            placeholder="Se completará automáticamente"
            readOnly
            required
          />

          <label htmlFor="celular">Número de celular (WhatsApp)</label>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              border: '1px solid #dce5ef',
              borderRadius: '8px',
              overflow: 'hidden',
              background: '#ffffff'
            }}
          >
            <span
              style={{
                padding: '12px',
                background: '#eaf3fb',
                color: '#12345a',
                fontWeight: 'bold',
                borderRight: '1px solid #dce5ef'
              }}
            >
              +51
            </span>

            <input
              id="celular"
              type="tel"
              maxLength="9"
              value={celular}
              onChange={(e) => {
                setCelular(
                  e.target.value.replace(/\D/g, '').slice(0, 9)
                )
              }}
              placeholder="987654321"
              style={{
                border: 'none',
                outline: 'none',
                flex: 1,
                minWidth: 0
              }}
              required
            />
          </div>

          <label htmlFor="correo">Correo electrónico (opcional)</label>
          <input
            id="correo"
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            placeholder="correo@ejemplo.com"
          />

          <label htmlFor="colegio">Colegio de procedencia</label>
          <input
            id="colegio"
            type="text"
            value={colegio}
            onChange={(e) => setColegio(e.target.value.toUpperCase())}
            placeholder="NOMBRE DE TU COLEGIO"
            style={{ textTransform: 'uppercase' }}
            required
          />

          <hr />

          <h3>2. Datos de inscripción</h3>

          <label htmlFor="programa">Programa de estudios</label>
          <select
            id="programa"
            value={programaSeleccionado}
            onChange={(e) => setProgramaSeleccionado(e.target.value)}
            required
          >
            <option value="">Selecciona un programa</option>

            {programas.map((programa) => (
              <option key={programa.id} value={programa.id}>
                {programa.nombre}
              </option>
            ))}
          </select>

          <label htmlFor="convocatoria">Convocatoria</label>
          <select
            id="convocatoria"
            value={convocatoriaSeleccionada}
            onChange={(e) => setConvocatoriaSeleccionada(e.target.value)}
            required
          >
            <option value="">Selecciona una convocatoria</option>

            {convocatorias.map((convocatoria) => (
              <option key={convocatoria.id} value={convocatoria.id}>
                {convocatoria.nombre}
              </option>
            ))}
          </select>

          {mensaje && (
            <p role="status" className="mensaje-formulario">
              {mensaje}
            </p>
          )}

          <button type="submit" disabled={cargando || consultando}>
            {cargando ? 'Registrando...' : 'Registrar inscripción'}
          </button>
        </form>

        {constancia && (
          <div
            style={{
              marginTop: '25px',
              padding: '22px',
              border: '1px solid #198754',
              borderRadius: '10px',
              backgroundColor: '#f0fff5',
              textAlign: 'center'
            }}
          >
            <h3 style={{ color: '#198754' }}>
              ¡Inscripción registrada correctamente!
            </h3>

            <p>
              Tu código de inscripción es:
              <strong> {constancia.codigo}</strong>
            </p>

            <p>
              Puedes descargar tu constancia de inscripción en formato PDF.
            </p>

            <button
              type="button"
              onClick={descargarConstancia}
              style={{
                backgroundColor: '#7049e8',
                color: '#ffffff',
                padding: '12px 22px',
                border: 'none',
                borderRadius: '7px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              Descargar constancia PDF
            </button>
          </div>
        )}
      </section>

      <section id="requisitos" className="requisitos">
        <h2>Información importante</h2>
        <p>
          Verifica que tus datos personales sean correctos antes de
          confirmar tu inscripción.
        </p>
      </section>

      <footer>
        <p>
          Instituto de Educación Superior Tecnológico Público
          Andrés Avelino Cáceres Dorregaray
        </p>
        <span>Centro de Nivelación Académica - CNA</span>
      </footer>
    </main>
  )
}

function Administracion() {
  const [usuario, setUsuario] = useState(null)
  const [verificando, setVerificando] = useState(true)

  useEffect(() => {
    const comprobarSesion = async () => {
      try {
        const respuesta = await fetch(`${API_URL}/sesion`, {
          credentials: 'include'
        })

        if (respuesta.ok) {
          const datos = await respuesta.json()

          if (datos.rol === 'ROLE_ADMIN') {
            setUsuario(datos)
          }
        }
      } catch {
        console.error('No se pudo comprobar la sesión.')
      } finally {
        setVerificando(false)
      }
    }

    comprobarSesion()
  }, [])

  if (verificando) {
    return <p>Comprobando sesión...</p>
  }

  return usuario
    ? <Admin usuario={usuario} />
    : <Login onLogin={setUsuario} />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PaginaPublica />} />
        <Route path="/admin" element={<Administracion />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
