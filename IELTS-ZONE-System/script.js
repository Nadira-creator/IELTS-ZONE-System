/* =====================================================
   IELTS ZONE - STUDENT ENROLMENT SYSTEM
   Coursework demonstration application
===================================================== */


/* =====================================================
   1. DATA STORAGE
===================================================== */

const getData = (key, fallback) => {
  try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
  } catch {
      return fallback;
  }
};

const saveData = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

let students = getData("iz_students", [
  {
      id: "IZ-1001",
      name: "Madina Karimova",
      dob: "2005-04-12",
      course: "IELTS",
      branch: "Tashkent",
      phone: "+998901234567",
      parent: "+998905551111",
      telegram: "@madina",
      channel: "Telegram",
      level: "Intermediate",
      status: "Group assigned – awaiting payment"
  },
  {
      id: "IZ-1002",
      name: "Azizbek Rahimov",
      dob: "2004-08-20",
      course: "General English",
      branch: "Fergana",
      phone: "+998912345678",
      parent: "Not applicable",
      telegram: "@azizbek",
      channel: "Phone",
      level: "Beginner",
      status: "Registered – awaiting placement test"
  },
  {
      id: "IZ-1003",
      name: "Malika Saidova",
      dob: "2006-02-15",
      course: "CEFR",
      branch: "Tashkent",
      phone: "+998933456789",
      parent: "+998935552222",
      telegram: "Not available",
      channel: "Instagram",
      level: "Intermediate",
      status: "Placed – awaiting group"
  }
]);

let groups = getData("iz_groups", [
  {
      id: "GR-001",
      name: "IELTS-INT-01",
      course: "IELTS",
      level: "Intermediate",
      branch: "Tashkent",
      days: "Mon / Wed / Fri",
      time: "15:00",
      capacity: 15,
      students: ["IZ-1001"]
  },
  {
      id: "GR-002",
      name: "GE-BEG-01",
      course: "General English",
      level: "Beginner",
      branch: "Fergana",
      days: "Tue / Thu / Sat",
      time: "10:00",
      capacity: 18,
      students: []
  },
  {
      id: "GR-003",
      name: "CEFR-INT-01",
      course: "CEFR",
      level: "Intermediate",
      branch: "Tashkent",
      days: "Mon / Wed / Fri",
      time: "17:00",
      capacity: 15,
      students: []
  }
]);

let payments = getData("iz_payments", []);
let tasks = getData("iz_tasks", []);
let placementTests = getData("iz_placements", []);
let staff = getData("iz_staff", [
  {
      id: "ST-001",
      name: "Administrator",
      username: "admin",
      role: "Administrator",
      branch: "Tashkent",
      password: "ielts123"
  },
  {
      id: "ST-002",
      name: "Cashier Demo",
      username: "cashier",
      role: "Cashier",
      branch: "Tashkent",
      password: "cashier123"
  },
  {
      id: "ST-003",
      name: "Coordinator Demo",
      username: "coordinator",
      role: "Coordinator",
      branch: "Tashkent",
      password: "coord123"
  },
  {
      id: "ST-004",
      name: "Manager Demo",
      username: "manager",
      role: "Branch Manager",
      branch: "Tashkent",
      password: "manager123"
  }
]);

let logs = getData("iz_logs", []);

let currentUser = null;


/* =====================================================
 2. HELPER FUNCTIONS
===================================================== */

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
  })[character]);
}

function money(value) {
  return Number(value || 0).toLocaleString("en-US") + " UZS";
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function makeID(prefix) {
  return prefix + "-" + Date.now().toString().slice(-7);
}

function logActivity(action) {
  logs.unshift({
      date: new Date().toLocaleString(),
      user: currentUser ? currentUser.name : "System",
      role: currentUser ? currentUser.role : "System",
      action: action
  });

  saveData("iz_logs", logs);
}

function notify(message) {
  alert(message);
}

function statusBadge(status) {
  let css = "";

  if (status.includes("Group assigned") || status === "Paid" || status === "Completed") {
      css = "green";
  } else if (status.includes("awaiting") || status === "Open") {
      css = "amber";
  }

  return `<span class="badge ${css}">${escapeHTML(status)}</span>`;
}

function studentOptions() {
  return students.map(student =>
      `<option value="${escapeHTML(student.id)}">
          ${escapeHTML(student.id)} - ${escapeHTML(student.name)}
      </option>`
  ).join("");
}

function pageHeading(title, description, button = "") {
  return `
      <div class="page-heading">
          <div>
              <h1>${title}</h1>
              <p>${description}</p>
          </div>
          ${button}
      </div>
  `;
}

function panel(title, content) {
  return `
      <section class="panel">
          <h2>${title}</h2>
          ${content}
      </section>
  `;
}


/* =====================================================
 3. LOGIN AND LOGOUT
===================================================== */

const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const username = document.getElementById("loginUsername").value.trim();
  const password = document.getElementById("loginPassword").value;

  const user = staff.find(item =>
      item.username === username && item.password === password
  );

  if (!user) {
      document.getElementById("loginError").textContent =
          "Incorrect username or password.";
      return;
  }

  currentUser = user;

  document.getElementById("loginError").textContent = "";
  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("application").classList.remove("hidden");

  document.getElementById("currentUser").textContent = user.name;
  document.getElementById("currentRole").textContent = user.role;

  logActivity("Signed in");
  navigate("dashboard");
});

