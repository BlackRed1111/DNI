import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { jsPDF } from 'jspdf'
import Admin from './pages/Admin'
import Login from './pages/Login'
import './App.css'

const API_URL = 'https://sistema-cna-backend.onrender.com/api'
const WEB = 'https://institutocajas.edu.pe'

const PROGRAMAS = [
  ['Asistencia Administrativa', 'asistencia-administrativa'],
  ['Diseño y Programación Web', 'diseno-y-programacion-web'],
  ['Electricidad Industrial', 'electricidad-industrial'],
  ['Electrónica Industrial', 'electronica-industrial'],
  ['Mantenimiento de Maquinaria Pesada', 'mantenimiento-de-maquinaria-pesada'],
  ['Mecatrónica Automotriz', 'mecatronica-automotriz'],
  ['Mecánica de Producción Industrial', 'mecanica-de-produccion-industrial'],
  ['Metalurgia', 'metalurgia1'],
  ['Tecnología de Análisis Químico', 'tecnologia-de-analisis-quimico']
]

const celularValido = (n) =>
  /^9\d{8}$/.test(n) && n !== '999999999' && n !== '987654321'

const VACIO = { nombres: '', apellidos: '', celular: '', correo: '', colegio: '' }

function Encabezado() {
  return (
    <header className="ins-cabecera">
      <div className="ins-ancho ins-barra">
        <a href="#inicio" className="ins-marca">
          <strong>IESTP “Andrés Avelino Cáceres Dorregaray”</strong>
          <span>Centro de Nivelación Académica</span>
        </a>
        <nav aria-label="Principal">
          <a href="#carreras">Carreras</a>
          <a href="#inscripcion">Inscripción</a>
          <a href="#requisitos">Información</a>
          <Link to="/admin">Administración</Link>
        </nav>
      </div>
    </header>
  )
}

function Portada() {
  return (
    <section id="inicio" className="ins-portada">
      <div className="ins-ancho ins-dos">
        <div>
          <h1>Prepárate para estudiar una carrera técnica</h1>
          <p>Inscríbete en el Centro de Nivelación Académica del instituto público de San Agustín de Cajas, Huancayo.</p>
          <a href="#inscripcion" className="ins-boton">Inscribirme al CNA</a>
        </div>
        <ol className="ins-pasos">
          <li><b>Ten a mano tu DNI</b>Tus nombres se completan solos.</li>
          <li><b>Elige tu carrera</b>Y la convocatoria activa.</li>
          <li><b>Descarga tu constancia</b>Guárdala en PDF.</li>
        </ol>
      </div>
    </section>
  )
}

