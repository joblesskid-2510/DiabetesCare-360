/**
 * DiabetesCare 360 - Main Dashboard JavaScript Application
 * Connected to Express REST API backend.
 */

(function () {
  'use strict';

  const API_BASE = ''; // Same origin

  /* ==========================================================================
     1. GLOBAL APPLICATION STATE
     ========================================================================== */
  const state = {
    theme: 'light',
    currentPage: 'home',
    currentUser: {
      name: 'John Doe',
      role: 'Patient',
      avatar: 'JD',
      email: 'demo@diabetescare.com'
    },
    patients: [],
    medications: [],
    appointments: [],
    sugarLog: [],
    dietPlan: [
      { meal: 'Breakfast', time: '7:30 AM', items: 'Vegetable oats + boiled egg whites + green tea', cal: 380, carbs: '45g', protein: '18g', fat: '8g' },
      { meal: 'Lunch', time: '1:00 PM', items: '2 multigrain rotis, dal, sautéed greens, cucumber salad', cal: 510, carbs: '65g', protein: '22g', fat: '12g' },
      { meal: 'Dinner', time: '8:00 PM', items: 'Grilled paneer/fish, steamed vegetables, small bowl of brown rice', cal: 480, carbs: '40g', protein: '30g', fat: '10g' }
    ],
    exercises: [],
    notifications: [
      { id: 1, type: 'warning', title: 'Blood Sugar Alert', msg: "Rakesh Mehta's glucose level logged at 198 mg/dL.", time: '10 min ago', read: false },
      { id: 2, type: 'info', title: 'Upcoming Appointment', msg: 'Schedule check-up with Dr. Kavita Nair tomorrow at 10:30 AM.', time: '1 hour ago', read: false },
      { id: 3, type: 'medication', title: 'Medication Due', msg: 'Time to take Insulin Glargine reminder is active.', time: '2 hours ago', read: true }
    ],
    activeTab: 'diet',
    charts: {}
  };

  /* ==========================================================================
     2. BACKEND API CALLS
     ========================================================================== */
  async function fetchInitialData() {
    try {
      const [patientsRes, medsRes, apptsRes, sugarRes, exRes] = await Promise.all([
        fetch(`${API_BASE}/api/patients`),
        fetch(`${API_BASE}/api/medications`),
        fetch(`${API_BASE}/api/appointments`),
        fetch(`${API_BASE}/api/sugar-logs`),
        fetch(`${API_BASE}/api/exercises`)
      ]);

      if (patientsRes.ok) state.patients = await patientsRes.json();
      if (medsRes.ok) state.medications = await medsRes.json();
      if (apptsRes.ok) state.appointments = await apptsRes.json();
      if (sugarRes.ok) state.sugarLog = await sugarRes.json();
      if (exRes.ok) state.exercises = await exRes.json();
    } catch (err) {
      console.warn('Backend API not available, loading fallback data', err);
    } finally {
      // Ensure fallback data is present if empty
      if (!state.patients.length) {
        state.patients = [
          { id: 1, name: 'Ananya Rao', age: 52, type: 'Type 2', sugar: 142, status: 'stable', contact: '+91 98xxxxx210', lastVisit: '2026-07-28', a1c: 6.8 },
          { id: 2, name: 'Rakesh Mehta', age: 61, type: 'Type 2', sugar: 198, status: 'critical', contact: '+91 98xxxxx884', lastVisit: '2026-07-30', a1c: 8.2 },
          { id: 3, name: 'Sara Iqbal', age: 34, type: 'Type 1', sugar: 110, status: 'stable', contact: '+91 90xxxxx112', lastVisit: '2026-07-25', a1c: 5.9 }
        ];
      }
      if (!state.medications.length) {
        state.medications = [
          { id: 1, name: 'Metformin 500mg', dosage: '1 tablet', time: '08:00 AM', category: 'Oral', color: '#0066FF', taken: true },
          { id: 2, name: 'Insulin Glargine', dosage: '20 units', time: '09:00 PM', category: 'Insulin', color: '#00C853', taken: false }
        ];
      }
      if (!state.appointments.length) {
        state.appointments = [
          { id: 1, doc: 'Dr. Kavita Nair · Endocrinologist', date: '2026-08-04', time: '10:30 AM', type: 'Follow-up' }
        ];
      }
      if (!state.sugarLog.length) {
        state.sugarLog = [
          { day: 'Mon', val: 118 }, { day: 'Tue', val: 132 }, { day: 'Wed', val: 105 },
          { day: 'Thu', val: 150 }, { day: 'Fri', val: 128 }, { day: 'Sat', val: 112 }, { day: 'Sun', val: 121 }
        ];
      }
      if (!state.exercises.length) {
        state.exercises = [
          { id: 1, name: 'Morning Walk', duration: '30 min', cal: 150, type: 'Cardio', icon: '🚶', completed: true }
        ];
      }
      renderAllComponents();
      refreshActiveCharts();
    }
  }
  }

  function renderAllComponents() {
    renderMedicationsList();
    renderPatientsList();
    renderAppointmentsList();
    renderDietAndExercises();
    renderNotificationsDropdown();
  }

  /* ==========================================================================
     3. APP INITIALIZATION
     ========================================================================== */
  function init() {
    initTheme();
    initRouting();
    initMobileSidebar();
    initNotificationsPanel();
    initUserMenu();
    setupGlobalEventListeners();
    
    fetchInitialData();
    
    // Set Current Date in Header
    const dateEl = document.getElementById('current-date');
    if (dateEl) {
      dateEl.textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    }
  }

  /* ==========================================================================
     4. THEME MANAGEMENT
     ========================================================================== */
  function initTheme() {
    const savedTheme = localStorage.getItem('dc360-theme') || 'light';
    setTheme(savedTheme);

    const themeToggleBtn = document.querySelector('.theme-toggle');
    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', () => {
        const nextTheme = state.theme === 'light' ? 'dark' : 'light';
        setTheme(nextTheme);
      });
    }
  }

  function setTheme(theme) {
    state.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('dc360-theme', theme);

    const icon = document.querySelector('.theme-toggle i');
    if (icon) {
      icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
    }

    refreshActiveCharts();
  }

  /* ==========================================================================
     5. SPA ROUTING
     ========================================================================== */
  function initRouting() {
    const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
    navItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        const page = item.getAttribute('data-page');
        if (page) navigateTo(page);
      });
    });

    window.addEventListener('hashchange', handleHashRouting);
    handleHashRouting();
  }

  function handleHashRouting() {
    const hash = window.location.hash.replace('#', '') || 'home';
    navigateTo(hash, false);
  }

  function navigateTo(pageId, updateHash = true) {
    if (pageId === 'logout') {
      doLogout();
      return;
    }

    state.currentPage = pageId;

    document.querySelectorAll('.page').forEach(page => {
      page.classList.remove('active');
    });

    const activePage = document.getElementById(`page-${pageId}`);
    if (activePage) {
      activePage.classList.add('active');
    }

    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
      item.classList.toggle('active', item.getAttribute('data-page') === pageId);
    });

    if (updateHash) {
      window.location.hash = pageId;
    }

    if (pageId === 'login') {
      document.body.classList.add('login-active');
    } else {
      document.body.classList.remove('login-active');
    }

    setTimeout(() => {
      refreshActiveCharts();
    }, 50);

    window.scrollTo({ top: 0, behavior: 'smooth' });
    closeMobileSidebar();
  }

  /* ==========================================================================
     6. NOTIFICATIONS PANEL
     ========================================================================== */
  function initNotificationsPanel() {
    const bellBtn = document.querySelector('.notification-bell');
    const dropdown = document.querySelector('.notification-dropdown');
    
    if (bellBtn && dropdown) {
      bellBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('open');
      });

      document.addEventListener('click', (e) => {
        if (!dropdown.contains(e.target) && !bellBtn.contains(e.target)) {
          dropdown.classList.remove('open');
        }
      });
    }

    const markAllBtn = document.querySelector('.mark-all-read');
    if (markAllBtn) {
      markAllBtn.addEventListener('click', () => {
        state.notifications.forEach(n => n.read = true);
        renderNotificationsDropdown();
        showToast('All notifications marked as read', 'success');
      });
    }
  }

  function renderNotificationsDropdown() {
    const list = document.querySelector('.notification-list');
    const badge = document.getElementById('notifCount') || document.querySelector('.notification-count');
    
    if (!list) return;

    const unreadCount = state.notifications.filter(n => !n.read).length;
    if (badge) {
      badge.textContent = unreadCount;
      badge.classList.toggle('hidden', unreadCount === 0);
    }

    if (state.notifications.length === 0) {
      list.innerHTML = `<div style="padding: 20px; text-align: center; color: var(--text-secondary); font-size: 13px;">No notifications</div>`;
      return;
    }

    list.innerHTML = state.notifications.map(n => `
      <div class="notification-item ${n.read ? '' : 'unread'}" data-id="${n.id}">
        <div class="notif-icon">${n.type === 'warning' ? '⚠️' : n.type === 'medication' ? '💊' : '📅'}</div>
        <div class="notif-content">
          <div class="notif-title">${n.title}</div>
          <div class="notif-message">${n.msg}</div>
          <div class="notif-time">${n.time}</div>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('.notification-item').forEach(item => {
      item.addEventListener('click', () => {
        const id = parseInt(item.getAttribute('data-id'));
        const notif = state.notifications.find(n => n.id === id);
        if (notif) {
          notif.read = true;
          renderNotificationsDropdown();
          showToast(`Checked: ${notif.title}`, 'info');
        }
      });
    });
  }

  /* ==========================================================================
     7. USER MENU & AUTH
     ========================================================================== */
  function initUserMenu() {
    const userMenu = document.querySelector('.user-menu');
    const dropdown = document.querySelector('.user-dropdown');

    if (userMenu && dropdown) {
      userMenu.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('open');
      });

      document.addEventListener('click', (e) => {
        if (!dropdown.contains(e.target) && !userMenu.contains(e.target)) {
          dropdown.classList.remove('open');
        }
      });
    }

    document.querySelectorAll('.logout-btn').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        doLogout();
      });
    });
  }

  function doLogout() {
    showToast('Logged out successfully', 'info');
    navigateTo('login');
  }

  function doLogin() {
    const email = document.getElementById('login-email').value || 'demo@diabetescare.com';
    showToast(`Welcome back, ${email}!`, 'success');
    navigateTo('dashboard');
  }

  /* ==========================================================================
     8. TOAST & MODALS
     ========================================================================== */
  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    let icon = 'ℹ️';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '❌';
    if (type === 'warning') icon = '⚠️';

    toast.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <span class="toast-message">${message}</span>
      <button class="toast-close"><i class="fas fa-times"></i></button>
    `;

    container.appendChild(toast);

    toast.querySelector('.toast-close').addEventListener('click', () => {
      removeToast(toast);
    });

    setTimeout(() => {
      removeToast(toast);
    }, 4000);
  }

  function removeToast(toast) {
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    });
  }

  function openModal(title, bodyHTML, actions = []) {
    const overlay = document.getElementById('modal-overlay');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');
    const modalFooter = document.getElementById('modal-footer');

    if (!overlay || !modalTitle || !modalBody || !modalFooter) return;

    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHTML;

    if (actions.length === 0) {
      modalFooter.style.display = 'none';
    } else {
      modalFooter.style.display = 'flex';
      modalFooter.innerHTML = actions.map((act, i) => `
        <button class="btn ${act.class || 'btn-secondary'}" data-index="${i}">${act.label}</button>
      `).join('');

      modalFooter.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.getAttribute('data-index'));
          actions[idx].onClick();
        });
      });
    }

    overlay.classList.add('open');
  }

  function closeModal() {
    const overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.classList.remove('open');
  }

  /* ==========================================================================
     9. COMPONENT RENDERING & BACKEND ACTIONS
     ========================================================================== */
  
  // -- MEDICATIONS --
  function renderMedicationsList() {
    const listContainer = document.getElementById('medication-list');
    if (!listContainer) return;

    listContainer.innerHTML = state.medications.map(med => `
      <div class="medication-card">
        <div class="med-color-bar" style="background-color: ${med.color}"></div>
        <div class="med-info">
          <div class="med-name">${med.name}</div>
          <div class="med-dosage">${med.dosage} (${med.category})</div>
          <div class="med-schedule"><i class="far fa-clock"></i> Scheduled: ${med.time}</div>
        </div>
        <div class="med-actions">
          ${med.taken 
            ? `<span class="pill green med-taken"><i class="fas fa-check"></i> Taken</span>`
            : `<button class="btn med-take" data-id="${med.id}">Take</button>`
          }
          <button class="btn btn-outline med-skip" data-id="${med.id}">×</button>
        </div>
      </div>
    `).join('');

    listContainer.querySelectorAll('.med-take').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = parseInt(btn.getAttribute('data-id'));
        try {
          const res = await fetch(`${API_BASE}/api/medications/${id}/toggle`, { method: 'PATCH' });
          if (res.ok) {
            const updated = await res.json();
            const med = state.medications.find(m => m.id === id);
            if (med) med.taken = updated.taken;
            renderMedicationsList();
            showToast(`${med.name} marked as taken`, 'success');
          }
        } catch (e) {
          const med = state.medications.find(m => m.id === id);
          if (med) { med.taken = true; renderMedicationsList(); }
        }
      });
    });

    listContainer.querySelectorAll('.med-skip').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = parseInt(btn.getAttribute('data-id'));
        try {
          await fetch(`${API_BASE}/api/medications/${id}`, { method: 'DELETE' });
        } catch (e) {}
        const index = state.medications.findIndex(m => m.id === id);
        if (index > -1) {
          const name = state.medications[index].name;
          state.medications.splice(index, 1);
          renderMedicationsList();
          showToast(`${name} removed`, 'warning');
        }
      });
    });

    updateMedicationProgress();
  }

  function updateMedicationProgress() {
    const taken = state.medications.filter(m => m.taken).length;
    const total = state.medications.length;
    
    const dashboardTakenEl = document.querySelector('.stats-row .stat-card:nth-child(3) .stat-value');
    if (dashboardTakenEl) {
      dashboardTakenEl.textContent = `${taken}/${total}`;
    }

    const nextDoseEl = document.getElementById('next-dose-time');
    if (nextDoseEl) {
      const remaining = state.medications.filter(m => !m.taken);
      nextDoseEl.textContent = remaining.length > 0 ? remaining[0].time : 'Completed!';
    }
  }

  // -- PATIENTS --
  function renderPatientsList(filterQuery = '') {
    const grid = document.getElementById('patients-grid');
    const tableBody = document.getElementById('patients-table-body');
    
    if (!grid && !tableBody) return;

    const filtered = state.patients.filter(p => p.name.toLowerCase().includes(filterQuery.toLowerCase()));

    if (grid) {
      grid.innerHTML = filtered.map(p => {
        const initials = p.name.split(' ').map(n => n[0]).join('');
        const statusClass = p.status === 'stable' ? 'badge-success' : p.status === 'attention' ? 'badge-warning' : 'badge-danger';
        return `
          <div class="patient-card" data-id="${p.id}">
            <div class="patient-card-header">
              <div class="patient-avatar" style="background: linear-gradient(135deg, #0066FF, #00C853);">${initials}</div>
              <div>
                <div class="patient-name">${p.name}</div>
                <div class="patient-type">${p.type}</div>
              </div>
            </div>
            <div class="patient-details">
              <div class="patient-detail">
                <span class="patient-detail-label">Status:</span>
                <span class="badge ${statusClass}">${p.status.toUpperCase()}</span>
              </div>
              <div class="patient-detail">
                <span class="patient-detail-label">A1C Level:</span>
                <span class="patient-detail-value">${p.a1c}%</span>
              </div>
              <div class="patient-detail">
                <span class="patient-detail-label">Last Glucose:</span>
                <span class="patient-detail-value">${p.sugar} mg/dL</span>
              </div>
            </div>
          </div>
        `;
      }).join('');

      grid.querySelectorAll('.patient-card').forEach(card => {
        card.addEventListener('click', () => {
          const id = parseInt(card.getAttribute('data-id'));
          openPatientProfile(id);
        });
      });
    }

    if (tableBody) {
      tableBody.innerHTML = filtered.map(p => {
        const statusClass = p.status === 'stable' ? 'pill green' : p.status === 'attention' ? 'pill amber' : 'pill red';
        return `
          <tr>
            <td><b>${p.name}</b></td>
            <td>${p.age}</td>
            <td>${p.type}</td>
            <td>${p.sugar} mg/dL</td>
            <td><span class="${statusClass}">${p.status}</span></td>
            <td>${p.lastVisit || '2026-07-28'}</td>
            <td>Dr. Emily Chen</td>
            <td>
              <button class="btn btn-outline btn-profile" data-id="${p.id}">View</button>
            </td>
          </tr>
        `;
      }).join('');

      tableBody.querySelectorAll('.btn-profile').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = parseInt(btn.getAttribute('data-id'));
          openPatientProfile(id);
        });
      });
    }
  }

  function openPatientProfile(id) {
    const p = state.patients.find(pat => pat.id === id);
    if (!p) return;

    const patientHTML = `
      <div style="line-height: 1.8;">
        <p><b>Full Name:</b> ${p.name}</p>
        <p><b>Age:</b> ${p.age}</p>
        <p><b>Classification:</b> ${p.type}</p>
        <p><b>Clinical Status:</b> <span class="badge ${p.status === 'stable' ? 'badge-success' : p.status === 'attention' ? 'badge-warning' : 'badge-danger'}">${p.status.toUpperCase()}</span></p>
        <p><b>Latest Blood Sugar Reading:</b> ${p.sugar} mg/dL</p>
        <p><b>Estimated HbA1c Level:</b> ${p.a1c}%</p>
        <p><b>Contact Info:</b> ${p.contact}</p>
        <p><b>Last Assessment Date:</b> ${p.lastVisit || '2026-07-28'}</p>
      </div>
    `;

    openModal("Patient Clinical Profile", patientHTML, [
      { label: "Close", class: "btn-secondary", onClick: closeModal },
      { label: "Delete Patient Record", class: "btn-danger", onClick: async () => {
        try {
          await fetch(`${API_BASE}/api/patients/${id}`, { method: 'DELETE' });
        } catch (e) {}
        const index = state.patients.findIndex(pat => pat.id === id);
        if (index > -1) {
          state.patients.splice(index, 1);
          renderPatientsList();
          closeModal();
          showToast(`Patient record removed.`, 'warning');
        }
      }}
    ]);
  }

  // -- APPOINTMENTS --
  function renderAppointmentsList() {
    const apptList = document.getElementById('apptList');
    const upcomingDashboardList = document.getElementById('upcoming-appointments');
    
    if (apptList) {
      if (state.appointments.length === 0) {
        apptList.innerHTML = `<div style="text-align: center; color: var(--text-secondary); padding: 20px;">No appointments scheduled</div>`;
      } else {
        apptList.innerHTML = state.appointments.map(a => `
          <div class="appointment-card">
            <div class="appt-avatar">${a.doc.split(' ')[1] ? a.doc.split(' ')[1][0] : 'D'}</div>
            <div class="appt-info">
              <div class="appt-doctor">${a.doc}</div>
              <div class="appt-specialty">${a.type}</div>
              <div class="appt-time"><i class="far fa-calendar"></i> ${a.date} at ${a.time}</div>
            </div>
            <div class="appt-actions">
              <button class="btn btn-outline cancel-appt-btn" data-id="${a.id}" style="color: var(--danger); border-color: var(--danger);">Cancel</button>
            </div>
          </div>
        `).join('');

        apptList.querySelectorAll('.cancel-appt-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const id = parseInt(btn.getAttribute('data-id'));
            cancelAppointment(id);
          });
        });
      }
    }

    if (upcomingDashboardList) {
      if (state.appointments.length === 0) {
        upcomingDashboardList.innerHTML = `<div style="text-align: center; color: var(--text-secondary); padding: 15px;">Clear schedule</div>`;
      } else {
        upcomingDashboardList.innerHTML = state.appointments.slice(0, 3).map(a => `
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom: 1px solid var(--border-light); padding: 10px 0;">
            <div>
              <div style="font-size: 13px; font-weight:600;">${a.doc.split('·')[0]}</div>
              <div style="font-size: 11px; color: var(--text-muted);">${a.date} · ${a.time}</div>
            </div>
            <span class="badge badge-info">${a.type}</span>
          </div>
        `).join('');
      }
    }
  }

  async function cancelAppointment(id) {
    try {
      await fetch(`${API_BASE}/api/appointments/${id}`, { method: 'DELETE' });
    } catch (e) {}
    const index = state.appointments.findIndex(a => a.id === id);
    if (index > -1) {
      const removed = state.appointments.splice(index, 1)[0];
      renderAppointmentsList();
      showToast(`Appointment with ${removed.doc.split('·')[0]} cancelled.`, 'warning');
    }
  }

  // -- DIET & EXERCISE --
  function renderDietAndExercises() {
    const dietPanel = document.getElementById('dietPanel');
    const exercisePanel = document.getElementById('exercisePanel');

    if (dietPanel) {
      dietPanel.innerHTML = state.dietPlan.map(d => `
        <div class="card">
          <div style="display:flex; justify-content:space-between; margin-bottom: 10px;">
            <b>${d.meal}</b>
            <span style="font-size:12px; color: var(--text-secondary);">${d.time}</span>
          </div>
          <div style="font-size: 14px; margin-bottom:12px; color: var(--text-primary); font-weight:500;">${d.items}</div>
          <div class="meal-macros">
            <span class="meal-macro">Carbs: <span>${d.carbs}</span></span>
            <span class="meal-macro">Protein: <span>${d.protein}</span></span>
            <span class="meal-macro">Calories: <span>${d.cal} kcal</span></span>
          </div>
        </div>
      `).join('');
    }

    if (exercisePanel) {
      exercisePanel.innerHTML = `
        <div class="card" style="grid-column: span 3;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
            <h3>Logged Routine & Exercise Programs</h3>
            <button class="btn btn-primary" id="log-ex-btn">+ Log Exercise</button>
          </div>
          <div class="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Routine</th>
                  <th>Classification</th>
                  <th>Duration</th>
                  <th>Est. Burn</th>
                  <th>Adherence Status</th>
                  <th>Control Action</th>
                </tr>
              </thead>
              <tbody>
                ${state.exercises.map(ex => `
                  <tr>
                    <td><b>${ex.icon} ${ex.name}</b></td>
                    <td>${ex.type}</td>
                    <td>${ex.duration}</td>
                    <td>${ex.cal} kcal</td>
                    <td><span class="pill ${ex.completed ? 'green' : 'amber'}">${ex.completed ? 'Completed' : 'Pending'}</span></td>
                    <td>
                      ${ex.completed 
                        ? '✓ Finished' 
                        : `<button class="btn btn-outline complete-ex-btn" data-id="${ex.id}" style="padding: 4px 10px; font-size:12px; color: var(--success); border-color: var(--success);">Complete</button>`
                      }
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;

      exercisePanel.querySelectorAll('.complete-ex-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          const id = parseInt(btn.getAttribute('data-id'));
          try {
            await fetch(`${API_BASE}/api/exercises/${id}/complete`, { method: 'PATCH' });
          } catch (e) {}
          const ex = state.exercises.find(e => e.id === id);
          if (ex) {
            ex.completed = true;
            renderDietAndExercises();
            showToast(`Exercise completed: ${ex.name}`, 'success');
          }
        });
      });

      const logExBtn = document.getElementById('log-ex-btn');
      if (logExBtn) {
        logExBtn.addEventListener('click', showAddExerciseModal);
      }
    }
  }

  function showAddExerciseModal() {
    const formHTML = `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div><label>Activity Name</label><input type="text" id="addExName" placeholder="e.g. Jogging"></div>
        <div><label>Type</label><select id="addExType"><option>Cardio</option><option>Strength</option><option>Flexibility</option></select></div>
        <div><label>Duration (min)</label><input type="number" id="addExDur" placeholder="e.g. 30"></div>
        <div><label>Calories Burned (kcal)</label><input type="number" id="addExCal" placeholder="e.g. 180"></div>
      </div>
    `;

    openModal("Log Physical Activity", formHTML, [
      { label: "Cancel", class: "btn-secondary", onClick: closeModal },
      { label: "Log Exercise", class: "btn-primary", onClick: async () => {
        const name = document.getElementById('addExName').value;
        const type = document.getElementById('addExType').value;
        const duration = document.getElementById('addExDur').value;
        const cal = parseInt(document.getElementById('addExCal').value);

        if (!name || !duration || isNaN(cal)) {
          showToast('Validation Error: Fill correct fields', 'error');
          return;
        }

        try {
          const res = await fetch(`${API_BASE}/api/exercises`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, duration, cal, type })
          });
          if (res.ok) {
            const newEx = await res.json();
            state.exercises.push(newEx);
          }
        } catch (e) {
          state.exercises.push({
            id: Date.now(),
            name,
            type,
            duration: `${duration} min`,
            cal,
            icon: type === 'Cardio' ? '🏃' : type === 'Strength' ? '💪' : '🧘',
            completed: true
          });
        }

        renderDietAndExercises();
        closeModal();
        showToast('Activity logged successfully', 'success');
      }}
    ]);
  }

  /* ==========================================================================
     10. CHART ENGINE
     ========================================================================== */
  function themeColors() {
    const isDark = state.theme === 'dark';
    return {
      text: isDark ? '#E2E8F0' : '#1A1A2E',
      grid: isDark ? '#1E293B' : '#E2E8F0'
    };
  }

  function destroyChart(id) {
    if (state.charts[id]) {
      state.charts[id].destroy();
      delete state.charts[id];
    }
  }

  function refreshActiveCharts() {
    if (state.currentPage === 'dashboard') renderDashboardCharts();
    if (state.currentPage === 'blood-sugar') renderSugarPageCharts();
    if (state.currentPage === 'reports') renderReportsCharts();
  }

  function renderDashboardCharts() {
    const colors = themeColors();
    destroyChart('dashLine');
    destroyChart('dashDoughnut');

    const lineCtx = document.getElementById('bloodSugarChart');
    if (lineCtx) {
      state.charts['dashLine'] = new Chart(lineCtx, {
        type: 'line',
        data: {
          labels: state.sugarLog.map(s => s.day),
          datasets: [{
            label: 'Glucose (mg/dL)',
            data: state.sugarLog.map(s => s.val),
            borderColor: '#0066FF',
            backgroundColor: 'rgba(0, 102, 255, 0.12)',
            borderWidth: 3,
            tension: 0.4,
            fill: true
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: colors.grid }, ticks: { color: colors.text } },
            y: { grid: { color: colors.grid }, ticks: { color: colors.text } }
          }
        }
      });
    }

    const doughnutCtx = document.getElementById('activityChart');
    if (doughnutCtx) {
      state.charts['dashDoughnut'] = new Chart(doughnutCtx, {
        type: 'doughnut',
        data: {
          labels: ['Stable', 'Watch', 'Critical'],
          datasets: [{
            data: [
              state.patients.filter(p => p.status === 'stable').length || 3,
              state.patients.filter(p => p.status === 'attention').length || 1,
              state.patients.filter(p => p.status === 'critical').length || 1
            ],
            backgroundColor: ['#00C853', '#FF6D00', '#EF4444'],
            borderWidth: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { color: colors.text } } }
        }
      });
    }
  }

  function renderSugarPageCharts() {
    const colors = themeColors();
    destroyChart('sugarBar');

    const barCtx = document.getElementById('glucoseTrendChart');
    if (barCtx) {
      state.charts['sugarBar'] = new Chart(barCtx, {
        type: 'bar',
        data: {
          labels: state.sugarLog.map(s => s.day),
          datasets: [{
            label: 'mg/dL Log',
            data: state.sugarLog.map(s => s.val),
            backgroundColor: '#00C853',
            borderRadius: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: colors.grid }, ticks: { color: colors.text } },
            y: { grid: { color: colors.grid }, ticks: { color: colors.text } }
          }
        }
      });
    }
  }

  function renderReportsCharts() {
    const colors = themeColors();
    destroyChart('repBar');
    destroyChart('repRadar');

    const repBarCtx = document.getElementById('reportGlucoseChart');
    if (repBarCtx) {
      state.charts['repBar'] = new Chart(repBarCtx, {
        type: 'bar',
        data: {
          labels: ['Mar', 'Apr', 'May', 'Jun', 'Jul'],
          datasets: [{
            label: 'Avg mg/dL',
            data: [135, 129, 140, 122, 128],
            backgroundColor: '#0066FF',
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { color: colors.grid }, ticks: { color: colors.text } },
            y: { grid: { color: colors.grid }, ticks: { color: colors.text } }
          }
        }
      });
    }

    const repRadarCtx = document.getElementById('reportMedicationChart');
    if (repRadarCtx) {
      state.charts['repRadar'] = new Chart(repRadarCtx, {
        type: 'radar',
        data: {
          labels: ['Diet Plan', 'Physical Exc', 'Med Adherence', 'Sleep Ratio', 'Checkups'],
          datasets: [{
            label: 'Adherence %',
            data: [85, 70, 96, 75, 90],
            backgroundColor: 'rgba(0, 200, 83, 0.2)',
            borderColor: '#00C853',
            pointBackgroundColor: '#00C853'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { labels: { color: colors.text } } },
          scales: {
            r: {
              grid: { color: colors.grid },
              angleLines: { color: colors.grid },
              ticks: { color: colors.text, backdropColor: 'transparent' }
            }
          }
        }
      });
    }
  }

  /* ==========================================================================
     11. MOBILE SIDEBAR
     ========================================================================== */
  function initMobileSidebar() {
    const toggle = document.querySelector('.mobile-menu-toggle');
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('sidebar-overlay');

    if (toggle && sidebar && overlay) {
      toggle.addEventListener('click', () => {
        sidebar.classList.add('open');
        overlay.classList.add('open');
      });

      overlay.addEventListener('click', closeMobileSidebar);
    }
  }

  function closeMobileSidebar() {
    const sidebar = document.querySelector('.sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (sidebar && overlay) {
      sidebar.classList.remove('open');
      overlay.classList.remove('open');
    }
  }

  /* ==========================================================================
     12. EVENT LISTENERS
     ========================================================================== */
  function setupGlobalEventListeners() {
    const quickLogBtn = document.getElementById('quick-log-btn');
    if (quickLogBtn) {
      quickLogBtn.addEventListener('click', showQuickLogModal);
    }

    const addPatientBtn = document.getElementById('add-patient-btn');
    if (addPatientBtn) {
      addPatientBtn.addEventListener('click', showAddPatientModal);
    }

    const addMedBtn = document.getElementById('add-medication-btn');
    if (addMedBtn) {
      addMedBtn.addEventListener('click', showAddMedicationModal);
    }

    const modalCloseBtn = document.getElementById('modal-close');
    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeModal);
    }

    document.querySelectorAll('.tab-bar .tab-item').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.tab-bar .tab-item').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.getAttribute('data-tab');
        
        state.activeTab = target;
        document.getElementById('tab-diet').classList.toggle('active', target === 'diet');
        document.getElementById('tab-exercise').classList.toggle('active', target === 'exercise');
      });
    });

    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Support request submitted.', 'success');
        contactForm.reset();
      });
    }

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        doLogin();
      });
    }
  }

  function showQuickLogModal() {
    const formHTML = `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div><label>Fasting Glucose Value (mg/dL)</label><input type="number" id="quickSugar" placeholder="e.g. 115"></div>
        <div><label>Time Type</label><select id="quickType"><option>Fasting</option><option>Post-meal</option><option>Random</option></select></div>
      </div>
    `;

    openModal("Daily Blood Sugar Log", formHTML, [
      { label: "Close", class: "btn-secondary", onClick: closeModal },
      { label: "Save Record", class: "btn-primary", onClick: async () => {
        const val = parseInt(document.getElementById('quickSugar').value);
        const type = document.getElementById('quickType').value;
        if (isNaN(val)) {
          showToast('Validation Error: Incorrect Value', 'error');
          return;
        }
        
        try {
          const res = await fetch(`${API_BASE}/api/sugar-logs`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ val, type })
          });
          if (res.ok) {
            const newLog = await res.json();
            state.sugarLog.push(newLog);
            if (state.sugarLog.length > 7) state.sugarLog.shift();
          }
        } catch (e) {
          state.sugarLog.push({ day: 'Today', val });
          if (state.sugarLog.length > 7) state.sugarLog.shift();
        }

        renderDashboardCharts();
        closeModal();
        showToast('Glucose log saved to server', 'success');
      }}
    ]);
  }

  function showAddPatientModal() {
    const formHTML = `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div><label>Patient Full Name</label><input type="text" id="patName" placeholder="Anjali Sharma"></div>
        <div><label>Age</label><input type="number" id="patAge" placeholder="42"></div>
        <div><label>Diagnosis Type</label><select id="patType"><option>Type 1</option><option>Type 2</option><option>Gestational</option></select></div>
        <div><label>Initial Glucose (mg/dL)</label><input type="number" id="patSugar" placeholder="135"></div>
        <div><label>Contact Phone</label><input type="text" id="patContact" placeholder="+91 9876543210"></div>
      </div>
    `;

    openModal("Register New Patient Record", formHTML, [
      { label: "Cancel", class: "btn-secondary", onClick: closeModal },
      { label: "Register Patient", class: "btn-primary", onClick: async () => {
        const name = document.getElementById('patName').value;
        const age = parseInt(document.getElementById('patAge').value);
        const type = document.getElementById('patType').value;
        const sugar = parseInt(document.getElementById('patSugar').value);
        const contact = document.getElementById('patContact').value;

        if (!name || isNaN(age) || isNaN(sugar) || !contact) {
          showToast('Please correct validation issues.', 'error');
          return;
        }

        try {
          const res = await fetch(`${API_BASE}/api/patients`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, age, type, sugar, contact })
          });
          if (res.ok) {
            const newPat = await res.json();
            state.patients.push(newPat);
          }
        } catch (e) {
          state.patients.push({
            id: Date.now(),
            name, age, type, sugar,
            status: sugar > 160 ? 'critical' : sugar > 130 ? 'attention' : 'stable',
            contact, lastVisit: '2026-07-31', a1c: 6.5
          });
        }

        renderPatientsList();
        closeModal();
        showToast('Registered patient profile successfully.', 'success');
      }}
    ]);
  }

  function showAddMedicationModal() {
    const formHTML = `
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div><label>Drug/Medication Name</label><input type="text" id="medName" placeholder="Empagliflozin 10mg"></div>
        <div><label>Dosage</label><input type="text" id="medDosage" placeholder="1 tablet daily"></div>
        <div><label>Intake Time</label><input type="time" id="medTime" value="08:00"></div>
        <div><label>Classification</label><select id="medCategory"><option>Oral</option><option>Insulin</option><option>Injection</option></select></div>
      </div>
    `;

    openModal("Add Schedule Reminder", formHTML, [
      { label: "Cancel", class: "btn-secondary", onClick: closeModal },
      { label: "Add Schedule", class: "btn-primary", onClick: async () => {
        const name = document.getElementById('medName').value;
        const dosage = document.getElementById('medDosage').value;
        const timeRaw = document.getElementById('medTime').value;
        const category = document.getElementById('medCategory').value;

        if (!name || !dosage || !timeRaw) {
          showToast('Validation Error: Empty Fields', 'error');
          return;
        }

        let [hours, minutes] = timeRaw.split(':');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12;
        const formattedTime = `${hours.toString().padStart(2, '0')}:${minutes} ${ampm}`;

        try {
          const res = await fetch(`${API_BASE}/api/medications`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, dosage, time: formattedTime, category })
          });
          if (res.ok) {
            const newMed = await res.json();
            state.medications.push(newMed);
          }
        } catch (e) {
          state.medications.push({
            id: Date.now(), name, dosage, time: formattedTime, category, color: '#0066FF', taken: false
          });
        }

        renderMedicationsList();
        closeModal();
        showToast(`Scheduled medication reminder: ${name}`, 'success');
      }}
    ]);
  }

  document.addEventListener('DOMContentLoaded', init);

})();