document.getElementById("logoutButton").addEventListener("click", function() {
  logActivity("Signed out");

  currentUser = null;

  document.getElementById("application").classList.add("hidden");
  document.getElementById("loginScreen").classList.remove("hidden");
  loginForm.reset();
});


/* =====================================================
 4. NAVIGATION AND ROLE PERMISSIONS
===================================================== */

const pageContent = document.getElementById("pageContent");

const rolePermissions = {
  "Administrator": [
      "dashboard", "students", "registration", "placement",
      "groups", "payments", "followups", "reports", "logs", "settings"
  ],
  "Cashier": [
      "dashboard", "students", "payments", "reports"
  ],
  "Coordinator": [
      "dashboard", "students", "placement", "groups",
      "followups", "reports", "logs"
  ],
  "Branch Manager": [
      "dashboard", "students", "reports", "logs", "settings", "payments"
  ]
};

function navigate(page) {
  if (!currentUser) return;

  const allowed = rolePermissions[currentUser.role] || [];

  if (!allowed.includes(page)) {
      notify("Your staff role does not have permission to access this section.");
      return;
  }

  document.querySelectorAll(".nav-link").forEach(button => {
      button.classList.toggle("active", button.dataset.page === page);
  });

  renderPage(page);
}

document.querySelectorAll(".nav-link").forEach(button => {
  button.addEventListener("click", () => navigate(button.dataset.page));
});


/* =====================================================
 5. PAGE RENDERING
===================================================== */

function renderPage(page) {
  switch (page) {
      case "dashboard":
          renderDashboard();
          break;
      case "students":
          renderStudents();
          break;
      case "registration":
          renderRegistration();
          break;
      case "placement":
          renderPlacement();
          break;
      case "groups":
          renderGroups();
          break;
      case "payments":
          renderPayments();
          break;
      case "followups":
          renderFollowups();
          break;
      case "reports":
          renderReports();
          break;
      case "logs":
          renderLogs();
          break;
      case "settings":
          renderSettings();
          break;
      default:
          renderDashboard();
  }
}


/* =====================================================
 6. DASHBOARD
===================================================== */

function renderDashboard() {
  const awaitingPlacement = students.filter(s =>
      s.status.includes("awaiting placement")
  ).length;

  const pendingPayments = students.filter(s =>
      s.status.includes("awaiting payment")
  ).length;

  const openTasks = tasks.filter(t => t.status === "Open").length;

  pageContent.innerHTML =
      pageHeading(
          "Dashboard",
          "Overview of student enrolment and daily operations."
      ) +

      `<div class="stats-grid">

          <div class="stat-card">
              <p>Total student records</p>
              <h2>${students.length}</h2>
              <small>Demonstration records</small>
          </div>

          <div class="stat-card">
              <p>Branches</p>
              <h2>6</h2>
              <small>IELTS ZONE branches reported in CW1</small>
          </div>

          <div class="stat-card">
              <p>Awaiting placement</p>
              <h2>${awaitingPlacement}</h2>
              <small>Student records</small>
          </div>

          <div class="stat-card">
              <p>Pending payments</p>
              <h2>${pendingPayments}</h2>
              <small>Student records</small>
          </div>

      </div>` +

      panel("Quick Actions", `
          <div class="action-row">
              <button class="btn primary" data-go="registration">+ Register Student</button>
              <button class="btn secondary" data-go="payments">Record Payment</button>
              <button class="btn secondary" data-go="followups">View Follow-ups</button>
              <button class="btn secondary" data-go="students">View Students</button>
          </div>
      `) +

      panel("Recent Student Registrations", studentTable(students.slice(0, 5))) +

      `<div class="notice">
          This application uses sample demonstration records stored in this browser.
          It is not connected to the real IELTS ZONE database.
      </div>`;

  pageContent.querySelectorAll("[data-go]").forEach(button => {
      button.addEventListener("click", () => navigate(button.dataset.go));
  });
}


/* =====================================================
 7. STUDENT TABLE
===================================================== */