function Carreras() {
  return (
    <section id="carreras" className="ins-ancho ins-carreras">
      <h2>Programas de estudios</h2>
      <p>Conoce cada carrera en la web oficial del instituto.</p>
      <ul>
        {PROGRAMAS.map(([nombre, ruta]) => (
          <li key={ruta}>
            <a href={`${WEB}/${ruta}/`} target="_blank" rel="noreferrer">{nombre}</a>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Pie() {
  return (
    <footer className="ins-pie">
      <div className="ins-ancho ins-dos">
        <div>
          <strong>IESTP “Andrés Avelino Cáceres Dorregaray”</strong>
          <p>Carretera Central, margen izquierda, Av. San Agustín N.° 512, San Agustín de Cajas, Huancayo.</p>
        </div>
        <div>
          <p>Atención: lunes a viernes, 8:00 a. m. a 4:30 p. m.</p>
          <p>
            <a href="tel:+51915051041">915 051 041</a><br />
            <a href="mailto:tramites@institutocajas.edu.pe">tramites@institutocajas.edu.pe</a>
          </p>
        </div>
      </div>
    </footer>
  )
}

function descargarConstancia(c) {
  const doc = new jsPDF()
  const ancho = doc.internal.pageSize.getWidth()
  const centro = { align: 'center' }
  let y = 62

  const texto = (t, x, yy, size, estilo = 'normal', op) => {
    doc.setFont('helvetica', estilo)
    doc.setFontSize(size)
    doc.text(t, x, yy, op)
  }

  doc.setFillColor(15, 45, 82)
  doc.rect(10, 10, ancho - 20, 38, 'F')
  doc.setDrawColor(15, 45, 82)
  doc.rect(10, 10, ancho - 20, 277)
  doc.setTextColor(255, 255, 255)
  texto('CENTRO DE NIVELACION ACADEMICA', ancho / 2, 26, 15, 'bold', centro)
  texto('IESTP ANDRES AVELINO CACERES DORREGARAY', ancho / 2, 37, 10, 'normal', centro)
  doc.setTextColor(40, 40, 40)
  texto('CONSTANCIA DE INSCRIPCION', ancho / 2, y, 16, 'bold', centro)
  y += 18

  const campos = [
    ['Codigo', c.codigo], ['DNI', c.dni], ['Nombres', c.nombres],
    ['Apellidos', c.apellidos], ['Celular', c.celular], ['Correo', c.correo],
    ['Colegio', c.colegio], ['Programa', c.programa],
    ['Convocatoria', c.convocatoria], ['Fecha', c.fecha], ['Estado', c.estado]
  ]

  campos.forEach(([etiqueta, valor]) => {
    const lineas = doc.splitTextToSize(String(valor || 'No registrado'), ancho - 90)
    texto(`${etiqueta}:`, 20, y, 11, 'bold')
    texto(lineas, 70, y, 11)
    y += Math.max(10, lineas.length * 6 + 4)
  })

  texto('Documento informativo de registro. Conservelo para sus consultas.', ancho / 2, 275, 9, 'italic', centro)
  doc.save(`constancia_inscripcion_CNA_${c.codigo}.pdf`)
}

// Envía datos al backend y devuelve la respuesta
async function enviar(ruta, cuerpo, mensajeError) {
  const r = await fetch(`${API_URL}/${ruta}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(cuerpo)
  })
  const datos = await r.json()
  if (!r.ok) throw new Error(datos.mensaje || mensajeError)
  return datos
}

function PaginaPublica() {
  const [dni, setDni] = useState('')
  const [postulanteId, setPostulanteId] = useState(null)
  const [datos, setDatos] = useState(VACIO)
  const [programas, setProgramas] = useState([])
  const [convocatorias, setConvocatorias] = useState([])
  const [programaId, setProgramaId] = useState('')
  const [convocatoriaId, setConvocatoriaId] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)
  const [consultando, setConsultando] = useState(false)
  const [constancia, setConstancia] = useState(null)

  const { nombres, apellidos, celular, correo, colegio } = datos
  const cambiar = (campo, valor) => setDatos((d) => ({ ...d, [campo]: valor }))

  useEffect(() => {
    const cargar = async () => {
      try {
        const [p, c] = await Promise.all([
          fetch(`${API_URL}/programas/activos`),
          fetch(`${API_URL}/convocatorias/estado/ACTIVA`)
        ])
        if (!p.ok || !c.ok) throw new Error()
        setProgramas(await p.json())
        setConvocatorias(await c.json())
      } catch {
        setMensaje('No se pudieron cargar los programas o convocatorias.')
      }
    }
    cargar()
  }, [])

  const consultarDni = async (numero = dni) => {
    if (!/^\d{8}$/.test(numero)) return setMensaje('Ingresa un DNI válido de 8 dígitos.')
    try {
      setConsultando(true)
      setMensaje('')
      setPostulanteId(null)

      const r = await fetch(`${API_URL}/consulta-dni/${numero}`)
      if (r.status === 404) throw new Error('No se encontraron datos para ese DNI.')
      if (r.status === 401 || r.status === 403) throw new Error('El servicio de consulta DNI no tiene autorización.')
      if (r.status === 429 || r.status === 503) throw new Error('El servicio de consulta DNI no está disponible o alcanzó su límite.')
      if (!r.ok) throw new Error('No se pudo consultar el DNI.')

      const persona = await r.json()
      const nom = persona.nombres || ''
      const ape = [persona.apellidoPaterno, persona.apellidoMaterno].filter(Boolean).join(' ')
      if (!nom || !ape) throw new Error('La consulta no devolvió nombres y apellidos.')
      setDatos({ ...VACIO, nombres: nom, apellidos: ape })

      const rp = await fetch(`${API_URL}/postulantes/dni/${numero}`)
      if (rp.ok) {
        const p = await rp.json()
        setPostulanteId(p.id)
        setDatos({
          nombres: nom,
          apellidos: ape,
          celular: p.celular || '',
          correo: p.correo || '',
          colegio: (p.colegio || '').toUpperCase()
        })
        setMensaje('Identidad verificada. Postulante encontrado; verifica tus datos.')
      } else if (rp.status === 404) {
        setMensaje('DNI verificado. Completa tus datos de contacto para continuar.')
      } else {
        throw new Error('Se verificó el DNI, pero no se pudo consultar el registro en CNA.')
      }
    } catch (error) {
      setMensaje(error.message || 'No se pudo conectar con el servidor.')
    } finally {
      setConsultando(false)
    }
  }

  const cambiarDni = (valor) => {
    const nuevo = valor.replace(/\D/g, '').slice(0, 8)
    setDni(nuevo)
    setPostulanteId(null)
    setDatos(VACIO)
    setConstancia(null)
    setMensaje('')
    if (nuevo.length === 8) consultarDni(nuevo)
  }

  const registrar = async (e) => {
    e.preventDefault()
    if (!/^\d{8}$/.test(dni)) return setMensaje('El DNI debe tener exactamente 8 dígitos.')
    if (!nombres.trim() || !apellidos.trim()) return setMensaje('Consulta tus nombres y apellidos mediante el DNI.')
    if (!celularValido(celular)) return setMensaje('Ingresa un celular válido de 9 dígitos que comience con 9.')
    if (!colegio.trim()) return setMensaje('Ingresa el colegio de procedencia.')
    if (!programaId || !convocatoriaId) return setMensaje('Selecciona un programa y una convocatoria.')

    try {
      setCargando(true)
      setMensaje('')
      setConstancia(null)

      const limpios = {
        dni,
        nombres: nombres.trim(),
        apellidos: apellidos.trim(),
        celular,
        correo: correo.trim(),
        colegio: colegio.trim().toUpperCase()
      }

      let id = postulanteId
      if (!id) {
        // Hora de Perú, no UTC
        const fechaRegistro = new Date()
          .toLocaleString('sv-SE', { timeZone: 'America/Lima' })
          .replace(' ', 'T')
        const nuevo = await enviar('postulantes', { ...limpios, fechaRegistro }, 'No se pudo registrar al postulante.')
        id = nuevo.id
        setPostulanteId(id)
      }

      const inscripcion = await enviar('inscripciones', {
        postulante: { id },
        programaEstudio: { id: Number(programaId) },
        convocatoria: { id: Number(convocatoriaId) },
        estado: 'PENDIENTE'
      }, 'No se pudo registrar la inscripción.')

      setConstancia({
        ...limpios,
        codigo: inscripcion.id,
        programa: programas.find((p) => String(p.id) === programaId)?.nombre,
        convocatoria: convocatorias.find((c) => String(c.id) === convocatoriaId)?.nombre,
        fecha: new Date().toLocaleString('es-PE', { timeZone: 'America/Lima' }),
        estado: 'PENDIENTE'
      })
      setMensaje(`¡Inscripción registrada correctamente! Código: ${inscripcion.id}`)
    } catch (error) {
      setMensaje(error.message || 'Ocurrió un error al registrar la inscripción.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className="pagina-cna">
      <Encabezado />
      <Portada />
      <Carreras />

      <section id="inscripcion" className="seccion-inscripcion">
        <h2>Formulario de inscripción</h2>
        <p>Completa tus datos para realizar tu inscripción.</p>

        <form className="formulario" onSubmit={registrar}>
          <h3>1. Datos personales</h3>
          <label htmlFor="dni">Documento Nacional de Identidad (DNI)</label>
          <div className="grupo-dni">
            <input id="dni" type="text" inputMode="numeric" maxLength="8" placeholder="Ingresa tu DNI"
              value={dni} onChange={(e) => cambiarDni(e.target.value)} required />
            <button type="button" onClick={() => consultarDni()} disabled={consultando || dni.length !== 8}>
              {consultando ? 'Consultando...' : 'Consultar DNI'}
            </button>
          </div>

          <label htmlFor="nombres">Nombres</label>
          <input id="nombres" value={nombres} placeholder="Se completará automáticamente" readOnly required />
          <label htmlFor="apellidos">Apellidos</label>
          <input id="apellidos" value={apellidos} placeholder="Se completará automáticamente" readOnly required />

          <label htmlFor="celular">Número de celular (WhatsApp, +51)</label>
          <input id="celular" type="tel" maxLength="9" placeholder="9XXXXXXXX" value={celular}
            onChange={(e) => cambiar('celular', e.target.value.replace(/\D/g, '').slice(0, 9))} required />

          <label htmlFor="correo">Correo electrónico (opcional)</label>
          <input id="correo" type="email" placeholder="correo@ejemplo.com" value={correo}
            onChange={(e) => cambiar('correo', e.target.value)} />

          <label htmlFor="colegio">Colegio de procedencia</label>
          <input id="colegio" placeholder="NOMBRE DE TU COLEGIO" value={colegio}
            onChange={(e) => cambiar('colegio', e.target.value.toUpperCase())} required />

          <h3>2. Datos de inscripción</h3>
          <label htmlFor="programa">Programa de estudios</label>
          <select id="programa" value={programaId} onChange={(e) => setProgramaId(e.target.value)} required>
            <option value="">Selecciona un programa</option>
            {programas.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>

          <label htmlFor="convocatoria">Convocatoria</label>
          <select id="convocatoria" value={convocatoriaId} onChange={(e) => setConvocatoriaId(e.target.value)} required>
            <option value="">Selecciona una convocatoria</option>
            {convocatorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>

          {mensaje && <p role="status" className="mensaje-formulario">{mensaje}</p>}

          <button type="submit" disabled={cargando || consultando}>
            {cargando ? 'Registrando...' : 'Registrar inscripción'}
          </button>
        </form>

        {constancia && (
          <div className="mensaje-formulario" style={{ textAlign: 'center' }}>
            <p>Tu código de inscripción es <strong>{constancia.codigo}</strong></p>
            <button type="button" className="ins-boton" style={{ border: 'none' }}
              onClick={() => descargarConstancia(constancia)}>
              Descargar constancia PDF
            </button>
          </div>
        )}
      </section>

      <section id="requisitos" className="requisitos">
        <h2>Información importante</h2>
        <p>Verifica que tus datos personales sean correctos antes de confirmar tu inscripción.</p>
      </section>

      <Pie />
    </main>
  )
}

function Administracion() {
  const [usuario, setUsuario] = useState(null)
  const [verificando, setVerificando] = useState(true)

  useEffect(() => {
    const comprobar = async () => {
      try {
        const r = await fetch(`${API_URL}/sesion`, { credentials: 'include' })
        if (r.ok) {
          const d = await r.json()
          if (d.rol === 'ROLE_ADMIN') setUsuario(d)
        }
      } catch {
        console.error('No se pudo comprobar la sesión.')
      } finally {
        setVerificando(false)
      }
    }
    comprobar()
  }, [])

  if (verificando) return <p>Comprobando sesión...</p>
  return usuario ? <Admin usuario={usuario} /> : <Login onLogin={setUsuario} />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PaginaPublica />} />
        <Route path="/admin" element={<Administracion />} />
      </Routes>
    </BrowserRouter>
  )
}
