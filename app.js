// LuxeSalon Management System - Application Logic
const STORAGE_KEY = 'luxesalon_data_v1';

const defaultData = () => {
  const today = new Date().toISOString().split('T')[0];
  return {
    clients: [
      { id: 1, name: 'Sarah Jenkins', phone: '555-0192', email: 'sarah.j@example.com', notes: 'Prefers organic hair color' },
      { id: 2, name: 'Marcus Vance', phone: '555-0148', email: 'marcus.v@example.com', notes: 'Skin fade + beard trim' },
      { id: 3, name: 'Amira Khan', phone: '555-0177', email: 'amira.k@example.com', notes: 'Sensitive skin' },
      { id: 4, name: 'Chloe Bennett', phone: '555-0123', email: 'chloe.b@example.com', notes: 'Gel manicure regular' }
    ],
    services: [
      { id: 1, name: 'Signature Haircut & Blowdry', category: 'Hair', duration: 45, price: 65 },
      { id: 2, name: 'Balayage & Gloss', category: 'Hair', duration: 150, price: 185 },
      { id: 3, name: 'Hydra-Glow Facial', category: 'Skin & Facial', duration: 60, price: 110 },
      { id: 4, name: 'Luxury Gel Manicure', category: 'Nails', duration: 45, price: 45 },
      { id: 5, name: 'Beard Sculpt & Hot Towel', category: 'Hair', duration: 30, price: 35 },
      { id: 6, name: 'Bridal / Event Makeup', category: 'Makeup', duration: 90, price: 150 }
    ],
    staff: [
      { id: 1, name: 'Elena Rostova', role: 'Master Stylist', phone: '555-0201', status: 'Available' },
      { id: 2, name: 'Devon Brooks', role: 'Color Specialist', phone: '555-0202', status: 'Busy' },
      { id: 3, name: 'Maya Lin', role: 'Esthetician', phone: '555-0203', status: 'Available' },
      { id: 4, name: 'Lucas Silva', role: 'Barber & Grooming', phone: '555-0204', status: 'Off Duty' }
    ],
    appointments: [
      { id: 101, clientId: 1, serviceId: 2, staffId: 2, date: today, time: '10:30', price: 185, status: 'Scheduled', notes: 'Warm honey tones' },
      { id: 102, clientId: 2, serviceId: 5, staffId: 4, date: today, time: '11:30', price: 35, status: 'Completed', notes: '' },
      { id: 103, clientId: 3, serviceId: 3, staffId: 3, date: today, time: '14:00', price: 110, status: 'Scheduled', notes: 'Gentle cleanser only' },
      { id: 104, clientId: 4, serviceId: 4, staffId: 1, date: today, time: '15:30', price: 45, status: 'Completed', notes: 'Nude pink shade' }
    ]
  };
};

let state = loadState();

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return defaultData();
    }
  }
  const initial = defaultData();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  renderAll();
}

// Helpers
const getClient = (id) => state.clients.find(c => c.id === Number(id));
const getService = (id) => state.services.find(s => s.id === Number(id));
const getStaff = (id) => state.staff.find(st => st.id === Number(id));
const nextId = (arr) => (arr.length ? Math.max(...arr.map(x => x.id)) + 1 : 1);

function formatCurrency(val) {
  return '$' + Number(val || 0).toFixed(2);
}

// Navigation
function switchTab(tabName) {
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  document.querySelectorAll('.tab-content').forEach(sec => {
    sec.classList.toggle('active', sec.id === `tab-${tabName}`);
  });
  const titles = {
    dashboard: 'Dashboard',
    appointments: 'Appointments',
    clients: 'Clients',
    services: 'Services & Pricing',
    staff: 'Staff & Stylists',
    billing: 'Billing & Invoices'
  };
  document.getElementById('pageTitle').textContent = titles[tabName] || 'Dashboard';
  document.getElementById('sidebar').classList.remove('open');
}

document.querySelectorAll('.nav-item').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

document.getElementById('menuToggle').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

document.getElementById('quickBookBtn').addEventListener('click', () => openApptModal());

