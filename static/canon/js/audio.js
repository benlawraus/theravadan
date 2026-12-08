/* Highlight the verse being read while the page audio plays; clicking a verse
   plays from it. Timings are in #audio-timing as [{id, start, end}] sorted by
   start, where id is the verse container's id. */
(function () {
  const audio = document.querySelector('audio.page-audio');
  const data = document.getElementById('audio-timing');
  if (!audio || !data) return;
  const segments = JSON.parse(data.textContent);
  const starts = new Map(segments.map(s => [s.id, s.start]));
  let current = null;

  // Playback speed: 0.8 unless the reader chose another, which is remembered.
  const speed = document.querySelector('select.audio-speed');
  const SPEED_KEY = 'audio-speed';
  if (speed) {
    const saved = localStorage.getItem(SPEED_KEY);
    if (saved && [...speed.options].some(o => o.value === saved)) speed.value = saved;
    const apply = () => {
      audio.defaultPlaybackRate = audio.playbackRate = Number(speed.value);
    };
    apply();
    // Setting src or loading resets the rate in some browsers.
    audio.addEventListener('loadedmetadata', apply);
    speed.addEventListener('change', () => {
      localStorage.setItem(SPEED_KEY, speed.value);
      apply();
    });
  }

  // The segment being read at time t: the last one to have started, so the
  // highlight stays on a line through the pause after it.
  function segmentAt(t) {
    let found = null;
    for (const s of segments) {
      if (s.start > t) break;
      found = s;
    }
    return found;
  }

  function highlight(segment) {
    const el = segment ? document.getElementById(segment.id) : null;
    if (el === current) return;
    if (current) current.classList.remove('audio-current');
    current = el;
    if (!el) return;
    el.classList.add('audio-current');
    // Scroll only when the line is off screen, so reading along is not jolted.
    const box = el.getBoundingClientRect();
    if (!audio.paused && (box.top < 0 || box.bottom > window.innerHeight)) {
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }

  // The one control: pauses while playing, otherwise resumes where it stopped.
  const toggle = document.querySelector('button.audio-toggle');
  if (toggle) {
    toggle.addEventListener('click', () => (audio.paused ? audio.play() : audio.pause()));
    const label = () => {
      toggle.textContent = audio.paused ? 'Click verse to play' : 'Pause';
    };
    audio.addEventListener('play', label);
    audio.addEventListener('pause', label);
    audio.addEventListener('ended', label);
  }

  audio.addEventListener('timeupdate', () => highlight(segmentAt(audio.currentTime)));
  audio.addEventListener('ended', () => highlight(null));

  // A click while a comment is open only closes the comment. The popover is
  // already closed by the time the click arrives, so note it on pointerdown.
  let closingComment = false;
  document.addEventListener('pointerdown', () => {
    closingComment = !!document.querySelector('.comment-popover:popover-open');
  }, true);

  document.addEventListener('click', event => {
    if (closingComment) return;
    // Leave links, comment buttons, toggles and text selection alone.
    if (event.target.closest('a, button, input, label, [popover]')) return;
    if (!window.getSelection().isCollapsed) return;
    const verse = event.target.closest('.verse-container');
    if (!verse || !starts.has(verse.id)) return;
    audio.currentTime = starts.get(verse.id);
    audio.play();
  });
})();
