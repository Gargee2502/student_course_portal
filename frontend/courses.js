requireLogin();

let allCourses  = [];
let enrolledSet = new Set();
let pending     = null; 

document.addEventListener('DOMContentLoaded', async () => {
  await Promise.all([loadCourses(), loadMyEnrollments()]);
  renderCourses(allCourses);
});

async function loadCourses() {
  try {
    const { ok, data } = await api('/courses');
    if (ok) allCourses = data.courses;
  } catch { showAlert('pageAlert', 'Failed to load courses.'); }
}

async function loadMyEnrollments() {
  try {
    const { ok, data } = await api('/enrollments/my-courses');
    if (ok) enrolledSet = new Set(data.enrollments.map(e => e.course._id));
  } catch { /* silent */ }
}

function renderCourses(list) {
  const grid  = document.getElementById('coursesGrid');
  const count = document.getElementById('countLabel');

  count.textContent = `Showing ${list.length} course${list.length !== 1 ? 's' : ''}`;

  if (list.length === 0) {
    grid.innerHTML = `<div class="empty"><div class="empty-icon"></div>
      <p>No courses available.</p></div>`;
    return;
  }

  grid.innerHTML = list.map(c => {
    const isEnrolled = enrolledSet.has(c._id);
    const isFull     = c.enrolled >= c.capacity;
    const avail      = c.capacity - c.enrolled;
    const pct        = Math.min(100, Math.round((c.enrolled / c.capacity) * 100));
    const barColor   = pct >= 90 ? '#e53935' : pct >= 70 ? '#fb8c00' : '#43a047';

    let btnHtml;
    if (isEnrolled) {
      btnHtml = `<button class="btn btn-success btn-sm btn-block" disabled>Enrolled</button>`;
    } else if (isFull) {
      btnHtml = `<button class="btn btn-sm btn-block" style="background:var(--gray-200);color:var(--gray-700);" disabled>Full</button>`;
    } else {
      btnHtml = `<button class="btn btn-brown btn-sm btn-block"
        onclick="showEnrollModal('${c._id}','${esc(c.title)}')">Enroll</button>`;
    }

    return `
      <div class="course-card">
        <div class="course-card-top">
          <span class="course-code-badge">${esc(c.courseCode)}</span>
          <span class="credits-badge">${c.credits} Credits</span>
        </div>
        <div class="course-card-body">
          <div class="course-title">${esc(c.title)}</div>
          <div class="course-detail">${esc(c.instructor)}</div>
          <div class="course-detail">${esc(c.department || '—')}</div>
          <div class="course-detail">${esc(c.schedule || 'TBA')}</div>
          <div class="seat-bar-wrap">
            <div class="seat-bar-label">${avail} / ${c.capacity} seats left</div>
            <div class="seat-bar">
              <div class="seat-bar-fill" style="width:${pct}%; background:${barColor};"></div>
            </div>
          </div>
        </div>
        <div class="course-card-footer">${btnHtml}</div>
      </div>`;
  }).join('');
}

function filterCourses() {
  renderCourses(allCourses);
}

function clearFilter() {
  // Display all courses
  renderCourses(allCourses);
}

function showEnrollModal(courseId, title) {
  pending = courseId;
  document.getElementById('enrollModalText').textContent =
    `You are about to enroll in: "${title}". Confirm?`;
  const ov = document.getElementById('enrollOverlay');
  ov.style.display = 'flex';
}

function closeEnrollModal() {
  document.getElementById('enrollOverlay').style.display = 'none';
  pending = null;
}

async function confirmEnroll() {
  if (!pending) return;

  const btn = document.getElementById('confirmEnrollBtn');
  btn.disabled = true; btn.textContent = 'Enrolling...';

  try {
    const { ok, data } = await api('/enrollments/enroll', {
      method: 'POST',
      body:   JSON.stringify({ courseId: pending }),
    });

    if (!ok) {
      showAlert('pageAlert', data.message || 'Enrollment failed.', 'danger');
    } else {
      enrolledSet.add(pending);
      const idx = allCourses.findIndex(c => c._id === pending);
      if (idx !== -1) allCourses[idx].enrolled += 1;
      filterCourses();
      showAlert('pageAlert', data.message || 'Enrolled successfully!', 'success');
    }
  } catch {
    showAlert('pageAlert', 'Network error. Try again.', 'danger');
  } finally {
    closeEnrollModal();
    btn.disabled = false; btn.textContent = 'Confirm';
  }
}

function esc(str) {
  if (!str) return '';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}