document.getElementById('resetDataBtn').addEventListener('click', () => {
  if (confirm('Reset all data back to the default demo records?')) {
    state = defaultData();
    saveState();
  }
});

// Modals
function openModal(id) {
  document.getElementById(id).classList.add('open');
}
function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

// Render Functions
function renderAll() {
  renderDashboard();
  renderAppointments();
  renderClients();
  renderServices();
  renderStaff();
  renderBilling();
}

function renderDashboard() {
  const today = new Date().toISOString().split('T')[0];
  const todayAppts = state.appointments.filter(a => a.date === today);
  const availableStaff = state.staff.filter(s => s.status === 'Available').length;
  const totalRevenue = state.appointments
    .filter(a => a.status === 'Completed')
    .reduce((sum, a) => sum + Number(a.price), 0);

  document.getElementById('kpiTodayAppts').textContent = todayAppts.length;
  document.getElementById('kpiTotalClients').textContent = state.clients.length;
  document.getElementById('kpiAvailableStaff').textContent = availableStaff;
  document.getElementById('kpiRevenue').textContent = formatCurrency(totalRevenue);

  const upcoming = [...state.appointments]
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    .slice(0, 6);

  const tbody = document.getElementById('dashboardApptsBody');
  tbody.innerHTML = upcoming.length
    ? upcoming.map(a => {
        const client = getClient(a.clientId)?.name || 'Unknown';
        const service = getService(a.serviceId)?.name || 'Service';
        const staff = getStaff(a.staffId)?.name || 'Stylist';
        return `
          <tr>
            <td><strong>${client}</strong></td>
            <td>${service}</td>
            <td>${staff}</td>
            <td>${a.date} · ${a.time}</td>
            <td><span class="badge badge-${a.status.toLowerCase()}">${a.status}</span></td>
          </tr>
        `;
      }).join('')
    : '<tr><td colspan="5">No appointments scheduled.</td></tr>';

  const staffList = document.getElementById('dashboardStaffList');
  staffList.innerHTML = state.staff.map(s => {
    const badgeClass = s.status === 'Available' ? 'available' : s.status === 'Busy' ? 'busy' : 'off';
    return `
      <div class="staff-status-row">
        <div>
          <strong>${s.name}</strong>
          <div style="font-size:0.8rem;color:var(--text-muted)">${s.role}</div>
        </div>
        <span class="badge badge-${badgeClass}">${s.status}</span>
      </div>
    `;
  }).join('');
}

