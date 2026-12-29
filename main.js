const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const root = document.documentElement
const t = (en, zh) => root.lang === 'en' ? en : zh
function setMenu(open) {
  $('#nav').classList.toggle('open', open)
  $('#menu').setAttribute('aria-expanded', open)
}
$('#menu').onclick = () => setMenu(!$('#nav').classList.contains('open'))
document.addEventListener('click', e => { if (!e.target.closest('#menu')) setMenu(false) })
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#nav').classList.contains('open')) {
    setMenu(false)
    $('#menu').focus()
  }
})
const links = all('nav a')
function highlight(){
  let selected = links[0]
  const threshold = $('header').getBoundingClientRect().bottom + 8
  for(const link of links) {
    if($(link.hash).getBoundingClientRect().top < threshold) selected = link
    link.removeAttribute('aria-current')
  }
  if (innerHeight + scrollY >= root.scrollHeight - 2) selected = links.at(-1)
  const requested = links.find(link => link.hash === location.hash)
  if (requested) {
    const rect = $(requested.hash).getBoundingClientRect()
    const active = $(selected.hash).getBoundingClientRect()
    if (rect.top >= 0 && rect.top < innerHeight && (Math.abs(rect.top - active.top) < 2 || innerHeight + scrollY >= root.scrollHeight - 2)) selected = requested
  }
  selected.setAttribute('aria-current','location')
}
function labels() {
  $('#theme').ariaLabel = root.dataset.theme === 'dark' ? t('Light mode','浅色模式') : t('Dark mode','深色模式')
  $('#menu').ariaLabel = t('Navigation menu','导航菜单')
  $('#dismiss').ariaLabel = t('Close','关闭')
  $('#language').ariaLabel = t('切换至中文','Switch to English')
  $('.expand span[lang=en]').textContent = $('#archive').hidden ? 'View all news' : 'Show less'
  $('.expand span[lang=zh-CN]').textContent = $('#archive').hidden ? '全部动态' : '收起动态'
  highlight()
}
$('#language').onclick = () => {
  const current = $('nav [aria-current]'), y = $(current.hash).getBoundingClientRect().top
  root.lang = t('zh-CN','en')
  try {localStorage.zwLanguage = root.lang} catch {}
  if (window.scrollY > 60) window.scrollBy({top:$(current.hash).getBoundingClientRect().top-y,behavior:'instant'})
  labels()
}
$('#theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  try {localStorage.zwTheme = root.dataset.theme} catch {}
  labels()
}
$('.expand').onclick = () => {
  $('#archive').hidden = !$('#archive').hidden
  $('.expand').setAttribute('aria-expanded', !$('#archive').hidden)
  labels()
}
const more = $('#morePapers')
let expanded = false, filter = 'all'
function refreshPapers(){
  const batch = 6
  const papers = all('article')
  const visible = papers.filter(p => filter === 'all' || p.dataset.group.split(' ').includes(filter))
  for(const p of papers) p.hidden = !visible.includes(p) || (!expanded && visible.indexOf(p) >= batch)
  more.hidden = visible.length <= batch
  more.setAttribute('aria-expanded',expanded)
  more.querySelector('[lang=en]').textContent = expanded ? 'Show less' : 'Show all ' + visible.length + ' papers'
  more.querySelector('[lang=zh-CN]').textContent = expanded ? '收起论文' : '查看全部 ' + visible.length + ' 篇论文'
}
more.onclick = () => {
  expanded = !expanded
  refreshPapers()
  if(!expanded) $('#publications').scrollIntoView()
}
for (const button of all('[data-filter]')){
  button.onclick = () => {
    for (const b of all('[data-filter]')) b.setAttribute('aria-pressed',button === b)
    filter = button.dataset.filter
    expanded = false
    refreshPapers()
  }
}
refreshPapers()
const modal = $('dialog'), copy = $('#copy'), detail = $('#detail')
for (const button of all('[data-bib],[data-figure]')) {
  button.onclick = () => {
    detail.replaceChildren()
    const article = button.closest('article')
    copy.hidden = Boolean(button.dataset.figure)
    if (copy.hidden) {
      $('#detailTitle').textContent = button.dataset.figure
      detail.append(article.querySelector('template:not(.bib)').content.cloneNode(true))
    } else {
      $('#detailTitle').textContent = 'BibTeX'
      const pre = document.createElement('pre')
      pre.textContent = article.querySelector('.bib').content.textContent
      detail.append(pre)
      copy.textContent = t('Copy BibTeX','复制 BibTeX')
    }
    modal.showModal()
  }
}
copy.onclick = async () => {
  const pre = detail.querySelector('pre')
  try {
    await navigator.clipboard.writeText(pre.textContent)
    copy.textContent = t('Copied','已复制')
  } catch {
    const range = document.createRange()
    range.selectNodeContents(pre)
    const selection = getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    copy.textContent = t('Text selected · Press Ctrl/Cmd + C','已选中，请按 Ctrl/Cmd + C')
  }
}
$('#dismiss').onclick = () => modal.close()
modal.addEventListener('click',e => {
  const rect = modal.getBoundingClientRect()
  if(e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) modal.close()
})
addEventListener('scroll',highlight,{passive:true})
addEventListener('resize',highlight)
addEventListener('hashchange',highlight)
labels()