function studentTable(records) {
  if (!records.length) {
      return `<div class="empty-state">No student records found.</div>`;
  }

  return `
      <div class="table-wrapper">
          <table>
              <thead>
                  <tr>
                      <th>Student ID</th>
                      <th>Full Name</th>
                      <th>Course</th>
                      <th>Branch</th>
                      <th>Phone</th>
                      <th>Enrolment Status</th>
                      <th>Action</th>
                  </tr>
              </thead>

              <tbody>
                  ${records.map(student => `
                      <tr>
                          <td><strong>${escapeHTML(student.id)}</strong></td>
                          <td>${escapeHTML(student.name)}</td>
                          <td>${escapeHTML(student.course)}</td>
                          <td>${escapeHTML(student.branch)}</td>
                          <td>${escapeHTML(student.phone)}</td>
                          <td>${statusBadge(student.status)}</td>
                          <td>
                              <button class="btn secondary small-btn"
                                  data-view-student="${escapeHTML(student.id)}">
                                  View
                              </button>
                          </td>
                      </tr>
                  `).join("")}
              </tbody>
          </table>
      </div>
  `;
}


/* =====================================================
 8. STUDENT MANAGEMENT
===================================================== */

function renderStudents() {
  pageContent.innerHTML =
      pageHeading(
          "Student Management",
          "Search, view and manage student records.",
          `<button class="btn primary" id="openRegistration">+ Register New Student</button>`
      ) +

      panel("Student Records", `
          <div class="toolbar">
              <input id="studentSearch" placeholder="Search by name, ID or phone">

              <select id="studentStatus">
                  <option value="all">All statuses</option>
                  <option value="Registered – awaiting placement test">Awaiting placement test</option>
                  <option value="Placed – awaiting group">Awaiting group</option>
                  <option value="Group assigned – awaiting payment">Awaiting payment</option>
              </select>
          </div>

          <div id="studentResults"></div>
      `);

  document.getElementById("openRegistration").onclick =
      () => navigate("registration");

  document.getElementById("studentSearch").addEventListener("input", filterStudentRecords);
  document.getElementById("studentStatus").addEventListener("change", filterStudentRecords);

  filterStudentRecords();
}

function filterStudentRecords() {
  const query = document.getElementById("studentSearch").value.toLowerCase();
  const status = document.getElementById("studentStatus").value;

  const filtered = students.filter(student => {
      const text = `${student.name} ${student.id} ${student.phone}`.toLowerCase();

      return text.includes(query) &&
          (status === "all" || student.status === status);
  });

  document.getElementById("studentResults").innerHTML =
      studentTable(filtered) +
      `<p class="muted">Showing ${filtered.length} of ${students.length} student records.</p>`;
}


/* =====================================================
 9. STUDENT DETAILS
===================================================== */

pageContent.addEventListener("click", function(event) {
  const button = event.target.closest("[data-view-student]");
  if (!button) return;

  const student = students.find(s => s.id === button.dataset.viewStudent);
  if (!student) return;

  pageContent.innerHTML =
      pageHeading(
          "Student Details",
          "Full student record and enrolment information.",
          `<button class="btn secondary" id="backStudents">← Back to Students</button>`
      ) +

      panel("Personal and Contact Information", `
          <div class="details-grid">
              ${detail("Student ID", student.id)}
              ${detail("Full Name", student.name)}
              ${detail("Date of Birth", student.dob)}
              ${detail("Course", student.course)}
              ${detail("Branch", student.branch)}
              ${detail("Student Phone", student.phone)}
              ${detail("Parent/Guardian Phone", student.parent)}
              ${detail("Telegram", student.telegram)}
              ${detail("Contact Channel", student.channel)}
              ${detail("Level", student.level || "Not assigned")}
              ${detail("Enrolment Status", student.status)}
          </div>
      `);

  document.getElementById("backStudents").onclick = renderStudents;
});

function detail(label, value) {
  return `
      <div class="detail-box">
          <small>${escapeHTML(label)}</small>
          <strong>${escapeHTML(value || "Not recorded")}</strong>
      </div>
  `;
}


/* =====================================================
 10. NEW STUDENT REGISTRATION
===================================================== */

