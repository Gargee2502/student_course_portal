requireLogin();

let dropPending = null;

document.addEventListener('DOMContentLoaded', async () => {
  await Promise.all([loadProfile(), loadEnrolled()]);
});

async function loadProfile() {
  try {
    const { ok, data } = await api('/auth/me');
    if (!ok) return;
    const s = data.student;

    document.getElementById('welcomeMsg').textContent  = `Welcome, ${s.name.split(' ')[0]}!`;
    document.getElementById('navAvatar').textContent   = s.name.charAt(0).toUpperCase();
    document.getElementById('navName').textContent     = s.name;
    document.getElementById('statSem').textContent     = s.semester || '—';

    localStorage.setItem('student', JSON.stringify({
      name: s.name, email: s.email, studentId: s.studentId,
      department: s.department, semester: s.semester,
    }));
  } catch {
    showAlert('pageAlert', 'Failed to load profile.');
  }
}

async function loadEnrolled() {
  const container = document.getElementById('enrolledTable');
  container.innerHTML = `<div class="spinner-wrap"><div class="spinner"></div><p>Loading...</p></div>`;

  try {
    const { ok, data } = await api('/enrollments/my-courses');
    if (!ok) throw new Error(data.message);

    document.getElementById('statCourses').textContent = data.count;
    document.getElementById('statCredits').textContent = data.totalCredits;

    if (data.count === 0) {
      container.innerHTML = `
        <div class="empty">
          <div class="empty-icon"></div>
          <p>No courses yet. <a href="courses.html" style="color:var(--brown); font-weight:700;">Browse Courses</a></p>
        </div>`;
      return;
    }

    container.innerHTML = `
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Code</th>
              <th>Course</th>
              <th>Instructor</th>
              <th>Credits</th>
              <th>Schedule</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${data.enrollments.map(e => {
              const c = e.course;
              if (!c) return '';
              return `
                <tr>
                  <td><span class="badge badge-yellow">${c.courseCode}</span></td>
                  <td><strong style="color:var(--brown);">${c.title}</strong><br>
                      <small style="color:var(--gray-500);">${c.department || ''}</small></td>
                  <td>${c.instructor}</td>
                  <td><span class="badge badge-yellow">${c.credits}</span></td>
                  <td style="font-size:0.8rem;">${c.schedule || '—'}</td>
                  <td>
                    <button class="btn btn-danger btn-sm"
                      onclick="showDropModal('${c._id}','${c.title.replace(/'/g,"\\'")}')">
                      Drop
                    </button>
                  </td>
                </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;
  } catch {
    container.innerHTML = `<div class="empty"><p style="color:var(--danger);">Failed to load. Refresh the page.</p></div>`;
  }
}

function showDropModal(courseId, title) {
  dropPending = courseId;
  document.getElementById('dropModalText').textContent =
    `Are you sure you want to drop "${title}"?`;
  document.getElementById('dropOverlay').style.display = 'flex';
}

function closeDropModal() {
  document.getElementById('dropOverlay').style.display = 'none';
  dropPending = null;
}

async function confirmDrop() {
  if (!dropPending) return;

  const btn = document.getElementById('confirmDropBtn');
  btn.disabled = true; btn.textContent = 'Dropping...';

  try {
    const { ok, data } = await api(`/enrollments/drop/${dropPending}`, { method: 'DELETE' });

    if (!ok) {
      showAlert('pageAlert', data.message || 'Drop failed.');
    } else {
      showAlert('pageAlert', data.message || 'Course dropped.', 'success');
      await loadEnrolled();
    }
  } catch {
    showAlert('pageAlert', 'Network error. Try again.');
  } finally {
    closeDropModal();
    btn.disabled = false; btn.textContent = 'Drop Course';
  }
}