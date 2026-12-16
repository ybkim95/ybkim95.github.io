const root = document.documentElement;
const theme = document.querySelector('#theme-toggle');
theme.hidden = false;
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch {}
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
const topics = filters.querySelector('select');
const modes = filters.querySelectorAll('button');
const viewAll = section.querySelector('.view-all');
function filterProjects(topic) {
  let count = 0;
  projects.forEach(project => {
    project.hidden = topic !== 'All' && !project.dataset.topics.split(' ').includes(topic);
    if (!project.hidden) count++;
  });
  for (const button of modes) {
    button.setAttribute('aria-pressed', button.textContent === topic);
  }
  topics.value = topic === 'Selected' || topic === 'All' ? '' : topic;
  viewAll.hidden = topic === 'All';
  section.querySelector('#project-status').textContent = count + ' projects shown';
}
filters.hidden = false;
topics.addEventListener('change', () => filterProjects(topics.value || 'All'));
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
const youtube = dialog.querySelector('iframe');
const figure = dialog.querySelector('img');
if (dialog.showModal) {
  for (const link of section.querySelectorAll('[data-demo], .zoom')) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const id = link.dataset.youtube;
      const isVideo = link.hasAttribute('data-demo');
      const article = link.closest('article');
      demo.hidden = !isVideo || !!id;
      youtube.hidden = !id;
      figure.hidden = isVideo;
      if (id) {
        youtube.title = link.getAttribute('aria-label');
        youtube.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1';
      } else if (isVideo) {
        demo.setAttribute('aria-label', article.querySelector('h3').textContent);
        demo.poster = article.querySelector('img').src;
        if (article.dataset.captions) {
          const track = document.createElement('track');
          track.kind = 'captions';
          track.srclang = 'en';
          track.label = 'English';
          track.default = true;
          track.src = article.dataset.captions;
          demo.append(track);
        }
        demo.src = link.href;
      } else {
        figure.src = link.href;
        figure.alt = link.querySelector('img').alt;
      }
      dialog.showModal();
      if (!demo.hidden) demo.play().catch(() => { /* Native controls remain available. */ });
    });
  }
  dialog.addEventListener('close', () => {
    demo.pause();
    demo.replaceChildren();
    youtube.removeAttribute('src');
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}