function renderRegistration() {
  pageContent.innerHTML =
      pageHeading(
          "New Student Registration",
          "Create a new IELTS ZONE student record."
      ) +

      panel("Student Information", `
          <form id="registrationForm">

              <div class="form-grid">

                  <div class="form-group">
                      <label>Full Name *</label>
                      <input name="name" required>
                  </div>

                  <div class="form-group">
                      <label>Date of Birth *</label>
                      <input name="dob" type="date" required>
                  </div>

                  <div class="form-group">
                      <label>Course *</label>
                      <select name="course" required>
                          <option value="">Select course</option>
                          <option>General English</option>
                          <option>IELTS</option>
                          <option>SAT</option>
                          <option>CEFR</option>
                      </select>
                  </div>

                  <div class="form-group">
                      <label>Branch *</label>
                      <select name="branch" required>
                          <option value="">Select branch</option>
                          <option>Tashkent - Chilanzar</option>
                          <option>Tashkent - Yunusabad</option>
                          <option>Tashkent - Mirabad</option>
                          <option>Tashkent - Sergeli</option>
                          <option>Fergana - Central</option>
                          <option>Fergana - Other</option>
                      </select>
                  </div>

                  <div class="form-group">
                      <label>Student Phone *</label>
                      <input name="phone" type="tel" placeholder="+998..." required>
                  </div>

                  <div class="form-group">
                      <label>Parent/Guardian Phone</label>
                      <input name="parent" type="tel" placeholder="+998...">
                  </div>

                  <div class="form-group">
                      <label>Telegram Handle</label>
                      <input name="telegram" placeholder="@username or Not available">
                  </div>

                  <div class="form-group">
                      <label>Contact Channel *</label>
                      <select name="channel" required>
                          <option>In person</option>
                          <option>Phone</option>
                          <option>Telegram</option>
                          <option>Instagram</option>
                      </select>
                  </div>

                  <div class="form-group">
                      <label>Parent Contact Applicable?</label>
                      <select name="parentApplicable" id="parentApplicable">
                          <option value="yes">Yes</option>
                          <option value="no">No</option>
                      </select>
                  </div>

                  <div class="form-group">
                      <label>Reason if parent contact is not applicable</label>
                      <input name="parentReason" id="parentReason">
                  </div>

              </div>

              <div id="duplicateWarning" class="notice hidden"></div>

              <div class="form-actions">
                  <button type="reset" class="btn secondary">Clear Form</button>
                  <button type="submit" class="btn primary">Save Student</button>
              </div>

          </form>
      `);

  const form = document.getElementById("registrationForm");

  form.addEventListener("submit", function(event) {
      event.preventDefault();

      const data = Object.fromEntries(new FormData(form));

      if (data.parentApplicable === "no" && !data.parentReason.trim()) {
          notify("Please provide a reason why parent contact is not applicable.");
          return;
      }

      const duplicate = students.find(student =>
          student.phone === data.phone ||
          (data.telegram && student.telegram === data.telegram)
      );

      if (duplicate) {
          document.getElementById("duplicateWarning").classList.remove("hidden");
          document.getElementById("duplicateWarning").textContent =
              "Possible duplicate record found: " + duplicate.id +
              ". Please review the existing student before creating another record.";
          return;
      }

      const newStudent = {
          id: makeID("IZ"),
          name: data.name.trim(),
          dob: data.dob,
          course: data.course,
          branch: data.branch,
          phone: data.phone.trim(),
          parent: data.parentApplicable === "no"
              ? "Not applicable: " + data.parentReason
              : data.parent.trim() || "Not recorded",
          telegram: data.telegram.trim() || "Not available",
          channel: data.channel,
          level: "Not assigned",
          status: "Registered – awaiting placement test"
      };

      students.unshift(newStudent);
      saveData("iz_students", students);

      logActivity("Registered student " + newStudent.id);

      notify("Student successfully registered. Student ID: " + newStudent.id);

      navigate("students");
  });
}


/* =====================================================
 11. PLACEMENT TESTS
===================================================== */

function renderPlacement() {
  pageContent.innerHTML =
      pageHeading(
          "Placement Tests",
          "Record written and speaking assessment results."
      ) +

      panel("Record Placement Test", `
          <form id="placementForm">

              <div class="form-grid">

                  <div class="form-group">
                      <label>Student *</label>
                      <select name="student" required>
                          <option value="">Select student</option>
                          ${studentOptions()}
                      </select>
                  </div>

                  <div class="form-group">
                      <label>Written Score (0–100) *</label>
                      <input name="written" type="number" min="0" max="100" required>
                  </div>

                  <div class="form-group">
                      <label>Speaking Score (0–100) *</label>
                      <input name="speaking" type="number" min="0" max="100" required>
                  </div>

                  <div class="form-group">
                      <label>Examiner *</label>
                      <input name="examiner" required>
                  </div>

                  <div class="form-group">
                      <label>Test Date *</label>
                      <input name="date" type="date" value="${today()}" required>
                  </div>

              </div>

              <button class="btn primary">Calculate Suggested Level</button>

          </form>
      `) +

      panel("Placement History", placementTable());

  document.getElementById("placementForm").addEventListener("submit", function(event) {
      event.preventDefault();

      const data = Object.fromEntries(new FormData(event.target));

      const written = Number(data.written);
      const speaking = Number(data.speaking);

      if (written < 0 || written > 100 || speaking < 0 || speaking > 100) {
          notify("Scores must be between 0 and 100.");
          return;
      }

      const student = students.find(s => s.id === data.student);
      if (!student) return;

      const average = (written + speaking) / 2;

      let level;

      if (average >= 75) {
          level = "Upper-Intermediate";
      } else if (average >= 50) {
          level = "Intermediate";
      } else {
          level = "Beginner";
      }

      if (Math.abs(written - speaking) >= 30) {
          const comment = prompt("Large difference between scores. Enter a review comment:");

          if (!comment || !comment.trim()) {
              notify("A review comment is required for this result.");
              return;
          }
      }

      const result = {
          id: makeID("PT"),
          student: student.name,
          studentId: student.id,
          written,
          speaking,
          average,
          level,
          examiner: data.examiner,
          date: data.date
      };

      placementTests.unshift(result);

      student.level = level;
      student.status = "Placed – awaiting group";

      saveData("iz_placements", placementTests);
      saveData("iz_students", students);

      logActivity("Placement test recorded for " + student.name);

      notify("Suggested level: " + level + ". Administrator confirmation recorded in this demonstration.");

      renderPlacement();
  });
}

