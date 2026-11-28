/*
  MAIN APPLICATION MODULE
  This file controls login, registration, role-based navigation,
  dashboards, event actions, application workflows and reports.
*/

// Keep track of the currently signed-in user for this browser tab.
let currentUser = null;
let activeTab = "overview";

// Small helper: find an HTML element by its ID.
const byId = (id) => document.getElementById(id);

// Read the latest copy of each collection from LocalStorage.
const getUsers = () => Storage.get("vh_users");
const getEvents = () => Storage.get("vh_events");
const getRegistrations = () => Storage.get("vh_registrations");
const getNotifications = () => Storage.get("vh_notifications");

// Save a changed collection back to LocalStorage.
const saveUsers = (items) => Storage.set("vh_users", items);
const saveEvents = (items) => Storage.set("vh_events", items);
const saveRegistrations = (items) => Storage.set("vh_registrations", items);
const saveNotifications = (items) => Storage.set("vh_notifications", items);

// Display a short message at the bottom-right of the page.
function showToast(message) {
  const toast = byId("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

// Switch between the login and registration forms.
function showAuthForm(formName) {
  byId("loginPanel").classList.toggle("hidden", formName !== "login");
  byId("registerPanel").classList.toggle("hidden", formName !== "register");
}

// Add a notification record for a particular user.
function addNotification(userId, message) {
  const notifications = getNotifications();
  notifications.unshift({
    id: Storage.makeId("n"),
    userId,
    message,
    date: new Date().toLocaleString()
  });
  saveNotifications(notifications);
}

// ------------------------------
// Registration and login
// ------------------------------

// Only volunteers can self-register. Admin and Coordinator accounts are
// created by the system for this classroom demonstration.
function registerVolunteer(event) {
  event.preventDefault(); // Stop the browser from reloading the page.

  const name = byId("regName").value.trim();
  const email = byId("regEmail").value.trim().toLowerCase();
  const phone = byId("regPhone").value.trim();
  const skills = byId("regSkills").value.trim();
  const password = byId("regPassword").value;

  // Basic validation prevents blank or incorrectly formatted details.
  if (!name || !email || !/^[0-9]{10}$/.test(phone) || password.length < 6) {
    showToast("Please check your details and try again.");
    return;
  }

  const users = getUsers();
  if (users.some(user => user.email === email)) {
    showToast("An account with this email already exists.");
    return;
  }

  users.push({
    id: Storage.makeId("u"),
    name,
    email,
    phone,
    skills,
    password, // Plain text only for this local classroom prototype.
    role: "Volunteer"
  });

  saveUsers(users);
  byId("registerForm").reset();
  showAuthForm("login");
  showToast("Account created. You can now log in.");
}

function loginUser(event) {
  event.preventDefault();

  const email = byId("loginEmail").value.trim().toLowerCase();
  const password = byId("loginPassword").value;

  // Match the entered email and password with a saved user.
  const user = getUsers().find(item => item.email === email && item.password === password);

  if (!user) {
    showToast("Incorrect email or password.");
    return;
  }

  currentUser = user;
  activeTab = "overview";
  byId("authView").classList.add("hidden");
  byId("appView").classList.remove("hidden");
  renderDashboard();
  showToast("Welcome, " + user.name + "!");
}

// End the current session and return to the login screen.
function logoutUser() {
  currentUser = null;
  byId("appView").classList.add("hidden");
  byId("authView").classList.remove("hidden");
  byId("loginForm").reset();
  showAuthForm("login");
}

// ------------------------------
// Shared dashboard helpers
// ------------------------------

// Return navigation items allowed for the signed-in role.
function getTabsForRole() {
  if (currentUser.role === "Admin") {
    return ["overview", "events", "applications", "users", "reports", "notifications"];
  }
  if (currentUser.role === "Coordinator") {
    return ["overview", "events", "applications", "reports", "notifications"];
  }
  return ["overview", "events", "my applications", "notifications", "profile"];
}

// Convert internal tab names into readable labels.
function readableTab(tab) {
  return tab.replace(/\b\w/g, letter => letter.toUpperCase());
}

// Draw the dashboard navigation and the selected page.
function renderDashboard() {
  byId("welcomeHeading").textContent = "Hello, " + currentUser.name;
  byId("roleDescription").textContent = "Manage your volunteer activities from one place.";
  byId("roleChip").textContent = currentUser.role;

  const tabs = getTabsForRole();
  byId("navTabs").innerHTML = tabs.map(tab =>
    `<button class="tab ${activeTab === tab ? "active" : ""}" data-tab="${tab}">${readableTab(tab)}</button>`
  ).join("");

  // Attach a click listener to each navigation button.
  document.querySelectorAll("[data-tab]").forEach(button => {
    button.addEventListener("click", () => {
      activeTab = button.dataset.tab;
      renderDashboard();
    });
  });

  renderActivePage();
}

// Display the correct dashboard section.
function renderActivePage() {
  const content = byId("dashboardContent");
  const pageFunctions = {
    overview: renderOverview,
    events: renderEvents,
    applications: renderApplications,
    "my applications": renderMyApplications,
    users: renderUsers,
    reports: renderReports,
    notifications: renderNotifications,
    profile: renderProfile
  };

  // A role cannot open a page that is not in its allowed navigation.
  if (!getTabsForRole().includes(activeTab)) activeTab = "overview";
  content.innerHTML = pageFunctions[activeTab]();
  attachPageActions();
}

// ------------------------------
// Overview and statistics
// ------------------------------

function renderOverview() {
  const users = getUsers();
  const events = getEvents();
  const registrations = getRegistrations();
  const myApplications = registrations.filter(item => item.userId === currentUser.id);

  let stats;
  if (currentUser.role === "Volunteer") {
    stats = [
      ["Available events", events.filter(e => e.status === "Open").length],
      ["My applications", myApplications.length],
      ["Approved", myApplications.filter(a => a.status === "Approved").length],
      ["Completed", myApplications.filter(a => a.status === "Completed").length]
    ];
  } else {
    stats = [
      ["Total users", users.length],
      ["Active events", events.filter(e => e.status === "Open").length],
      ["Applications", registrations.length],
      ["Pending review", registrations.filter(a => a.status === "Pending").length]
    ];
  }

  return `
    <div class="stats-grid">
      ${stats.map(([label, value]) => `<div class="stat-card"><span>${label}</span><strong>${value}</strong></div>`).join("")}
    </div>
    <div class="panel">
      <h2>Welcome to VolunteerHub</h2>
      <p class="muted">Use the navigation tabs to ${currentUser.role === "Volunteer" ? "discover events and track your applications." : "manage volunteering activities and review registrations."}</p>
      <div class="notice">Tip: Your dashboard updates when records are added or their status changes.</div>
    </div>
    <div class="panel">
      <h3>Quick guide</h3>
      <p class="muted">${currentUser.role === "Volunteer" ? "Open Events to browse opportunities. Select Apply to submit an application. Visit My Applications to follow its status." : "Open Events to add or update opportunities. Open Applications to review submissions and change their status."}</p>
    </div>`;
}

// ------------------------------
// Event listing and CRUD
// CRUD means Create, Read, Update and Delete.
// ------------------------------

function renderEvents() {
  const events = getEvents();
  const canManage = currentUser.role !== "Volunteer";

  return `
    <div class="panel">
      <div class="section-heading">
        <div><h2>Volunteering events</h2><p class="muted">Browse opportunities and manage event records.</p></div>
        ${canManage ? '<button class="btn primary" id="addEventBtn">+ Add event</button>' : ""}
      </div>
      <div class="toolbar">
        <input id="eventSearch" type="search" placeholder="Search by event or location...">
        <select id="eventStatusFilter"><option value="All">All event statuses</option><option>Open</option><option>Closed</option></select>
      </div>
      <div id="eventList" class="event-grid"></div>
    </div>
    ${canManage ? `
    <div class="panel hidden" id="eventFormPanel">
      <h3 id="eventFormTitle">Add a new event</h3>
      <form id="eventForm" class="form-grid">
        <input type="hidden" id="eventId">
        <div><label for="eventTitle">Event title</label><input id="eventTitle" maxlength="80" required></div>
        <div><label for="eventDate">Date</label><input id="eventDate" type="date" required></div>
        <div><label for="eventLocation">Location</label><input id="eventLocation" maxlength="100" required></div>
        <div><label for="eventSlots">Volunteer slots</label><input id="eventSlots" type="number" min="1" max="1000" required></div>
        <div class="wide"><label for="eventDescription">Description</label><textarea id="eventDescription" rows="3" maxlength="300" required></textarea></div>
        <div class="wide inline-actions"><button class="btn primary" type="submit">Save event</button><button class="btn outline" type="button" id="cancelEventBtn">Cancel</button></div>
      </form>
    </div>` : ""}`;
}

function drawEventCards() {
  const list = byId("eventList");
  if (!list) return;

  const search = (byId("eventSearch")?.value || "").toLowerCase();
  const status = byId("eventStatusFilter")?.value || "All";
  const events = getEvents().filter(event => {
    const matchesText = (event.title + " " + event.location).toLowerCase().includes(search);
    const matchesStatus = status === "All" || event.status === status;
    return matchesText && matchesStatus;
  });

  if (!events.length) {
    list.innerHTML = '<div class="empty-state">No matching events found.</div>';
    return;
  }

  list.innerHTML = events.map(event => {
    const alreadyApplied = getRegistrations().some(reg => reg.eventId === event.id && reg.userId === currentUser.id);
    const action = currentUser.role === "Volunteer"
      ? (alreadyApplied ? '<span class="status">Already applied</span>' : event.status === "Open" ? `<button class="btn primary apply-event" data-id="${event.id}">Apply now</button>` : '<span class="status rejected">Closed</span>')
      : `<div class="inline-actions"><button class="btn outline small edit-event" data-id="${event.id}">Edit</button><button class="btn danger small delete-event" data-id="${event.id}">Delete</button></div>`;

    return `<article class="event-card">
      <span class="status ${event.status === "Open" ? "approved" : "rejected"}">${event.status}</span>
      <h3>${escapeHTML(event.title)}</h3>
      <div class="event-meta">📅 ${escapeHTML(event.date)}<br>📍 ${escapeHTML(event.location)}<br>👥 ${event.slots} slots</div>
      <p class="muted">${escapeHTML(event.description)}</p>
      ${action}
    </article>`;
  }).join("");
}

// Add a new event or update an existing event record.
function saveEvent(event) {
  event.preventDefault();
  const id = byId("eventId").value;
  const eventData = {
    id: id || Storage.makeId("e"),
    title: byId("eventTitle").value.trim(),
    date: byId("eventDate").value,
    location: byId("eventLocation").value.trim(),
    slots: Number(byId("eventSlots").value),
    description: byId("eventDescription").value.trim(),
    status: "Open"
  };

  if (!eventData.title || !eventData.date || !eventData.location || eventData.slots < 1 || !eventData.description) {
    showToast("Please complete all event fields.");
    return;
  }

  const events = getEvents();
  if (id) {
    const index = events.findIndex(item => item.id === id);
    if (index !== -1) {
      // Preserve whether the event was already opened or closed.
      eventData.status = events[index].status;
      events[index] = eventData;
    }
  } else {
    events.push(eventData);
  }

  saveEvents(events);
  showToast(id ? "Event updated." : "New event created.");
  renderDashboard();
}

// Fill the event form with existing values before editing.
function editEvent(id) {
  const event = getEvents().find(item => item.id === id);
  if (!event) return;
  byId("eventId").value = event.id;
  byId("eventTitle").value = event.title;
  byId("eventDate").value = event.date;
  byId("eventLocation").value = event.location;
  byId("eventSlots").value = event.slots;
  byId("eventDescription").value = event.description;
  byId("eventFormTitle").textContent = "Edit event";
  byId("eventFormPanel").classList.remove("hidden");
  byId("eventFormPanel").scrollIntoView({ behavior: "smooth" });
}

// Delete an event and its related applications to avoid orphan records.
function deleteEvent(id) {
  if (!confirm("Delete this event and its applications?")) return;
  saveEvents(getEvents().filter(item => item.id !== id));
  saveRegistrations(getRegistrations().filter(item => item.eventId !== id));
  showToast("Event deleted.");
  renderDashboard();
}

// A volunteer can submit only one application for each event.
function applyForEvent(eventId) {
  const registrations = getRegistrations();
  if (registrations.some(item => item.eventId === eventId && item.userId === currentUser.id)) {
    showToast("You have already applied for this event.");
    return;
  }

  const event = getEvents().find(item => item.id === eventId);
  if (!event || event.status !== "Open") {
    showToast("This event is not accepting applications.");
    return;
  }

  registrations.push({
    id: Storage.makeId("r"),
    userId: currentUser.id,
    eventId,
    status: "Pending",
    appliedOn: new Date().toLocaleDateString()
  });
  saveRegistrations(registrations);
  addNotification(currentUser.id, `Your application for "${event.title}" was submitted.`);
  showToast("Application submitted. Status: Pending.");
  renderDashboard();
}

// ------------------------------
// Application workflow and status
// ------------------------------

function renderApplications() {
  const rows = getRegistrations().map(reg => {
    const user = getUsers().find(item => item.id === reg.userId);
    const event = getEvents().find(item => item.id === reg.eventId);
    return { ...reg, volunteerName: user?.name || "Unknown user", email: user?.email || "", eventTitle: event?.title || "Deleted event" };
  });

  return `<div class="panel">
    <h2>Application management</h2>
    <p class="muted">Review applications and update their status.</p>
    <div class="toolbar"><input id="applicationSearch" type="search" placeholder="Search volunteer or event...">
      <select id="applicationStatusFilter"><option value="All">All statuses</option><option>Pending</option><option>Approved</option><option>Rejected</option><option>Completed</option></select></div>
    <div class="table-wrap"><table><thead><tr><th>Volunteer</th><th>Event</th><th>Applied on</th><th>Status</th><th>Action</th></tr></thead>
    <tbody id="applicationRows">${rows.map(reg => applicationRow(reg)).join("")}</tbody></table></div>
    ${rows.length ? "" : '<div class="empty-state">No applications have been submitted yet.</div>'}
  </div>`;
}

function applicationRow(reg) {
  const statusClass = reg.status.toLowerCase();
  return `<tr data-search="${escapeHTML((reg.volunteerName + " " + reg.eventTitle).toLowerCase())}" data-status="${reg.status}">
    <td>${escapeHTML(reg.volunteerName)}<br><span class="muted">${escapeHTML(reg.email)}</span></td>
    <td>${escapeHTML(reg.eventTitle)}</td><td>${escapeHTML(reg.appliedOn)}</td>
    <td><span class="status ${statusClass}">${reg.status}</span></td>
    <td><div class="inline-actions">
      ${reg.status === "Pending" ? `<button class="btn primary small update-status" data-id="${reg.id}" data-status="Approved">Approve</button><button class="btn danger small update-status" data-id="${reg.id}" data-status="Rejected">Reject</button>` : ""}
      ${reg.status === "Approved" ? `<button class="btn outline small update-status" data-id="${reg.id}" data-status="Completed">Mark completed</button>` : ""}
    </div></td></tr>`;
}

function updateApplicationStatus(id, newStatus) {
  const registrations = getRegistrations();
  const registration = registrations.find(item => item.id === id);
  if (!registration) return;

  registration.status = newStatus;
  saveRegistrations(registrations);

  const event = getEvents().find(item => item.id === registration.eventId);
  addNotification(registration.userId, `Your application for "${event?.title || "an event"}" is now ${newStatus.toLowerCase()}.`);
  showToast("Application status updated.");
  renderDashboard();
}

// Volunteer-only view of their own applications.
function renderMyApplications() {
  const myRows = getRegistrations().filter(item => item.userId === currentUser.id);
  return `<div class="panel"><h2>My applications</h2><p class="muted">Follow the progress of your event registrations.</p>
    ${myRows.length ? `<div class="table-wrap"><table><thead><tr><th>Event</th><th>Applied on</th><th>Status</th></tr></thead><tbody>
      ${myRows.map(reg => {
        const event = getEvents().find(item => item.id === reg.eventId);
        return `<tr><td>${escapeHTML(event?.title || "Deleted event")}</td><td>${escapeHTML(reg.appliedOn)}</td><td><span class="status ${reg.status.toLowerCase()}">${reg.status}</span></td></tr>`;
      }).join("")}
    </tbody></table></div>` : '<div class="empty-state">You have not applied to any events yet. Visit Events to get started.</div>'}
  </div>`;
}

// ------------------------------
// Administrator user management
// ------------------------------

function renderUsers() {
  return `<div class="panel"><h2>User management</h2><p class="muted">View user records and change roles for this demonstration.</p>
    <div class="toolbar"><input id="userSearch" type="search" placeholder="Search by name or email..."></div>
    <div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Action</th></tr></thead>
    <tbody id="userRows">${getUsers().map(user => `<tr data-search="${escapeHTML((user.name + " " + user.email).toLowerCase())}">
      <td>${escapeHTML(user.name)}</td><td>${escapeHTML(user.email)}</td><td>${escapeHTML(user.phone)}</td>
      <td><span class="status">${user.role}</span></td><td>
      ${user.id === currentUser.id ? "Current account" : `<select class="role-select" data-id="${user.id}"><option ${user.role === "Volunteer" ? "selected" : ""}>Volunteer</option><option ${user.role === "Coordinator" ? "selected" : ""}>Coordinator</option><option ${user.role === "Admin" ? "selected" : ""}>Admin</option></select>`}
      </td></tr>`).join("")}</tbody></table></div>
  </div>`;
}

function changeUserRole(id, role) {
  const users = getUsers();
  const user = users.find(item => item.id === id);
  if (!user) return;
  user.role = role;
  saveUsers(users);
  showToast("User role updated to " + role + ".");
  renderDashboard();
}

// ------------------------------
// Reports, notifications and profile
// ------------------------------

function renderReports() {
  const users = getUsers();
  const events = getEvents();
  const registrations = getRegistrations();
  const count = status => registrations.filter(item => item.status === status).length;

  return `<div class="panel"><h2>System reports</h2><p class="muted">A quick summary of volunteer activity and application status.</p>
    <div class="stats-grid">
      <div class="stat-card"><span>Total volunteers</span><strong>${users.filter(u => u.role === "Volunteer").length}</strong></div>
      <div class="stat-card"><span>Total events</span><strong>${events.length}</strong></div>
      <div class="stat-card"><span>Pending</span><strong>${count("Pending")}</strong></div>
      <div class="stat-card"><span>Approved</span><strong>${count("Approved")}</strong></div>
    </div>
    <h3>Application status breakdown</h3>
    <div class="table-wrap"><table><thead><tr><th>Status</th><th>Number of applications</th></tr></thead><tbody>
      ${["Pending", "Approved", "Rejected", "Completed"].map(status => `<tr><td>${status}</td><td>${count(status)}</td></tr>`).join("")}
    </tbody></table></div>
    <button class="btn outline" id="exportReportBtn">Export report as CSV</button>
  </div>`;
}

function exportReportCSV() {
  // CSV lets the faculty open the report in spreadsheet software.
  const rows = [["Volunteer", "Email", "Event", "Applied On", "Status"]];
  getRegistrations().forEach(reg => {
    const user = getUsers().find(item => item.id === reg.userId);
    const event = getEvents().find(item => item.id === reg.eventId);
    rows.push([user?.name || "", user?.email || "", event?.title || "", reg.appliedOn, reg.status]);
  });

  // Quote each field so commas inside names or titles do not break columns.
  const csv = rows.map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(",")).join("\n");
  const file = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "volunteer-report.csv";
  link.click();
  URL.revokeObjectURL(link.href);
  showToast("CSV report downloaded.");
}

function renderNotifications() {
  const items = getNotifications().filter(item => item.userId === currentUser.id);
  return `<div class="panel"><h2>Notifications</h2><p class="muted">Registration confirmations and status updates appear here.</p>
    ${items.length ? items.map(item => `<div class="notice"><strong>${escapeHTML(item.message)}</strong><br><small>${escapeHTML(item.date)}</small></div>`).join("") : '<div class="empty-state">You do not have any notifications yet.</div>'}
  </div>`;
}

function renderProfile() {
  return `<div class="panel"><h2>My profile</h2><div class="form-grid">
    <div><label>Full name</label><input value="${escapeHTML(currentUser.name)}" disabled></div>
    <div><label>Email</label><input value="${escapeHTML(currentUser.email)}" disabled></div>
    <div><label>Phone</label><input value="${escapeHTML(currentUser.phone)}" disabled></div>
    <div><label>Skills / interests</label><input value="${escapeHTML(currentUser.skills || "Not provided")}" disabled></div>
    <div><label>Role</label><input value="${escapeHTML(currentUser.role)}" disabled></div>
  </div><p class="muted">Profile editing can be added as an extension.</p></div>`;
}

// Escape user-provided text before inserting it into HTML.
// This helps prevent HTML/script injection in displayed names and descriptions.
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[character]));
}

