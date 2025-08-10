import React, { useMemo, useState } from 'react'

const seedCourses = [
  { id:'c1', title:'Onboarding & Cultura', category:'Corporativo', level:'Básico', duration:45, description:'Conoce la misión, visión, políticas y beneficios.', tags:['Bienvenida','Valores'], popularity:92 },
  { id:'c2', title:'Prevención de Riesgos', category:'Compliance', level:'Intermedio', duration:60, description:'Seguridad, higiene y reporte de incidentes.', tags:['Seguridad','Protocolos'], popularity:87 },
  { id:'c3', title:'Atención al Cliente 101', category:'Habilidades', level:'Básico', duration:40, description:'Empatía, escucha activa y resolución de conflictos.', tags:['Soft Skills','CX'], popularity:94 },
  { id:'c4', title:'Liderazgo para Jefaturas', category:'Habilidades', level:'Avanzado', duration:90, description:'Feedback, delegación y desempeño.', tags:['Liderazgo','Coaching'], popularity:80 },
  { id:'c5', title:'Protección de Datos', category:'Compliance', level:'Intermedio', duration:50, description:'Privacidad y buenas prácticas.', tags:['Privacidad','Legal'], popularity:89 },
]

function useCatalogState(){
  const [courses, setCourses] = useState(seedCourses)
  const [enrollments, setEnrollments] = useState({ c1: 30, c3: 10 })
  const enroll = (id) => setEnrollments(prev => prev[id] ? prev : ({...prev, [id]:1}))
  const advance = (id, amount=10) => setEnrollments(prev => prev[id] ? ({...prev, [id]: Math.min(100, prev[id]+amount)}) : prev)
  const addCourse = (payload) => {
    const newCourse = { id: 'c'+Math.random().toString(36).slice(2,7), popularity: Math.floor(Math.random()*40)+60, ...payload }
    setCourses(prev => [newCourse, ...prev])
  }
  return { courses, enrollments, enroll, advance, addCourse }
}