function renderAppointments() {
  const query = document.getElementById('apptSearch').value.toLowerCase();
  const statusFilter = document.getElementById('apptStatusFilter').value;

  const filtered = state.appointments.filter(a => {
    const client = (getClient(a.clientId)?.name || '').toLowerCase();
    const service = (getService(a.serviceId)?.name || '').toLowerCase();
    const staff = (getStaff(a.staffId)?.name || '').toLowerCase();
    const matchesQuery = client.includes(query) || service.includes(query) || staff.includes(query);
    const matchesStatus = statusFilter === 'all' || a.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const tbody = document.getElementById('appointmentsTableBody');
  tbody.innerHTML = filtered.length
    ? filtered.map(a => {
        const client = getClient(a.clientId)?.name || 'Unknown';
        const service = getService(a.serviceId)?.name || 'Service';
        const staff = getStaff(a.staffId)?.name || 'Stylist';
        return `
          <tr>
            <td>#${a.id}</td>
            <td><strong>${client}</strong></td>
            <td>${service}</td>
            <td>${staff}</td>
            <td>${a.date}</td>
            <td>${a.time}</td>
            <td>${formatCurrency(a.price)}</td>
            <td><span class="badge badge-${a.status.toLowerCase()}">${a.status}</span></td>
            <td class="actions-cell">
              ${a.status === 'Scheduled' ? `<button class="btn btn-success btn-sm" onclick="updateApptStatus(${a.id}, 'Completed')">Complete</button>` : ''}
              ${a.status === 'Scheduled' ? `<button class="btn btn-outline btn-sm" onclick="updateApptStatus(${a.id}, 'Cancelled')">Cancel</button>` : ''}
              <button class="btn btn-danger btn-sm" onclick="deleteAppt(${a.id})">Delete</button>
            </td>
          </tr>
        `;
      }).join('')
    : '<tr><td colspan="9">No matching appointments found.</td></tr>';
}

function renderClients() {
  const query = document.getElementById('clientSearch').value.toLowerCase();
  const filtered = state.clients.filter(c =>
    c.name.toLowerCase().includes(query) || c.phone.toLowerCase().includes(query)
  );

  const tbody = document.getElementById('clientsTableBody');
  tbody.innerHTML = filtered.length
    ? filtered.map(c => `
      <tr>
        <td><strong>${c.name}</strong></td>
        <td>${c.phone}</td>
        <td>${c.email || '-'}</td>
        <td>${c.notes || '-'}</td>
        <td class="actions-cell">
          <button class="btn btn-outline btn-sm" onclick="openClientModal(${c.id})">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deleteClient(${c.id})">Delete</button>
        </td>
      </tr>
    `).join('')
    : '<tr><td colspan="5">No clients found.</td></tr>';
}

function renderServices() {
  const query = document.getElementById('serviceSearch').value.toLowerCase();
  const filtered = state.services.filter(s =>
    s.name.toLowerCase().includes(query) || s.category.toLowerCase().includes(query)
  );

  const grid = document.getElementById('servicesGrid');
  grid.innerHTML = filtered.length
    ? filtered.map(s => `
      <div class="item-card">
        <div>
          <div class="item-card-header">
            <div>
              <div class="item-category">${s.category}</div>
              <div class="item-title">${s.name}</div>
            </div>
            <div class="item-price">${formatCurrency(s.price)}</div>
          </div>
          <div class="item-meta">⏱ Duration: ${s.duration} mins</div>
        </div>
        <div class="actions-cell">
          <button class="btn btn-outline btn-sm" onclick="openServiceModal(${s.id})">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deleteService(${s.id})">Delete</button>
        </div>
      </div>
    `).join('')
    : '<p>No services found.</p>';
}

function renderStaff() {
  const query = document.getElementById('staffSearch').value.toLowerCase();
  const filtered = state.staff.filter(s =>
    s.name.toLowerCase().includes(query) || s.role.toLowerCase().includes(query)
  );

  const grid = document.getElementById('staffGrid');
  grid.innerHTML = filtered.length
    ? filtered.map(s => {
        const badgeClass = s.status === 'Available' ? 'available' : s.status === 'Busy' ? 'busy' : 'off';
        return `
          <div class="item-card">
            <div>
              <div class="item-card-header">
                <div>
                  <div class="item-title">${s.name}</div>
                  <div class="item-meta">${s.role}</div>
                </div>
                <span class="badge badge-${badgeClass}">${s.status}</span>
              </div>
              <div class="item-meta">📞 ${s.phone}</div>
            </div>
            <div class="actions-cell">
              <button class="btn btn-outline btn-sm" onclick="openStaffModal(${s.id})">Edit</button>
              <button class="btn btn-danger btn-sm" onclick="deleteStaff(${s.id})">Delete</button>
            </div>
          </div>
        `;
      }).join('')
    : '<p>No staff members found.</p>';
}

function renderBilling() {
  const completed = state.appointments.filter(a => a.status === 'Completed');
  const total = completed.reduce((sum, a) => sum + Number(a.price), 0);
  document.getElementById('billingTotalRevenue').textContent = formatCurrency(total);

  const tbody = document.getElementById('billingTableBody');
  tbody.innerHTML = completed.length
    ? completed.map(a => {
        const client = getClient(a.clientId)?.name || 'Unknown';
        const service = getService(a.serviceId)?.name || 'Service';
        const staff = getStaff(a.staffId)?.name || 'Stylist';
        return `
          <tr>
            <td>INV-${a.id}</td>
            <td>${a.date}</td>
            <td><strong>${client}</strong></td>
            <td>${service}</td>
            <td>${staff}</td>
            <td><strong>${formatCurrency(a.price)}</strong></td>
            <td>
              <button class="btn btn-outline btn-sm" onclick="viewReceipt(${a.id})">View Receipt</button>
            </td>
          </tr>
        `;
      }).join('')
    : '<tr><td colspan="7">No completed invoices yet.</td></tr>';
}

// Appointment Actions
function openApptModal() {
  document.getElementById('apptForm').reset();
  document.getElementById('apptId').value = '';
  document.getElementById('apptDate').value = new Date().toISOString().split('T')[0];
  document.getElementById('apptTime').value = '10:00';

  document.getElementById('apptClient').innerHTML = state.clients
    .map(c => `<option value="${c.id}">${c.name}</option>`).join('');
  document.getElementById('apptService').innerHTML = state.services
    .map(s => `<option value="${s.id}">${s.name} (${formatCurrency(s.price)})</option>`).join('');
  document.getElementById('apptStaff').innerHTML = state.staff
    .map(s => `<option value="${s.id}">${s.name} — ${s.role}</option>`).join('');

  openModal('apptModal');
}

document.getElementById('apptForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const serviceId = Number(document.getElementById('apptService').value);
  const service = getService(serviceId);
  const newAppt = {
    id: nextId(state.appointments),
    clientId: Number(document.getElementById('apptClient').value),
    serviceId,
    staffId: Number(document.getElementById('apptStaff').value),
    date: document.getElementById('apptDate').value,
    time: document.getElementById('apptTime').value,
    price: service ? service.price : 0,
    status: 'Scheduled',
    notes: document.getElementById('apptNotes').value.trim()
  };
  state.appointments.push(newAppt);
  saveState();
  closeModal('apptModal');
});

function updateApptStatus(id, status) {
  const appt = state.appointments.find(a => a.id === id);
  if (appt) {
    appt.status = status;
    saveState();
  }
}

function deleteAppt(id) {
  if (confirm('Delete this appointment?')) {
    state.appointments = state.appointments.filter(a => a.id !== id);
    saveState();
  }
}

// Client Actions
function openClientModal(id = null) {
  document.getElementById('clientForm').reset();
  if (id) {
    const c = getClient(id);
    document.getElementById('clientModalTitle').textContent = 'Edit Client';
    document.getElementById('clientId').value = c.id;
    document.getElementById('clientName').value = c.name;
    document.getElementById('clientPhone').value = c.phone;
    document.getElementById('clientEmail').value = c.email || '';
    document.getElementById('clientNotes').value = c.notes || '';
  } else {
    document.getElementById('clientModalTitle').textContent = 'Add Client';
    document.getElementById('clientId').value = '';
  }
  openModal('clientModal');
}

document.getElementById('clientForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const id = document.getElementById('clientId').value;
  const payload = {
    name: document.getElementById('clientName').value.trim(),
    phone: document.getElementById('clientPhone').value.trim(),
    email: document.getElementById('clientEmail').value.trim(),
    notes: document.getElementById('clientNotes').value.trim()
  };
  if (id) {
    const idx = state.clients.findIndex(c => c.id === Number(id));
    if (idx !== -1) state.clients[idx] = { ...state.clients[idx], ...payload };
  } else {
    state.clients.push({ id: nextId(state.clients), ...payload });
  }
  saveState();
  closeModal('clientModal');
});