// ------------------------------
// Connect buttons and forms
// ------------------------------

function attachPageActions() {
  // First render event cards, then attach their click listeners.
  // Rendering after attaching listeners would replace the buttons and remove those listeners.
  if (byId("eventList")) drawEventCards();

  // Search and filter controls redraw only the relevant list.
  byId("eventSearch")?.addEventListener("input", drawEventCards);
  byId("eventStatusFilter")?.addEventListener("change", drawEventCards);
  byId("applicationSearch")?.addEventListener("input", filterApplications);
  byId("applicationStatusFilter")?.addEventListener("change", filterApplications);
  byId("userSearch")?.addEventListener("input", filterUsers);

  // Event management buttons.
  byId("addEventBtn")?.addEventListener("click", () => {
    byId("eventForm").reset();
    byId("eventId").value = "";
    byId("eventFormTitle").textContent = "Add a new event";
    byId("eventFormPanel").classList.remove("hidden");
  });
  byId("eventForm")?.addEventListener("submit", saveEvent);
  byId("cancelEventBtn")?.addEventListener("click", () => byId("eventFormPanel").classList.add("hidden"));

  // Buttons inside event cards use their data-id to identify the record.
  document.querySelectorAll(".apply-event").forEach(button =>
    button.addEventListener("click", () => applyForEvent(button.dataset.id)));
  document.querySelectorAll(".edit-event").forEach(button =>
    button.addEventListener("click", () => editEvent(button.dataset.id)));
  document.querySelectorAll(".delete-event").forEach(button =>
    button.addEventListener("click", () => deleteEvent(button.dataset.id)));

  // Application review actions.
  document.querySelectorAll(".update-status").forEach(button =>
    button.addEventListener("click", () => updateApplicationStatus(button.dataset.id, button.dataset.status)));

  // Only an administrator sees the user role controls.
  document.querySelectorAll(".role-select").forEach(select =>
    select.addEventListener("change", () => changeUserRole(select.dataset.id, select.value)));

  byId("exportReportBtn")?.addEventListener("click", exportReportCSV);
}