function placementTable() {
  if (!placementTests.length) {
      return `<div class="empty-state">No placement tests recorded yet.</div>`;
  }

  return `
      <div class="table-wrapper">
          <table>
              <thead>
                  <tr>
                      <th>Student</th>
                      <th>Written</th>
                      <th>Speaking</th>
                      <th>Suggested Level</th>
                      <th>Examiner</th>
                      <th>Date</th>
                  </tr>
              </thead>
              <tbody>
                  ${placementTests.map(test => `
                      <tr>
                          <td>${escapeHTML(test.student)}</td>
                          <td>${test.written}</td>
                          <td>${test.speaking}</td>
                          <td>${escapeHTML(test.level)}</td>
                          <td>${escapeHTML(test.examiner)}</td>
                          <td>${escapeHTML(test.date)}</td>
                      </tr>
                  `).join("")}
              </tbody>
          </table>
      </div>
  `;
}


/* =====================================================
 12. GROUP MANAGEMENT
===================================================== */

function renderGroups() {
  pageContent.innerHTML =
      pageHeading(
          "Group Management",
          "Review available groups and assign students."
      ) +

      panel("Create New Group", `
          <form id="groupForm">
              <div class="form-grid">

                  <div class="form-group">
                      <label>Group Name *</label>
                      <input name="name" required placeholder="IELTS-INT-02">
                  </div>

                  <div class="form-group">
                      <label>Course</label>
                      <select name="course">
                          <option>General English</option>
                          <option>IELTS</option>
                          <option>SAT</option>
                          <option>CEFR</option>
                      </select>
                  </div>

                  <div class="form-group">
                      <label>Level</label>
                      <select name="level">
                          <option>Beginner</option>
                          <option>Intermediate</option>
                          <option>Upper-Intermediate</option>
                          <option>Advanced</option>
                      </select>
                  </div>

                  <div class="form-group">
                      <label>Branch</label>
                      <select name="branch">
                          <option>Tashkent</option>
                          <option>Fergana</option>
                      </select>
                  </div>

                  <div class="form-group">
                      <label>Days</label>
                      <input name="days" required placeholder="Mon / Wed / Fri">
                  </div>

                  <div class="form-group">
                      <label>Start Time</label>
                      <input name="time" type="time" required>
                  </div>

                  <div class="form-group">
                      <label>Maximum Capacity</label>
                      <input name="capacity" type="number" min="1" required>
                  </div>

              </div>

              <button class="btn primary">Create Group</button>
          </form>
      `) +

      panel("Available Groups", groupTable()) +

      panel("Assign Student to Group", `
          <form id="assignmentForm">

              <div class="form-grid">

                  <div class="form-group">
                      <label>Student</label>
                      <select name="student" required>
                          <option value="">Select student</option>
                          ${studentOptions()}
                      </select>
                  </div>

                  <div class="form-group">
                      <label>Group</label>
                      <select name="group" required>
                          <option value="">Select group</option>
                          ${groups.map(group => `
                              <option value="${group.id}">
                                  ${escapeHTML(group.name)} - ${escapeHTML(group.branch)}
                              </option>
                          `).join("")}
                      </select>
                  </div>

              </div>

              <button class="btn primary">Assign Student</button>

          </form>
      `);

  document.getElementById("groupForm").addEventListener("submit", function(event) {
      event.preventDefault();

      const data = Object.fromEntries(new FormData(event.target));

      groups.push({
          id: makeID("GR"),
          ...data,
          capacity: Number(data.capacity),
          students: []
      });

      saveData("iz_groups", groups);
      logActivity("Created group " + data.name);

      renderGroups();
  });

  document.getElementById("assignmentForm").addEventListener("submit", function(event) {
      event.preventDefault();

      const data = Object.fromEntries(new FormData(event.target));

      const student = students.find(s => s.id === data.student);
      const group = groups.find(g => g.id === data.group);

      if (!student || !group) return;

      if (group.students.length >= group.capacity) {
          notify("This group is full. Please select another group.");
          return;
      }

      if (group.course !== student.course) {
          notify("The group course does not match the student's course.");
          return;
      }

      if (student.level === "Not assigned" || !student.level) {
          notify("The student needs a confirmed placement level before group assignment.");
          return;
      }

      if (group.level !== student.level) {
          notify("The group level does not match the student's confirmed level.");
          return;
      }

      if (student.status.includes("Group assigned")) {
          notify("This student already has an assigned group.");
          return;
      }

      group.students.push(student.id);

      student.status = "Group assigned – awaiting payment";

      saveData("iz_groups", groups);
      saveData("iz_students", students);

      logActivity("Assigned " + student.name + " to " + group.name);

      notify("Student successfully assigned to " + group.name);

      renderGroups();
  });
}