export default function App(){
  const { courses, enrollments, enroll, advance, addCourse } = useCatalogState()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [level, setLevel] = useState('')
  const [tab, setTab] = useState('mi-aprendizaje')
  const [admin, setAdmin] = useState(false)

  const filtered = useMemo(() => {
    return courses
      .filter(c => (c.title+' '+c.description+' '+c.category+' '+c.level+' '+c.tags.join(' ')).toLowerCase().includes(query.toLowerCase()))
      .filter(c => category ? c.category===category : true)
      .filter(c => level ? c.level===level : true)
      .sort((a,b)=>b.popularity-a.popularity)
  }, [courses, query, category, level])

  return (
    <div>
      <div className="header">
        <div className="bar">
          <div className="brand">
            <div className="logo">HR</div>
            <div>
              <div style={{fontWeight:700}}>Academia Interna · RRHH</div>
              <div className="muted">Cursos online para colaboradores</div>
            </div>
          </div>

          <div className="search" style={{flexWrap:'wrap'}}>
            <input placeholder="Buscar cursos..." value={query} onChange={e=>setQuery(e.target.value)} />
            <select value={category} onChange={e=>setCategory(e.target.value)}>
              <option value="">Categoría</option>
              <option value="Corporativo">Corporativo</option>
              <option value="Compliance">Compliance</option>
              <option value="Habilidades">Habilidades</option>
            </select>
            <select value={level} onChange={e=>setLevel(e.target.value)}>
              <option value="">Nivel</option>
              <option value="Básico">Básico</option>
              <option value="Intermedio">Intermedio</option>
              <option value="Avanzado">Avanzado</option>
            </select>

            <div className="role">
              {admin? 'Admin':'Empleado'}
              <div className={'switch '+(admin?'on':'')} onClick={()=>setAdmin(v=>!v)}>
                <div className="dot"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        <div className="tabs" role="tablist">
          <div className={'tab '+(tab==='mi-aprendizaje'?'active':'')} onClick={()=>setTab('mi-aprendizaje')}>Mi aprendizaje</div>
          <div className={'tab '+(tab==='catalogo'?'active':'')} onClick={()=>setTab('catalogo')}>Catálogo</div>
        </div>

        {tab==='mi-aprendizaje' && (
          <div className="grid cols-3" style={{marginTop:16}}>
            <div className="card">
              <div className="card-body">
                <h3>Cursos en progreso</h3>
                <div style={{height:8}}/>
                {Object.keys(enrollments).length===0 && <div className="muted">Aún no estás inscrito. Ve al catálogo y empieza hoy.</div>}
                {Object.entries(enrollments).map(([id,pct])=>{
                  const c = courses.find(x=>x.id===id)
                  if(!c) return null
                  return (
                    <div key={id} className="item">
                      <div className="row">
                        <div>
                          <div style={{fontWeight:600}}>{c.title}</div>
                          <div className="badges">
                            <span className="badge secondary">{c.category}</span>
                            <span className="badge">{c.level}</span>
                            <span className="muted">{c.duration} min</span>
                          </div>
                        </div>
                        <button className="btn primary" onClick={()=>advance(id,10)}>Avanzar +10%</button>
                      </div>
                      <div style={{marginTop:8}} className="progress"><div style={{width: pct+'%'}}/></div>
                      <div className="muted" style={{marginTop:6}}>Progreso: {pct}%</div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="card">
              <div className="card-body">
                <h3>Sugeridos para ti</h3>
                <div style={{height:8}}/>
                {courses.filter(c => !enrollments[c.id]).slice(0,4).map(c => (
                  <div key={c.id} className="item">
                    <div className="row">
                      <div>
                        <div style={{fontWeight:600,fontSize:14}}>{c.title}</div>
                        <div className="muted" style={{fontSize:12}}>{c.description}</div>
                      </div>
                      <button className="btn" onClick={()=>enroll(c.id)}>Inscribirme</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab==='catalogo' && (
          <div className="grid" style={{gridTemplateColumns:'repeat(auto-fit,minmax(260px,1fr))', gap:16, marginTop:16}}>
            {filtered.map(c => (
              <div key={c.id} className="card">
                <div className="card-body">
                  <div className="row">
                    <div style={{fontWeight:700}}>{c.title}</div>
                    <div className="muted">{c.duration} min</div>
                  </div>
                  <div className="muted" style={{marginTop:6, minHeight:38}}>{c.description}</div>
                  <div className="badges">
                    <span className="badge secondary">{c.category}</span>
                    <span className="badge">{c.level}</span>
                  </div>
                  {enrollments[c.id] ? (
                    <>
                      <div className="progress"><div style={{width: enrollments[c.id]+'%'}}/></div>
                      <div className="muted" style={{marginTop:6}}>En progreso · {enrollments[c.id]}%</div>
                    </>
                  ) : (
                    <button className="btn primary block" onClick={()=>enroll(c.id)}>Inscribirme</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {admin && <AdminAddCourse addCourse={addCourse} />}
        {admin && <AdminPanel courses={courses} />}
      </div>

      <div className="footer">© {new Date().getFullYear()} Academia Interna · Demo. Construido con React + Vite.</div>
    </div>
  )
}

function AdminAddCourse({ addCourse }){
  const [title,setTitle]=useState('')
  const [category,setCategory]=useState('Corporativo')
  const [level,setLevel]=useState('Básico')
  const [duration,setDuration]=useState(45)
  const [description,setDescription]=useState('')

  const canSave = title.trim().length>3 && description.trim().length>10
  const save = ()=>{
    addCourse({ title, category, level, duration:Number(duration), description, tags:[] })
    setTitle(''); setDescription('')
  }

  return (
    <div className="card" style={{marginTop:16}}>
      <div className="card-body">
        <h3>Crear curso (Admin)</h3>
        <div className="grid" style={{gridTemplateColumns:'1fr 1fr', gap:12, marginTop:8}}>
          <div style={{gridColumn:'1 / span 2'}}>
            <label>Título</label>
            <input style={{width:'100%'}} className="btn" value={title} onChange={e=>setTitle(e.target.value)} placeholder="Ej. Ética y Conducta" />
          </div>
          <div>
            <label>Categoría</label><br/>
            <select value={category} onChange={e=>setCategory(e.target.value)}>
              <option>Corporativo</option>
              <option>Compliance</option>
              <option>Habilidades</option>
            </select>
          </div>
          <div>
            <label>Nivel</label><br/>
            <select value={level} onChange={e=>setLevel(e.target.value)}>
              <option>Básico</option>
              <option>Intermedio</option>
              <option>Avanzado</option>
            </select>
          </div>
          <div>
            <label>Duración (min)</label><br/>
            <input type="number" value={duration} onChange={e=>setDuration(e.target.value)} />
          </div>
          <div>
            <label>Etiquetas (opcional)</label><br/>
            <input placeholder="Coma, separadas, así" />
          </div>
          <div style={{gridColumn:'1 / span 2'}}>
            <label>Descripción</label>
            <input style={{width:'100%'}} className="btn" value={description} onChange={e=>setDescription(e.target.value)} placeholder="Breve resumen del contenido" />
          </div>
        </div>
        <div style={{marginTop:12}}>
          <button className={"btn primary"} disabled={!canSave} onClick={save}>Guardar curso</button>
        </div>
      </div>
    </div>
  )
}

function AdminPanel({ courses }){
  return (
    <div className="card" style={{marginTop:16}}>
      <div className="card-body">
        <h3>Panel Admin · Cursos</h3>
        <div style={{overflowX:'auto', marginTop:8}}>
          <table className="table">
            <thead>
              <tr><th>Título</th><th>Categoría</th><th>Nivel</th><th>Duración</th><th>Popularidad</th></tr>
            </thead>
            <tbody>
              {courses.map(c=>(
                <tr key={c.id}>
                  <td style={{fontWeight:600}}>{c.title}</td>
                  <td>{c.category}</td>
                  <td>{c.level}</td>
                  <td>{c.duration} min</td>
                  <td>{c.popularity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="muted" style={{marginTop:8}}>* Demo sin backend. Integraremos autenticación, SCORM/xAPI y video más adelante.</div>
      </div>
    </div>
  )
}