function deleteClient(id) {
  if (confirm('Delete this client?')) {
    state.clients = state.clients.filter(c => c.id !== id);
    saveState();
  }
}

// Service Actions
function openServiceModal(id = null) {
  document.getElementById('serviceForm').reset();
  if (id) {
    const s = getService(id);
    document.getElementById('serviceModalTitle').textContent = 'Edit Service';
    document.getElementById('serviceId').value = s.id;
    document.getElementById('serviceName').value = s.name;
    document.getElementById('serviceCategory').value = s.category;
    document.getElementById('serviceDuration').value = s.duration;
    document.getElementById('servicePrice').value = s.price;
  } else {
    document.getElementById('serviceModalTitle').textContent = 'Add Service';
    document.getElementById('serviceId').value = '';
  }
  openModal('serviceModal');
}

document.getElementById('serviceForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const id = document.getElementById('serviceId').value;
  const payload = {
    name: document.getElementById('serviceName').value.trim(),
    category: document.getElementById('serviceCategory').value,
    duration: Number(document.getElementById('serviceDuration').value),
    price: Number(document.getElementById('servicePrice').value)
  };
  if (id) {
    const idx = state.services.findIndex(s => s.id === Number(id));
    if (idx !== -1) state.services[idx] = { ...state.services[idx], ...payload };
  } else {
    state.services.push({ id: nextId(state.services), ...payload });
  }
  saveState();
  closeModal('serviceModal');
});

