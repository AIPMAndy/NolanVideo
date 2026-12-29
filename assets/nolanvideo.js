const get = (id) => document.getElementById(id)
const form = get('brief')
const defaults = {
  topic: ['如何用 AI 做出可信的连续镜头', 'Making believable cuts with AI'],
  audience: ['AI 视频创作者', 'AI video creators'],
  goal: ['让两个镜头自然衔接', 'join two shots seamlessly'],
  obstacle: ['同一个场景的光线和道具发生跳变', 'Lighting and props change between frames'],
  action: [
    '统一角色、光源和场景设定，只重做错误镜头',
    'Match the character, light and props. Rebuild only the broken shot.',
  ],
}
const names = { linear: 'Linear', reveal: 'Reveal first', parallel: 'Parallel' }
const beats = {
  linear: [
    'Set the problem',
    'Introduce the obstacle',
    'Show the action',
    'Verify the result',
    'Resolve and act',
  ],
  reveal: [
    'Hint at the outcome',
    'Back to the start',
    'Key decision',
    'Reveal and verify',
    'Resolve and act',
  ],
  parallel: ['The goal', 'A clue', 'Action progresses', 'Test and turn', 'Bring the threads together'],
}
const orders = { linear: [0, 1, 2, 3, 4], reveal: [3, 0, 1, 2, 4], parallel: [0, 3, 1, 4, 2] }
const frames = [...document.querySelectorAll('[data-shot]')]
const drawings = frames.map((b) => b.querySelector('.image'))
const hints = [
  ['天色渐暗，先交代灯塔与海岸的位置。', 'Establish the lighthouse and coastline as daylight fades.'],
  ['太阳接近地平线，用近景压缩余下的时间。', 'Frame the setting sun tightly to show time running out.'],
  ['靠近灯室，让观众看见灯光照向何处。', 'Move closer to the lamp and show where its beam points.'],
  ['把光束和落日放进同一画面，提示时间。', 'Keep beam and sunset together to anchor the time.'],
  ['拉回远景，让灯光在夜色中留下答案。', 'Return to a wide shot and let the light answer the question.'],
]
let selected = 0,
  current = null