function groupTable() {
  if (!groups.length) return `<div class="empty-state">No groups created.</div>`;

  return `
      <div class="table-wrapper">
          <table>
              <thead>
                  <tr>
                      <th>Group</th>
                      <th>Course</th>
                      <th>Level</th>
                      <th>Branch</th>
                      <th>Days</th>
                      <th>Time</th>
                      <th>Seats Left</th>
                  </tr>
              </thead>
              <tbody>
                  ${groups.map(group => `
                      <tr>
                          <td>${escapeHTML(group.name)}</td>
                          <td>${escapeHTML(group.course)}</td>
                          <td>${escapeHTML(group.level)}</td>
                          <td>${escapeHTML(group.branch)}</td>
                          <td>${escapeHTML(group.days)}</td>
                          <td>${escapeHTML(group.time)}</td>
                          <td>${group.capacity - group.students.length}</td>
                      </tr>
                  `).join("")}
              </tbody>
          </table>
      </div>
  `;
}


/* =====================================================
 13. PAYMENT MANAGEMENT
===================================================== */

function renderPayments() {
  pageContent.innerHTML =
      pageHeading(
          "Payment Management",
          "Record payments and review student payment history."
      ) +

      panel("Record Payment", `
          <form id="paymentForm">

              <div class="form-grid">

                  <div class="form-group">
                      <label>Student</label>
                      <select name="student" required>
                          <option value="">Select student</option>
                          ${studentOptions()}
                      </select>
                  </div>

                  <div class="form-group">
                      <label>Amount (UZS)</label>
                      <input name="amount" type="number" min="1" required>
                  </div>

                  <div class="form-group">
                      <label>Payment Method</label>
                      <select name="method">
                          <option>Cash</option>
                          <option>In-person card</option>
                          <option>Click</option>
                          <option>Payme</option>
                          <option>Online card</option>
                      </select>
                  </div>

                  <div class="form-group">
                      <label>Payment Date</label>
                      <input name="date" type="date" value="${today()}" required>
                  </div>

                  <div class="form-group">
                      <label>Course Fee (UZS)</label>
                      <input name="fee" type="number" min="0" required>
                  </div>

              </div>

              <button class="btn primary">Record Payment</button>

          </form>
      `) +

      panel("Payment History", paymentTable());

  document.getElementById("paymentForm").addEventListener("submit", function(event) {
      event.preventDefault();

      const data = Object.fromEntries(new FormData(event.target));

      const student = students.find(s => s.id === data.student);

      if (!student || !student.status.includes("Group assigned")) {
          notify("Payment is blocked unless the student has an assigned group or a recorded mock-exam booking.");
          return;
      }

      const previousPayments = payments
          .filter(p => p.studentId === student.id)
          .reduce((sum, p) => sum + Number(p.amount), 0);

      const amount = Number(data.amount);
      const fee = Number(data.fee);

      if (amount <= 0 || fee <= 0) {
          notify("Enter a valid payment amount and course fee.");
          return;
      }

      const newTotal = previousPayments + amount;

      if (newTotal > fee) {
          notify("This payment would exceed the course fee. Record a documented advance separately.");
          return;
      }

      if (["Click", "Payme", "Online card"].includes(data.method)) {
          const confirmed = confirm(
              "Demonstration only: simulate successful payment gateway confirmation?"
          );

          if (!confirmed) {
              logActivity("Online payment attempt not confirmed for " + student.name);
              return;
          }
      }

      const receipt = {
          id: makeID("RC"),
          receipt: "R-" + Date.now().toString().slice(-7),
          student: student.name,
          studentId: student.id,
          amount,
          fee,
          balance: fee - newTotal,
          method: data.method,
          date: data.date,
          cashier: currentUser.name
      };

      payments.unshift(receipt);

      if (receipt.balance === 0) {
          student.paymentStatus = "Paid";
      } else {
          student.paymentStatus = "Partially paid";
      }

      saveData("iz_payments", payments);
      saveData("iz_students", students);

      logActivity("Payment recorded for " + student.name);

      notify("Payment recorded. Receipt: " + receipt.receipt);

      renderPayments();
  });
}

function paymentTable() {
  if (!payments.length) return `<div class="empty-state">No payments recorded.</div>`;

  return `
      <div class="table-wrapper">
          <table>
              <thead>
                  <tr>
                      <th>Receipt</th>
                      <th>Student</th>
                      <th>Amount</th>
                      <th>Method</th>
                      <th>Date</th>
                      <th>Cashier</th>
                      <th>Balance</th>
                  </tr>
              </thead>
              <tbody>
                  ${payments.map(payment => `
                      <tr>
                          <td>${escapeHTML(payment.receipt)}</td>
                          <td>${escapeHTML(payment.student)}</td>
                          <td>${money(payment.amount)}</td>
                          <td>${escapeHTML(payment.method)}</td>
                          <td>${escapeHTML(payment.date)}</td>
                          <td>${escapeHTML(payment.cashier)}</td>
                          <td>${money(payment.balance)}</td>
                      </tr>
                  `).join("")}
              </tbody>
          </table>
      </div>
  `;
}


