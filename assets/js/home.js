const root = document.documentElement;
const theme = document.querySelector('#theme-toggle');
theme.hidden = false;
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
});

const portrait = document.querySelector('.profile-video');
const motion = document.querySelector('#motion');
function syncMotion() {
  motion.title = portrait.paused ? 'Play profile video' : 'Pause profile video';
  motion.setAttribute('aria-label', motion.title);
  motion.firstElementChild.className = portrait.paused ? 'fa fa-play' : 'fa fa-pause';
}
motion.hidden = false;
syncMotion();
portrait.addEventListener('play', syncMotion);
portrait.addEventListener('pause', syncMotion);
portrait.addEventListener('error', () => { motion.hidden = true; });
motion.addEventListener('click', () => {
  if (!portrait.paused) return portrait.pause();
  if (!portrait.currentSrc) portrait.src = portrait.querySelector('source').src;
  portrait.play().catch(syncMotion);
});

const archive = document.querySelector('#archive');
if (archive) {
  const collapse = archive.querySelector('.collapse');
  collapse.hidden = false;
  collapse.addEventListener('click', () => {
    archive.open = false;
    archive.querySelector('summary').focus({ preventScroll: true });
    document.querySelector('#sec_updates').scrollIntoView();
  });
}

const section = document.querySelector('#sec_project');
const projects = section.querySelectorAll('.project');
const filters = section.querySelector('.filters');
const viewAll = section.querySelector('.view-all');
function filterProjects(topic) {
  let count = 0;
  projects.forEach(project => {
    project.hidden = topic !== 'All' && !project.dataset.topics.split(' ').includes(topic);
    if (!project.hidden) count++;
  });
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', button.textContent === topic);
  }
  viewAll.hidden = topic === 'All';
  section.querySelector('#project-status').textContent = count + ' projects shown';
}
filters.hidden = false;
filters.addEventListener('click', event => {
  if (event.target.matches('button')) filterProjects(event.target.textContent);
});
filterProjects('Selected');
viewAll.addEventListener('click', () => {
  filterProjects('All');
  filters.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  section.scrollIntoView();
});

const dialog = document.querySelector('#preview');
const demo = dialog.querySelector('video');
const figure = dialog.querySelector('img');
if (dialog.showModal) {
  for (const link of section.querySelectorAll('[data-demo], .zoom')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const isDemo = link.hasAttribute('data-demo');
      demo.hidden = !isDemo;
      figure.hidden = isDemo;
      if (isDemo) {
        if (!demo.src) demo.src = link.href;
      } else {
        figure.src = link.href;
        figure.alt = link.querySelector('img').alt;
      }
      dialog.showModal();
      if (isDemo) demo.play().catch(() => { /* Native controls remain available. */ });
    });
  }
  dialog.addEventListener('close', () => demo.pause());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}