function deleteService(id) {
  if (confirm('Delete this service?')) {
    state.services = state.services.filter(s => s.id !== id);
    saveState();
  }
}

// Staff Actions
function openStaffModal(id = null) {
  document.getElementById('staffForm').reset();
  if (id) {
    const s = getStaff(id);
    document.getElementById('staffModalTitle').textContent = 'Edit Staff Member';
    document.getElementById('staffId').value = s.id;
    document.getElementById('staffName').value = s.name;
    document.getElementById('staffRole').value = s.role;
    document.getElementById('staffPhone').value = s.phone;
    document.getElementById('staffStatus').value = s.status;
  } else {
    document.getElementById('staffModalTitle').textContent = 'Add Staff Member';
    document.getElementById('staffId').value = '';
  }
  openModal('staffModal');
}

document.getElementById('staffForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const id = document.getElementById('staffId').value;
  const payload = {
    name: document.getElementById('staffName').value.trim(),
    role: document.getElementById('staffRole').value.trim(),
    phone: document.getElementById('staffPhone').value.trim(),
    status: document.getElementById('staffStatus').value
  };
  if (id) {
    const idx = state.staff.findIndex(s => s.id === Number(id));
    if (idx !== -1) state.staff[idx] = { ...state.staff[idx], ...payload };
  } else {
    state.staff.push({ id: nextId(state.staff), ...payload });
  }
  saveState();
  closeModal('staffModal');
});

function deleteStaff(id) {
  if (confirm('Remove this staff member?')) {
    state.staff = state.staff.filter(s => s.id !== id);
    saveState();
  }
}

// Receipt
function viewReceipt(apptId) {
  const a = state.appointments.find(x => x.id === apptId);
  if (!a) return;
  const client = getClient(a.clientId)?.name || 'Walk-in Client';
  const service = getService(a.serviceId)?.name || 'Salon Service';
  const staff = getStaff(a.staffId)?.name || 'Stylist';

  document.getElementById('receiptBody').innerHTML = `
    <div class="receipt-box">
      <div style="text-align:center;margin-bottom:1rem;">
        <strong style="font-size:1.1rem;">LuxeSalon</strong><br/>
        <span style="color:var(--text-muted);font-size:0.8rem;">Invoice #INV-${a.id}</span>
      </div>
      <div class="receipt-row"><span>Date:</span><span>${a.date} ${a.time}</span></div>
      <div class="receipt-row"><span>Client:</span><span>${client}</span></div>
      <div class="receipt-row"><span>Stylist:</span><span>${staff}</span></div>
      <div class="receipt-row"><span>Service:</span><span>${service}</span></div>
      <div class="receipt-row receipt-total"><span>Total Paid:</span><span>${formatCurrency(a.price)}</span></div>
    </div>
  `;
  openModal('receiptModal');
}

// Search & Filter Listeners
['apptSearch', 'apptStatusFilter'].forEach(id =>
  document.getElementById(id).addEventListener('input', renderAppointments)
);
document.getElementById('clientSearch').addEventListener('input', renderClients);
document.getElementById('serviceSearch').addEventListener('input', renderServices);
document.getElementById('staffSearch').addEventListener('input', renderStaff);

// Init
document.getElementById('currentDate').textContent = new Date().toLocaleDateString('en-US', {
  weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'
});
renderAll();