function filterApplications() {
  const search = (byId("applicationSearch")?.value || "").toLowerCase();
  const status = byId("applicationStatusFilter")?.value || "All";
  document.querySelectorAll("#applicationRows tr").forEach(row => {
    const matchesText = row.dataset.search.includes(search);
    const matchesStatus = status === "All" || row.dataset.status === status;
    row.classList.toggle("hidden", !(matchesText && matchesStatus));
  });
}

function filterUsers() {
  const search = (byId("userSearch")?.value || "").toLowerCase();
  document.querySelectorAll("#userRows tr").forEach(row =>
    row.classList.toggle("hidden", !row.dataset.search.includes(search)));
}

// ------------------------------
// Start-up: connect page-level controls
// ------------------------------

document.addEventListener("DOMContentLoaded", () => {
  byId("showRegister").addEventListener("click", () => showAuthForm("register"));
  byId("showLogin").addEventListener("click", () => showAuthForm("login"));
  byId("loginForm").addEventListener("submit", loginUser);
  byId("registerForm").addEventListener("submit", registerVolunteer);
  byId("logoutBtn").addEventListener("click", logoutUser);
  byId("brandHome").addEventListener("click", event => {
    event.preventDefault();
    if (currentUser) { activeTab = "overview"; renderDashboard(); }
    else showAuthForm("login");
  });
});