const touched = new Set()
function renderStrip() {
  const mode = get('mode').value
  const base = NolanDirector.makePlan({
    topic: 'x',
    goal: 'x',
    obstacle: 'x',
    action: 'x',
    duration: get('duration').value,
    aspect: get('aspect').value,
    mode,
  })
  document
    .querySelectorAll('[data-mode]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)))
  frames.forEach((btn, i) => {
    const shot = base.shots[i]
    btn.prepend(drawings[orders[mode][i]])
    btn.querySelector('.take').textContent = '0' + (i + 1) + '  /  ' + ui.text(shot.beat, beats[mode][i])
    btn.setAttribute('aria-pressed', String(i === selected))
  })
  const shot = base.shots[selected]
  get('sceneNumber').textContent =
    shot.start +
    '–' +
    shot.end +
    's   /   ' +
    shot.line +
    '   /   ' +
    ui.text(shot.beat, beats[mode][selected])
  get('sceneHint').textContent = ui.text(...hints[orders[mode][selected]])
}
function revealFrame(frame) {
  const film = get('film')
  if (film.scrollWidth <= film.clientWidth) return
  const bounds = film.getBoundingClientRect()
  const item = frame.getBoundingClientRect()
  if (item.left < bounds.left || item.right > bounds.right) {
    film.scrollLeft += item.left - bounds.left
  }
}
function chooseFrame(i, focus = false) {
  selected = Math.max(0, Math.min(i, frames.length - 1))
  renderStrip()
  const frame = frames[selected]
  if (focus) frame.focus({ preventScroll: true })
  revealFrame(frame)
}
frames.forEach((btn, i) => {
  btn.onfocus = () => {
    if (btn.matches(':focus-visible')) revealFrame(btn)
  }
  btn.onclick = () => chooseFrame(i)
  btn.onkeydown = (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const keys = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: frames.length - 1 }
    if (!Object.hasOwn(keys, event.key)) return
    event.preventDefault()
    chooseFrame(keys[event.key], true)
  }
})
function localizePlan(p) {
  if (!ui.english) return p
  const b = p.brief
  const purposes = ['Problem', 'Obstacle', 'Action', 'Evidence', 'Resolution']
  const visuals = [
    'Establish the goal of ' + b.topic + ' — ' + b.goal,
    b.obstacle,
    b.action,
    b.evidence || 'Evidence needed. Do not make an unverified claim.',
    'Return to the goal. Show only verified results and suggest one next step.',
  ]
  const framing = {
    linear: ['Medium', 'Close-up', 'Medium close / screen', 'Detail / screen', 'Medium'],
    reveal: ['Detail', 'Medium', 'Medium close / screen', 'Detail / screen', 'Medium'],
    parallel: ['Medium', 'Detail', 'Medium close / screen', 'Close-up / screen', 'Medium'],
  }
  const audio = {
    linear: ['Room tone', 'Action sound', 'Clear dialogue and action', 'Pause briefly', 'Natural ending'],
    reveal: ['Half beat of silence', 'Room tone', 'Real action sound', 'Lower the music', 'Natural ending'],
    parallel: ['Room tone', 'Action sound', 'Clear dialogue', 'Brief pause', 'Natural ending'],
  }
  return {
    ...p,
    status: 'Production plan, pending filming and review',
    structure: names[b.mode],
    evidenceStatus: b.evidence
      ? 'User evidence needs verification'
      : 'Missing evidence. Do not claim a verified result.',
    shots: p.shots.map((s, i) => ({
      ...s,
      beat: beats[b.mode][i],
      framing: framing[b.mode][i],
      visual: visuals[i],
      sound: audio[b.mode][i],
      purpose: purposes[i],
      voiceover: i === 0 ? 'How can we ' + b.goal + '?' : visuals[i],
      continuity:
        (b.aspect === '9:16' ? 'Center essential information. ' : 'Maintain spatial relationships. ') +
        'Match people, light and props.',
      material:
        i === 3
          ? 'Original footage, recording or traceable primary evidence.'
          : 'Use owned footage. Label simulations.',
      check:
        i === 3
          ? 'Confirm evidence is legible and traceable. Flag anything unverified.'
          : 'Each shot should advance the story or feeling.',
    })),
    review: [
      'Check evidence and rights. Label synthetic content.',
      'Anchor every time jump.',
      'Test captions and audio on a phone.',
      'Check continuity and remove filler.',
      'Answer the opening question. Test links.',
      'Screen the cut before testing one change.',
    ],
  }
}
function markdown(plan) {
  if (!ui.english) return NolanDirector.markdown(plan)
  const b = plan.brief
  return [
    '# ' + b.topic,
    '',
    plan.status,
    plan.structure + ' · ' + b.duration + 's · ' + b.aspect,
    ...['audience', 'goal', 'obstacle', 'action', 'evidence'].map(
      (k) => '- ' + k + ' — ' + (b[k] || 'To confirm'),
    ),
    plan.evidenceStatus,
    '',
    ...plan.shots.flatMap((s) => [
      '## ' + s.id + '. ' + s.start + '–' + s.end + 's · ' + s.line + ' · ' + s.beat,
      ...['framing', 'visual', 'voiceover', 'sound', 'material', 'continuity', 'check'].map(
        (k) => '- ' + k + ' — ' + s[k],
      ),
      '',
    ]),
    '## Review',
    ...plan.review.map((v) => '- [ ] ' + v),
    '',
    'Generated by NolanVideo. Revise against real footage.',
  ].join('\n')
}
function make(tag, value, cls = '') {
  const n = document.createElement(tag)
  n.textContent = value
  n.className = cls
  return n
}
function disabled(state) {
  get('exportJson').disabled = state
  get('exportMd').disabled = state
}
function render(p, preserve) {
  const checked = preserve ? [...get('review').querySelectorAll('input')].map((n) => n.checked) : []
  const opened = preserve ? [...get('shots').querySelectorAll('details')].map((n) => n.open) : []
  current = p
  get('resultTitle').textContent = p.structure + ' · ' + p.brief.duration + 's'
  get('status').textContent = p.status + ' · ' + p.evidenceStatus
  for (const id of ['timeline', 'shots', 'review']) get(id).replaceChildren()
  p.shots.forEach((s, i) => {
    const seg = make('span', '', s.line === 'B' ? 'other' : '')
    seg.style.flexGrow = String(s.duration)
    get('timeline').append(seg)
    const card = make('article', '', 'shot')
    const details = make('details', '')
    details.open = !!opened[i]
    details.append(make('summary', ui.text('口播、素材与验收', 'Narration, materials and review')))
    for (const [key, z, e] of [
      ['voiceover', '口播', 'Narration'],
      ['material', '素材', 'Footage'],
      ['continuity', '连续性', 'Continuity'],
      ['check', '验收', 'Check'],
    ]) {
      details.append(make('p', ui.text(z, e) + ' · ' + s[key]))
    }
    card.append(
      make('small', s.start + '–' + s.end + 's / ' + s.line + ' / ' + s.framing),
      make('h4', s.beat),
      make('p', s.visual),
      make('p', ui.text('声音', 'Audio') + ' · ' + s.sound),
      details,
    )
    get('shots').append(card)
  })
  p.review.forEach((text, i) => {
    const label = make('label', '')
    const c = document.createElement('input')
    c.type = 'checkbox'
    c.id = 'qc' + i
    c.checked = !!checked[i]
    label.append(c, make('span', text))
    get('review').append(label)
  })
  disabled(false)
}
function clearError() {
  const field = form.querySelector('[aria-invalid="true"]')
  field?.removeAttribute('aria-invalid')
  field?.removeAttribute('aria-describedby')
  get('error').textContent = ''
  if (field) form.append(get('error'))
}
function requireText(field) {
  field.after(get('error'))
  const label = field.labels[0].textContent.replace(/\s*\*$/, '')
  field.setAttribute('aria-invalid', 'true')
  field.setAttribute('aria-describedby', 'error')
  get('error').textContent = ui.text(
    '请填写“' + label + '”' + (field.value ? '，不能只填空格。' : '。'),
    label + ' is required.' + (field.value ? ' Use text, not just spaces.' : ''),
  )
}
function validateText() {
  clearError()
  const blank = Array.from(form.querySelectorAll('[required]')).find((field) => !field.value.trim())
  if (blank) {
    current = null
    disabled(true)
    requireText(blank)
    blank.focus()
    return false
  }
  return true
}
// Native validation runs before submit and uses the browser's language.
form.addEventListener('invalid', (event) => {
  if (!event.target.validity.valueMissing) return
  event.preventDefault()
  if (event.target === form.querySelector(':invalid')) validateText()
}, true)
function generate(preserve = false) {
  if (!validateText()) return
  try {
    render(localizePlan(NolanDirector.makePlan(Object.fromEntries(new FormData(form)))), preserve)
  } catch (error) {
    current = null
    disabled(true)
    get('error').textContent = ui.text(
      error.message,
      'Check the required text, duration, structure and aspect ratio.',
    )
  }
}
function invalidate() {
  clearError()
  current = null
  disabled(true)
  get('status').textContent = ui.text(
    '输入已改动，请重新生成方案。',
    'The brief changed. Generate a new plan before exporting.',
  )
}
form.onsubmit = (event) => {
  event.preventDefault()
  generate()
  if (current && matchMedia('(max-width: 800px)').matches) get('plan').focus()
}
form.oninput = (event) => {
  touched.add(event.target.id)
  if (event.target.id === 'mode') chooseFrame(0)
  else if (event.target.id === 'duration') renderStrip()
  invalidate()
}
document.querySelectorAll('[data-mode]').forEach(
  (b) =>
    (b.onclick = () => {
      get('mode').value = b.dataset.mode
      chooseFrame(0)
      if (current) generate(true)
    }),
)
function save(json) {
  if (!current) return
  const data = json ? JSON.stringify(current, null, 2) : markdown(current)
  const url = URL.createObjectURL(
    new Blob([data], { type: (json ? 'application/json' : 'text/markdown') + ';charset=utf-8' }),
  )
  const a = document.createElement('a')
  a.download = 'nolanvideo-plan.' + (json ? 'json' : 'md')
  a.href = url
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
get('exportMd').onclick = () => save(false)
get('exportJson').onclick = () => save(true)
function localize() {
  for (const [key, pair] of Object.entries(defaults)) if (!touched.has(key)) get(key).value = ui.text(...pair)
  renderStrip()
  if (current) generate(true)
  else {
    const invalid = form.querySelector('[aria-invalid="true"]')
    invalidate()
    if (invalid) requireText(invalid)
  }
}
document.addEventListener('localechange', localize)
get('duration').value = '60'
localize()
generate()
form.removeAttribute('inert')
form.querySelector('button[type="submit"]').disabled = false
get('brief-load').hidden = true