/* =====================================================
 14. FOLLOW-UP MANAGEMENT
===================================================== */

function renderFollowups() {
  pageContent.innerHTML =
      pageHeading(
          "Follow-up Management",
          "Create, assign and track student contact tasks."
      ) +

      panel("Create Follow-up Task", `
          <form id="followupForm">

              <div class="form-grid">

                  <div class="form-group">
                      <label>Student</label>
                      <select name="student" required>
                          <option value="">Select student</option>
                          ${studentOptions()}
                      </select>
                  </div>

                  <div class="form-group">
                      <label>Contact Channel</label>
                      <select name="channel">
                          <option>Telegram</option>
                          <option>SMS</option>
                          <option>Phone call</option>
                      </select>
                  </div>

                  <div class="form-group">
                      <label>Reason / Next Action</label>
                      <input name="reason" required>
                  </div>

                  <div class="form-group">
                      <label>Due Date</label>
                      <input name="due" type="date" value="${today()}" required>
                  </div>

              </div>

              <button class="btn primary">Create Task</button>

          </form>
      `) +

      panel("Follow-up Tasks", followupTable());

  document.getElementById("followupForm").addEventListener("submit", function(event) {
      event.preventDefault();

      const data = Object.fromEntries(new FormData(event.target));
      const student = students.find(s => s.id === data.student);

      if (!student) return;

      tasks.unshift({
          id: makeID("FU"),
          student: student.name,
          studentId: student.id,
          channel: data.channel,
          reason: data.reason,
          due: data.due,
          owner: currentUser.name,
          status: "Open"
      });

      saveData("iz_tasks", tasks);
      logActivity("Created follow-up for " + student.name);

      renderFollowups();
  });
}

function followupTable() {
  if (!tasks.length) return `<div class="empty-state">No follow-up tasks created.</div>`;

  return `
      <div class="table-wrapper">
          <table>
              <thead>
                  <tr>
                      <th>Student</th>
                      <th>Reason</th>
                      <th>Channel</th>
                      <th>Due Date</th>
                      <th>Owner</th>
                      <th>Status</th>
                      <th>Action</th>
                  </tr>
              </thead>
              <tbody>
                  ${tasks.map(task => `
                      <tr>
                          <td>${escapeHTML(task.student)}</td>
                          <td>${escapeHTML(task.reason)}</td>
                          <td>${escapeHTML(task.channel)}</td>
                          <td>${escapeHTML(task.due)}</td>
                          <td>${escapeHTML(task.owner)}</td>
                          <td>${statusBadge(task.status)}</td>
                          <td>
                              ${task.status === "Open"
                                  ? `<button class="btn secondary small-btn" data-complete-task="${task.id}">Complete</button>`
                                  : "—"}
                          </td>
                      </tr>
                  `).join("")}
              </tbody>
          </table>
      </div>
  `;
}

pageContent.addEventListener("click", function(event) {
  const button = event.target.closest("[data-complete-task]");
  if (!button) return;

  const task = tasks.find(t => t.id === button.dataset.completeTask);
  if (!task) return;

  task.status = "Completed";

  saveData("iz_tasks", tasks);
  logActivity("Completed follow-up for " + task.student);

  renderFollowups();
});


/* =====================================================
 15. REPORTS
===================================================== */

function renderReports() {
  const activeStudents = students.length;
  const awaiting = students.filter(s =>
      s.status.includes("awaiting placement")
  ).length;

  const assigned = students.filter(s =>
      s.status.includes("Group assigned")
  ).length;

  const totalPayments = payments.reduce(
      (sum, payment) => sum + Number(payment.amount), 0
  );

  pageContent.innerHTML =
      pageHeading(
          "Reports",
          "Summary of student enrolment and payment records."
      ) +

      `<div class="stats-grid">

          <div class="stat-card">
              <p>Total Student Records</p>
              <h2>${activeStudents}</h2>
          </div>

          <div class="stat-card">
              <p>Awaiting Placement</p>
              <h2>${awaiting}</h2>
          </div>

          <div class="stat-card">
              <p>Group Assigned</p>
              <h2>${assigned}</h2>
          </div>

          <div class="stat-card">
              <p>Total Payments Recorded</p>
              <h2>${payments.length}</h2>
          </div>

      </div>` +

      panel("Payment Summary", `
          <h3>${money(totalPayments)}</h3>
          <p class="muted">Total successful demonstration payment records.</p>
      `) +

      panel("Enrolment Status Summary", `
          <div class="report-grid">
              <div class="detail-box">
                  <small>Awaiting placement test</small>
                  <strong>${awaiting}</strong>
              </div>

              <div class="detail-box">
                  <small>Awaiting group</small>
                  <strong>${students.filter(s => s.status.includes("awaiting group")).length}</strong>
              </div>

              <div class="detail-box">
                  <small>Awaiting payment</small>
                  <strong>${students.filter(s => s.status.includes("awaiting payment")).length}</strong>
              </div>
          </div>
      `);
}


