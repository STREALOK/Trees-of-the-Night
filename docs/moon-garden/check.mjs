// SPDX-License-Identifier: AGPL-3.0-only
// Run with node docs/moon-garden/check.mjs
import {readFileSync, readdirSync} from 'node:fs'

const root = new URL('../../Trees of the Night/', import.meta.url)
const read = path => readFileSync(new URL(path,root), 'utf8')

// Reads only the table forms used by Trees of the Night and the Moon Garden hulls.
// No game code or mod files are executed.
const check = (condition, message) => {
  if (!condition) throw new Error(message)
}
const point = ([x,y], [u,v], a) =>
  [x + u*Math.cos(a) - v*Math.sin(a), y + u*Math.sin(a) + v*Math.cos(a)]
const dist = ([x,y], [u,v]) => Math.hypot(x-u,y-v)
const delta = a => Math.atan2(Math.sin(a), Math.cos(a))
const pairs = s => [...s.matchAll(/\{(-?[\d.]+), (-?[\d.]+)(?:, (\w+))?\}/g)]
  .map(([,x,y,type]) => type ? [+x,+y,type] : [+x,+y])

function library(shapes, blocks) {
  const scales = {}, ids = {}
  let shape
  for (const line of shapes.split(/\r?\n/)) {
    const tag = line.match(/^\s*\{(\d+), \{ --/)
    if (tag) {
      shape = tag[1]
      scales[shape] = []
    } else if (line.includes('verts=')) {
      scales[shape].push({verts:pairs(line)})
    } else if (line.includes('ports=')) {
      const poly = scales[shape].at(-1)
      poly.ports = pairs(line).map(([i,t,type='join']) => {
        const [x,y] = poly.verts[i], [u,v] = poly.verts[(i+1)%poly.verts.length]
        // Vertices run clockwise. The left normal points out of the hull.
        return {pos:[x+(u-x)*t,y+(v-y)*t], a:Math.atan2(u-x,y-v), type}
      })
    }
  }
  for (const line of blocks.split(/\r?\n/)) {
    const tag = line.match(/^\s*\{(\d+), group=87, shape=(\d+), scale=(\d+),/)
    if (!tag) continue
    const [,id,shape,scale] = tag
    const name = line.match(/name="([^"]+)"/)[1]
    const points = +(line.match(/\bpoints=(\d+)/)?.[1] ?? 0)
    const features = line.match(/features=([\w|]+)/)?.[1].split('|') ?? []
    const thrust = +(line.match(/\bthrusterForce=(\d+)/)?.[1] ?? 0)
    const torque = +(line.match(/\btorquerTorque=(\d+)/)?.[1] ?? 0)
    const replica = +(line.match(/\breplicateBlock=(\d+)/)?.[1] ?? 0)
    const beam = +(line.match(/\bwidth=([\d.]+)/)?.[1] ?? 0)
    const color = '#' + line.match(/lineColor=0x([0-9a-f]+)/)[1]
    ids[id] = {name,shape:+shape,scale:+scale,points,features,color,thrust,torque,replica,beam,...scales[shape][scale-1]}
  }
  return ids
}

function project({id,pos,a}, ids) {
  const block = ids[id]
  check(block?.ports && block.verts, 'Missing definition for ' + id)
  return {
    id,pos,a,block,
    verts:block.verts.map(v => point(pos,v,a)),
    ports:block.ports.map(p => ({type:p.type,pos:point(pos,p.pos,a),a:a+p.a}))
  }
}

// Separating axis test for convex polygons. Positive depth denotes penetration.
function depth(A,B) {
  let overlap = Infinity
  for (const poly of [A,B]) {
    for (let i=0; i<poly.length; i++) {
      const [x,y] = poly[i], [u,v] = poly[(i+1)%poly.length]
      const len = dist([x,y],[u,v])
      const dot = ([px,py]) => ((u-x)*py-(v-y)*px)/len
      const a = A.map(dot), b = B.map(dot)
      overlap = Math.min(overlap, Math.max(...a)-Math.min(...b), Math.max(...b)-Math.min(...a))
      if (overlap < 0) return overlap
    }
  }
  return overlap
}

function readHull(name, source, legacy) {
  const author = legacy ? 'Claudia for Rook' : 'Moon Garden'
  const lines = source.trim().split(/\r?\n/)
  check(lines.shift() === '{data={name="'+name+'", author="'+author+'"},', 'Bad header for '+name)
  check(lines.shift().trim() === 'blocks={' && lines.pop().trim() === '}}', 'Bad envelope for '+name)
  const flags = name==='Pollen Barge' ? ', flags=PACIFIST|CAUTIOUS, resourceCapacity=1200'
    : name==='Sap Tapper' ? ', flags=PACIFIST|CAUTIOUS' : ''
  const pattern = /^\s*\{(\d+), \{(-?\d+\.\d+), (-?\d+\.\d+)\}, (-?\d+\.\d+)(, command=\{faction=87([^}]*)\})?\},$/
  return lines.map((line,i) => {
    const match = line.match(pattern)
    check(match && Boolean(match[5]) === (i===0) && (i!==0 || match[6]===flags), 'Unexpected row '+line)
    const [,id,x,y,a] = match
    return {id:+id,pos:[+x,+y],a:+a}
  })
}

function audit(name, rows, ids, legacy) {
  // The older exports round coordinates to three decimals and angles to four.
  const penetration = legacy ? 0.0015 : 0.0001
  const gap = legacy ? 0.002 : 0.0005
  const angle = legacy ? 0.0001 : 0.00001
  const advisories = []
  const parts = rows.map(row => project(row,ids))
  check([18700,18720,18746].includes(parts[0]?.id), name+' missing core')
  check(parts.filter(p => p.block.features.includes('COMMAND')).length === 1, name+' core count')
  const edges = parts.map(() => new Set()), errors = []
  const label = i => i + ' ' + parts[i].block.name
  let worst = 0, outputs = 0
  for (const [i,p] of parts.entries()) {
    for (let j=0; j<i; j++) {
      const q = parts[j]
      const d = depth(p.verts,q.verts)
      worst = Math.max(d,worst)
      if (d>penetration) errors.push('Overlap '+label(i)+' / '+label(j)+' by '+d.toFixed(5))
      for (const u of p.ports) for (const v of q.ports) {
        const joint = u.type==='join' && v.type==='join'
        const weapon = (u.type==='WEAPON_IN' && v.type==='WEAPON_OUT') ||
          (u.type==='WEAPON_OUT' && v.type==='WEAPON_IN')
        if (!joint && !(legacy && weapon)) continue
        if (dist(u.pos,v.pos)<gap && Math.abs(delta(u.a-v.a-Math.PI))<angle) {
          edges[i].add(j)
          edges[j].add(i)
        }
      }
    }
    // Sweep the undeviated projectile, nozzle or lance width for 400 units.
    const outlets = p.ports.filter(t => ['LAUNCHER','THRUSTER_OUT'].includes(t.type))
    if (p.id===18743) outlets.push({...p.ports[0],type:'LANCE'})
    for (const out of outlets) {
      outputs++
      let w
      if (out.type==='LAUNCHER') w = Math.max(...ids[p.block.replica].verts.map(v=>Math.abs(v[1])))
      if (out.type==='THRUSTER_OUT') w = Math.abs(p.block.verts[2][1])
      if (out.type==='LANCE') w = p.block.beam/2
      check(w>0, 'Missing output width on '+label(i))
      const strip = [[0.01,w],[400,w],[400,-w],[0.01,-w]].map(v=>point(out.pos,v,out.a))
      parts.forEach((q,j) => {
        if (i===j || depth(strip,q.verts)<=0.0001) return
        // The two legacy combs emit drones with NOCLIP_ALLY beside a parent hive.
        // A straight sweep measures proximity. Confirm drone launch in Sandbox.
        const parent = (p.id===18749 && q.id===18737) || (p.id===18750 && q.id===18733)
        if (legacy && parent && edges[i].has(j) && ids[p.block.replica].features.includes('NOCLIP_ALLY')) {
          advisories.push('Check drone launch from '+label(i)+' alongside '+label(j))
        } else errors.push(out.type+' '+label(i)+' blocked by '+label(j))
      })
    }
  }
  const seen = new Set([0])
  for (const i of seen) for (const j of edges[i]) seen.add(j)
  if (seen.size !== parts.length) errors.push('Unattached '+parts.map((p,i)=>i).filter(i=>!seen.has(i)).join(','))
  const links = edges.reduce((sum,e)=>sum+e.size,0)/2
  const points = parts.reduce((sum,p)=>sum+p.block.points,0)
  const thrust = Math.round(parts.reduce((sum,p)=>sum+p.block.thrust*Math.cos(p.a),0))
  const sideForce = parts.reduce((sum,p)=>sum+p.block.thrust*Math.sin(p.a),0)
  const torque = parts.reduce((sum,p)=>sum+p.block.torque,0)
  const mobile = parts[0].id!==18720
  if (mobile && (thrust<=0 || torque<=0 || Math.abs(sideForce)>1)) errors.push('Unbalanced thrust')
  if (!mobile && thrust!==0) errors.push('Station drive')
  return {name,blocks:parts.length,links,points,outputs,thrust,torque,worst:worst.toFixed(8),errors,advisories}
}

const hulls = [
  'Dew Midge', 'Glasswort', 'Burr Trap', 'Needle Orchid',
  'Fiddlehead', 'Lantern Vine', 'Clockflower', 'Censer Tree'
]
const ids = library(read('shapes.lua'), read('blocks.lua'))
const fleet = process.argv.includes('--fleet')
const names = fleet ? [...hulls, 'Sapling', 'Sap Tapper', 'Pollen Barge'] : [...hulls]
if (fleet) {
  for (const file of readdirSync(new URL('ships/',root)).sort()) {
    if (!file.endsWith('.lua')) continue
    const match = file.match(/^87_(.+)\.lua$/)
    check(match, 'Bad blueprint filename '+file)
    if (!names.includes(match[1])) names.push(match[1])
  }
}
const table = names.map(name => {
  const legacy = !hulls.includes(name)
  const source = read('ships/87_'+name+'.lua')
  return audit(name, readHull(name, source, legacy), ids, legacy)
})
console.table(table.map(({errors,advisories,...row})=>({...row, fail:errors.length, review:advisories.length})))
for (const row of table) for (const note of row.advisories) console.warn(row.name, note)
for (const row of table) for (const problem of row.errors) console.error(row.name, problem)
check(table.every(row=>!row.errors.length), 'Ship inspection failed')