/* =====================================================
 16. ACTIVITY LOGS
===================================================== */

function renderLogs() {
  pageContent.innerHTML =
      pageHeading(
          "Activity Logs",
          "Review actions recorded by the demonstration system."
      ) +

      panel("System Activity History", `
          ${logs.length ? `
              <div class="table-wrapper">
                  <table>
                      <thead>
                          <tr>
                              <th>Date and Time</th>
                              <th>Staff Member</th>
                              <th>Role</th>
                              <th>Activity</th>
                          </tr>
                      </thead>
                      <tbody>
                          ${logs.map(item => `
                              <tr>
                                  <td>${escapeHTML(item.date)}</td>
                                  <td>${escapeHTML(item.user)}</td>
                                  <td>${escapeHTML(item.role)}</td>
                                  <td>${escapeHTML(item.action)}</td>
                              </tr>
                          `).join("")}
                      </tbody>
                  </table>
              </div>
          ` : `<div class="empty-state">No activity recorded yet.</div>`}
      `);
}


/* =====================================================
 17. STAFF AND SETTINGS
===================================================== */

function renderSettings() {
  pageContent.innerHTML =
      pageHeading(
          "Staff and Settings",
          "View demonstration staff accounts and application settings."
      ) +

      panel("Add Staff Member", `
          <form id="staffForm">

              <div class="form-grid">

                  <div class="form-group">
                      <label>Full Name</label>
                      <input name="name" required>
                  </div>

                  <div class="form-group">
                      <label>Username</label>
                      <input name="username" required>
                  </div>

                  <div class="form-group">
                      <label>Role</label>
                      <select name="role">
                          <option>Administrator</option>
                          <option>Cashier</option>
                          <option>Coordinator</option>
                          <option>Branch Manager</option>
                      </select>
                  </div>

                  <div class="form-group">
                      <label>Branch</label>
                      <select name="branch">
                          <option>Tashkent</option>
                          <option>Fergana</option>
                      </select>
                  </div>

                  <div class="form-group">
                      <label>Demonstration Password</label>
                      <input name="password" required>
                  </div>

              </div>

              <button class="btn primary">Add Staff Member</button>

          </form>
      `) +

      panel("Staff Accounts", staffTable()) +

      panel("Application Information", `
          <div class="notice">
              This is a coursework demonstration. Accounts, passwords and data are stored
              locally in the browser. Do not use real staff passwords or confidential student information.
          </div>

          <p><strong>Application:</strong> IELTS ZONE Student Enrolment System</p>
          <p><strong>Design:</strong> Navy and White</p>
          <p><strong>Storage:</strong> Browser localStorage</p>
          <p><strong>Version:</strong> Coursework Prototype 1.0</p>

          <button class="btn secondary" id="exportData">Export Demonstration Data</button>
      `);

  document.getElementById("staffForm").addEventListener("submit", function(event) {
      event.preventDefault();

      const data = Object.fromEntries(new FormData(event.target));

      if (staff.some(s => s.username === data.username)) {
          notify("This username already exists.");
          return;
      }

      staff.push({
          id: makeID("ST"),
          ...data
      });

      saveData("iz_staff", staff);
      logActivity("Added staff account " + data.username);

      renderSettings();
  });

  document.getElementById("exportData").addEventListener("click", exportData);
}

function staffTable() {
  return `
      <div class="table-wrapper">
          <table>
              <thead>
                  <tr>
                      <th>Staff ID</th>
                      <th>Name</th>
                      <th>Username</th>
                      <th>Role</th>
                      <th>Branch</th>
                  </tr>
              </thead>
              <tbody>
                  ${staff.map(person => `
                      <tr>
                          <td>${escapeHTML(person.id)}</td>
                          <td>${escapeHTML(person.name)}</td>
                          <td>${escapeHTML(person.username)}</td>
                          <td>${escapeHTML(person.role)}</td>
                          <td>${escapeHTML(person.branch)}</td>
                      </tr>
                  `).join("")}
              </tbody>
          </table>
      </div>
  `;
}


/* =====================================================
 18. EXPORT DEMONSTRATION DATA
===================================================== */

function exportData() {
  const data = {
      students,
      groups,
      payments,
      tasks,
      placementTests,
      staff: staff.map(person => ({
          id: person.id,
          name: person.name,
          username: person.username,
          role: person.role,
          branch: person.branch
      })),
      logs
  };

  const file = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: "application/json" }
  );

  const url = URL.createObjectURL(file);

  const link = document.createElement("a");
  link.href = url;
  link.download = "IELTS-ZONE-Demonstration-Data.json";
  link.click();

  URL.revokeObjectURL(url);
}


/* =====================================================
 19. INITIAL APPLICATION STATE
===================================================== */

console.log("IELTS ZONE Student Enrolment System loaded.");
console.log("Please sign in using the demonstration credentials.");