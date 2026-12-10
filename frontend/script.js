let patients = JSON.parse(localStorage.getItem("patients")) || [];
let appointments = JSON.parse(localStorage.getItem("appointments")) || [];
let editingPatientId = null;
let patientBST = null;

function savePatients() {
    localStorage.setItem("patients", JSON.stringify(patients));
}

function saveAppointments() {
    localStorage.setItem("appointments", JSON.stringify(appointments));
}

function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

/* ---------------- DASHBOARD ---------------- */

function updateDashboard() {
    const pc = document.getElementById("patientCount");
    const ac = document.getElementById("appointmentCount");
    const rc = document.getElementById("recordCount");

    if (pc) pc.textContent = patients.length;
    if (ac) ac.textContent = appointments.length;
    if (rc) rc.textContent = patients.filter(p => p.condition).length;
}

/* ---------------- PATIENT FORM ---------------- */

function openPatientForm() {
    const modal = document.getElementById("patientModal");
    if (!modal) return;

    modal.style.display = "flex";

    const title = document.getElementById("patientFormTitle");
    if (title) {
        title.textContent = editingPatientId
            ? "Edit Patient"
            : "Add New Patient";
    }
}

function closePatientForm() {
    const modal = document.getElementById("patientModal");
    const form = document.getElementById("patientForm");

    if (modal) modal.style.display = "none";
    if (form) form.reset();

    editingPatientId = null;
}

function savePatient(event) {
    event.preventDefault();

    const name = document.getElementById("patientName").value.trim();
    const age = document.getElementById("patientAge").value;
    const gender = document.getElementById("patientGender").value;
    const phone = document.getElementById("patientPhone").value.trim();
    const condition = document.getElementById("patientCondition").value.trim();

    if (!name || !age || !gender || !phone || !condition) {
        alert("Please fill all patient details.");
        return;
    }

    if (editingPatientId) {
        const patient = patients.find(p => p.id === editingPatientId);

        if (patient) {
            Object.assign(patient, {
                name, age: Number(age), gender, phone, condition
            });
        }

        alert("Patient updated successfully.");
    } else {
        patients.push({
            id: "P" + Date.now(),
            name,
            age: Number(age),
            gender,
            phone,
            condition
        });

        alert("Patient added successfully.");
    }

    savePatients();
    closePatientForm();
    displayPatients();
    displayRecords();
    loadPatientOptions();
    updateDashboard();
}

function displayPatients(list = patients) {
    const container = document.getElementById("patientList");
    if (!container) return;

    const total = document.getElementById("patientTotal");
    if (total) total.textContent = `${list.length} Patient${list.length !== 1 ? "s" : ""}`;

    if (!list.length) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No patients found</h3>
                <p>Add a patient to begin.</p>
            </div>`;
        return;
    }

    container.innerHTML = list.map(p => `
        <div class="patient-item">
            <div>
                <h3>${escapeHTML(p.name)}</h3>
                <p><strong>ID:</strong> ${escapeHTML(p.id)}
                | Age: ${escapeHTML(p.age)} | ${escapeHTML(p.gender)}</p>
                <p>📞 ${escapeHTML(p.phone)}
                | 🩺 ${escapeHTML(p.condition)}</p>
            </div>
            <div class="patient-actions">
                <button class="secondary-btn"
                    onclick="editPatient('${escapeHTML(p.id)}')">Edit</button>
                <button class="danger-btn"
                    onclick="deletePatient('${escapeHTML(p.id)}')">Delete</button>
            </div>
        </div>`).join("");
}

function searchPatients() {
    const input = document.getElementById("patientSearch");
    if (!input) return;

    const value = input.value.toLowerCase().trim();

    displayPatients(patients.filter(p =>
        p.name.toLowerCase().includes(value) ||
        p.id.toLowerCase().includes(value)
    ));
}

function editPatient(id) {
    const p = patients.find(patient => patient.id === id);
    if (!p) return;

    editingPatientId = id;

    document.getElementById("patientName").value = p.name;
    document.getElementById("patientAge").value = p.age;
    document.getElementById("patientGender").value = p.gender;
    document.getElementById("patientPhone").value = p.phone;
    document.getElementById("patientCondition").value = p.condition;

    openPatientForm();
}

function deletePatient(id) {
    const p = patients.find(patient => patient.id === id);
    if (!p || !confirm(`Delete ${p.name}?`)) return;

    patients = patients.filter(patient => patient.id !== id);
    appointments = appointments.filter(a => a.patientId !== id);

    savePatients();
    saveAppointments();
    displayPatients();
    displayAppointments();
    displayRecords();
    loadPatientOptions();
    updateDashboard();
}

/* ---------------- APPOINTMENTS ---------------- */

function openAppointmentForm() {
    loadPatientOptions();

    const modal = document.getElementById("appointmentModal");
    if (modal) modal.style.display = "flex";
}

function closeAppointmentForm() {
    const modal = document.getElementById("appointmentModal");
    const form = document.getElementById("appointmentForm");

    if (modal) modal.style.display = "none";
    if (form) form.reset();
}

function loadPatientOptions() {
    const select = document.getElementById("appointmentPatient");
    if (!select) return;

    select.innerHTML = '<option value="">Select Patient</option>';

    patients.forEach(p => {
        const option = document.createElement("option");
        option.value = p.id;
        option.textContent = `${p.name} (${p.id})`;
        select.appendChild(option);
    });
}

function saveAppointment(event) {
    event.preventDefault();

    const patientId = document.getElementById("appointmentPatient").value;
    const date = document.getElementById("appointmentDate").value;
    const time = document.getElementById("appointmentTime").value;
    const reason = document.getElementById("appointmentReason").value.trim();

    const patient = patients.find(p => p.id === patientId);

    if (!patient || !date || !time || !reason) {
        alert("Please fill all appointment details and select a patient.");
        return;
    }

    appointments.push({
        id: "A" + Date.now(),
        patientId,
        patientName: patient.name,
        date,
        time,
        reason
    });

    saveAppointments();
    closeAppointmentForm();
    displayAppointments();
    updateDashboard();

    alert("Appointment added successfully.");
}

function displayAppointments() {
    const container = document.getElementById("appointmentList");
    if (!container) return;

    const total = document.getElementById("appointmentTotal");
    if (total) {
        total.textContent = `${appointments.length} Appointment${appointments.length !== 1 ? "s" : ""}`;
    }

    if (!appointments.length) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No appointments</h3>
                <p>Add an appointment to begin.</p>
            </div>`;
        return;
    }

    container.innerHTML = appointments.map(a => `
        <div class="patient-item">
            <div>
                <h3>${escapeHTML(a.patientName)}</h3>
                <p>Patient ID: ${escapeHTML(a.patientId)}</p>
                <p>📅 ${escapeHTML(a.date)} | ⏰ ${escapeHTML(a.time)}</p>
                <p>📝 ${escapeHTML(a.reason)}</p>
            </div>
            <div class="patient-actions">
                <button class="danger-btn"
                    onclick="deleteAppointment('${escapeHTML(a.id)}')">Remove</button>
            </div>
        </div>`).join("");
}

function deleteAppointment(id) {
    if (!confirm("Remove this appointment?")) return;

    appointments = appointments.filter(a => a.id !== id);
    saveAppointments();
    displayAppointments();
    updateDashboard();
}

/* ---------------- MEDICAL RECORDS ---------------- */

function displayRecords() {
    const container = document.getElementById("recordList");
    if (!container) return;

    const total = document.getElementById("recordTotal");
    if (total) {
        total.textContent = `${patients.length} Record${patients.length !== 1 ? "s" : ""}`;
    }

    if (!patients.length) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>No medical records</h3>
                <p>Add a patient first.</p>
            </div>`;
        return;
    }

    container.innerHTML = patients.map(p => `
        <div class="patient-item">
            <div>
                <h3>${escapeHTML(p.name)}</h3>
                <p>Patient ID: ${escapeHTML(p.id)}</p>
                <p>Age: ${escapeHTML(p.age)} | Gender: ${escapeHTML(p.gender)}</p>
                <p>Condition: <strong>${escapeHTML(p.condition)}</strong></p>
                <p>Phone: ${escapeHTML(p.phone)}</p>
            </div>
        </div>`).join("");
}

/* ---------------- PATIENT GRAPH ---------------- */

function createPatientGraph() {
    const graph = {};

    patients.forEach(p => graph[p.id] = []);

    for (let i = 0; i < patients.length; i++) {
        for (let j = i + 1; j < patients.length; j++) {
            if (patients[i].condition.toLowerCase() ===
                patients[j].condition.toLowerCase()) {
                graph[patients[i].id].push(patients[j].id);
                graph[patients[j].id].push(patients[i].id);
            }
        }
    }

    return graph;
}

function showGraph() {
    const area = document.getElementById("graphArea");
    if (!area) return;

    if (!patients.length) {
        area.textContent = "Add patients first to create the graph.";
        return;
    }

    const graph = createPatientGraph();

    area.innerHTML = `
        <div class="graph-display">
            <h3>Patient Graph</h3>
            <div class="graph-nodes">
                ${patients.map(p => `
                    <div class="graph-node">
                        <strong>${escapeHTML(p.id)}</strong>
                        <span>${escapeHTML(p.name)}</span>
                    </div>`).join("")}
            </div>
            <div class="graph-connections">
                ${Object.keys(graph).map(id => `
                    <p><strong>${escapeHTML(id)}</strong> →
                    ${graph[id].length ? graph[id].map(escapeHTML).join(" → ") : "No connection"}</p>
                `).join("")}
            </div>
        </div>`;
}

function runBFS() {
    const result = document.getElementById("graphResult");
    if (!result) return;

    if (!patients.length) {
        result.textContent = "Add patients first.";
        return;
    }

    const graph = createPatientGraph();
    const visited = new Set();
    const order = [];

    patients.forEach(p => {
        if (visited.has(p.id)) return;

        const queue = [p.id];
        visited.add(p.id);

        while (queue.length) {
            const current = queue.shift();
            order.push(current);

            graph[current].forEach(next => {
                if (!visited.has(next)) {
                    visited.add(next);
                    queue.push(next);
                }
            });
        }
    });

    result.innerHTML = "<strong>BFS Traversal:</strong> " + order.map(escapeHTML).join(" → ");
}

function runDFS() {
    const result = document.getElementById("graphResult");
    if (!result) return;

    if (!patients.length) {
        result.textContent = "Add patients first.";
        return;
    }

    const graph = createPatientGraph();
    const visited = new Set();
    const order = [];

    function dfs(id) {
        if (visited.has(id)) return;
        visited.add(id);
        order.push(id);
        graph[id].forEach(dfs);
    }

    patients.forEach(p => dfs(p.id));

    result.innerHTML = "<strong>DFS Traversal:</strong> " + order.map(escapeHTML).join(" → ");
}

/* ---------------- BINARY SEARCH TREE ---------------- */

class TreeNode {
    constructor(patient) {
        this.patient = patient;
        this.left = null;
        this.right = null;
    }
}

function insertBST(root, patient) {
    if (!root) return new TreeNode(patient);

    if (Number(patient.age) < Number(root.patient.age)) {
        root.left = insertBST(root.left, patient);
    } else {
        root.right = insertBST(root.right, patient);
    }

    return root;
}

function buildPatientBST() {
    const area = document.getElementById("bstArea");
    if (!area) return;

    patientBST = null;

    if (!patients.length) {
        area.textContent = "Add patients first to build the BST.";
        return;
    }

    patients.forEach(p => {
        patientBST = insertBST(patientBST, p);
    });

    function draw(node) {
        if (!node) return "";

        return `
            <div class="bst-node">
                ${escapeHTML(node.patient.name)}
                <small>Age: ${escapeHTML(node.patient.age)}</small>
            </div>
            <div class="bst-children">
                <div><strong>Left</strong>${draw(node.left) || "<p>None</p>"}</div>
                <div><strong>Right</strong>${draw(node.right) || "<p>None</p>"}</div>
            </div>`;
    }

    area.innerHTML = `<div class="bst-display">${draw(patientBST)}</div>`;
}

function getBST() {
    if (!patientBST) buildPatientBST();
    return patientBST;
}

function bstTraversal(type) {
    const result = document.getElementById("bstResult");
    if (!result) return;

    const root = getBST();
    if (!root) {
        result.textContent = "Add patients first.";
        return;
    }

    const output = [];

    function walk(node) {
        if (!node) return;

        if (type === "preorder") output.push(node.patient.name);
        walk(node.left);
        if (type === "inorder") output.push(`${node.patient.name} (${node.patient.age})`);
        walk(node.right);
        if (type === "postorder") output.push(node.patient.name);
    }

    walk(root);
    result.innerHTML = `<strong>${type.charAt(0).toUpperCase() + type.slice(1)}:</strong> ${
        output.map(escapeHTML).join(" → ")
    }`;
}

function bstInorder() { bstTraversal("inorder"); }
function bstPreorder() { bstTraversal("preorder"); }
function bstPostorder() { bstTraversal("postorder"); }

/* ---------------- SEARCHING ---------------- */

function linearPatientSearch() {
    const input = document.getElementById("analyticsSearch");
    const result = document.getElementById("searchSortResult");
    if (!input || !result) return;

    const value = input.value.trim().toLowerCase();
    if (!value) {
        result.textContent = "Enter a patient name.";
        return;
    }

    const p = patients.find(patient =>
        patient.name.toLowerCase().includes(value)
    );

    result.innerHTML = p
        ? `<strong>Linear Search:</strong> Patient found → ${escapeHTML(p.name)} (${escapeHTML(p.id)})`
        : "Patient not found.";
}

function binaryPatientSearch() {
    const input = document.getElementById("analyticsSearch");
    const result = document.getElementById("searchSortResult");
    if (!input || !result) return;

    const value = input.value.trim().toLowerCase();
    if (!value) {
        result.textContent = "Enter a patient name.";
        return;
    }

    const sorted = [...patients].sort((a, b) =>
        a.name.toLowerCase().localeCompare(b.name.toLowerCase())
    );

    let left = 0;
    let right = sorted.length - 1;

    while (left <= right) {
        const middle = Math.floor((left + right) / 2);
        const name = sorted[middle].name.toLowerCase();

        if (name === value) {
            result.innerHTML = `<strong>Binary Search:</strong> Patient found → ${
                escapeHTML(sorted[middle].name)
            } (${escapeHTML(sorted[middle].id)})`;
            return;
        }

        if (name < value) left = middle + 1;
        else right = middle - 1;
    }

    result.textContent = "Patient not found using Binary Search.";
}

/* ---------------- SORTING ---------------- */

function sortPatientsInsertion() {
    const result = document.getElementById("searchSortResult");
    if (!result) return;

    const arr = [...patients];

    for (let i = 1; i < arr.length; i++) {
        const current = arr[i];
        let j = i - 1;

        while (j >= 0 &&
            arr[j].name.localeCompare(current.name) > 0) {
            arr[j + 1] = arr[j];
            j--;
        }

        arr[j + 1] = current;
    }

    result.innerHTML = "<strong>Insertion Sort:</strong> " +
        (arr.map(p => escapeHTML(p.name)).join(" → ") || "No patients");
}

function mergeSort(arr) {
    if (arr.length <= 1) return arr;

    const middle = Math.floor(arr.length / 2);

    return merge(
        mergeSort(arr.slice(0, middle)),
        mergeSort(arr.slice(middle))
    );
}

function merge(left, right) {
    const result = [];
    let i = 0;
    let j = 0;

    while (i < left.length && j < right.length) {
        if (left[i].name.localeCompare(right[j].name) <= 0) {
            result.push(left[i++]);
        } else {
            result.push(right[j++]);
        }
    }

    return result.concat(left.slice(i), right.slice(j));
}

function sortPatientsMerge() {
    const result = document.getElementById("searchSortResult");
    if (!result) return;

    const sorted = mergeSort([...patients]);

    result.innerHTML = "<strong>Merge Sort:</strong> " +
        (sorted.map(p => escapeHTML(p.name)).join(" → ") || "No patients");
}

/* ---------------- PAGE INITIALIZATION ---------------- */

document.addEventListener("DOMContentLoaded", function() {
    const patientForm = document.getElementById("patientForm");
    if (patientForm) {
        patientForm.addEventListener("submit", savePatient);
    }

    const appointmentForm = document.getElementById("appointmentForm");
    if (appointmentForm) {
        appointmentForm.addEventListener("submit", saveAppointment);
    }

    updateDashboard();
    displayPatients();
    displayAppointments();
    displayRecords();
    loadPatientOptions();
});
/* -------- GREEDY ALGORITHM: APPOINTMENT OPTIMIZATION -------- */

function runGreedyAppointments() {
    const result = document.getElementById("greedyResult");

    if (!result) {
        alert("Greedy result area not found in patient-analytics.html");
        return;
    }

    // Use appointments already saved in CarePoint.
    if (!appointments || appointments.length === 0) {
        result.textContent = "Please add appointments first.";
        return;
    }

    // Assume every appointment lasts 30 minutes.
    const activities = appointments.map(a => {
        const parts = String(a.time || "").split(":").map(Number);

        return {
            name: a.patientName || "Patient",
            date: String(a.date || ""),
            time: String(a.time || ""),
            start: parts[0] * 60 + parts[1],
            end: parts[0] * 60 + parts[1] + 30
        };
    }).filter(a =>
        a.date &&
        a.time &&
        Number.isFinite(a.start) &&
        a.start >= 0 &&
        a.start < 1440
    );

    if (activities.length === 0) {
        result.textContent = "No valid appointments found.";
        return;
    }

    // Greedy strategy: select the earliest-finishing appointment first.
    activities.sort((a, b) =>
        a.date.localeCompare(b.date) || a.end - b.end
    );

    const selected = [];
    let currentDate = "";
    let lastEnd = -1;

    for (const activity of activities) {
        if (activity.date !== currentDate) {
            currentDate = activity.date;
            lastEnd = -1;
        }

        if (activity.start >= lastEnd) {
            selected.push(activity);
            lastEnd = activity.end;
        }
    }

    result.innerHTML = `
        <h3>Appointment Optimization Results</h3>
        <p><strong>Appointments selected:</strong> ${selected.length}</p>
        <p><strong>Strategy:</strong> Earliest finishing time first</p>
        <p><strong>Assumed duration:</strong> 30 minutes per appointment</p>
        <ul>
            ${selected.map(a => `
                <li>
                    ${escapeHTML(a.name)} —
                    ${escapeHTML(a.date)} at ${escapeHTML(a.time)}
                </li>
            `).join("")}
        </ul>
    `;
}
/* =====================================================
   APPOINTMENT SLOT OPTIMIZATION - GREEDY ALGORITHM
===================================================== */

function runGreedyAppointments() {
    const result = document.getElementById("greedyResult");
    if (!result) return;

    if (!appointments || appointments.length === 0) {
        result.textContent =
            "Please add appointments first.";
        return;
    }

    const activities = appointments.map(a => {
        const timeText = String(a.time || "").trim();
        const match = timeText.match(
            /^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i
        );

        if (!match) return null;

        let hour = Number(match[1]);
        const minute = Number(match[2]);
        const meridiem = match[3]
            ? match[3].toUpperCase()
            : "";

        if (minute > 59) return null;

        if (meridiem) {
            if (hour < 1 || hour > 12) return null;
            if (meridiem === "AM" && hour === 12) hour = 0;
            if (meridiem === "PM" && hour !== 12) hour += 12;
        }

        if (hour < 0 || hour > 23) return null;

        const start = hour * 60 + minute;

        return {
            name: a.patientName || "Patient",
            date: String(a.date || ""),
            time: timeText,
            start: start,
            end: start + 30
        };
    }).filter(a => a && a.date);

    if (activities.length === 0) {
        result.textContent =
            "No valid appointments found. Check the appointment date and time.";
        return;
    }

    // Greedy strategy: choose the appointment that finishes earliest.
    activities.sort((a, b) =>
        a.date.localeCompare(b.date) ||
        a.end - b.end ||
        a.start - b.start
    );

    const selected = [];
    const skipped = [];

    let currentDate = "";
    let lastEnd = -1;

    for (const activity of activities) {
        if (activity.date !== currentDate) {
            currentDate = activity.date;
            lastEnd = -1;
        }

        if (activity.start >= lastEnd) {
            selected.push(activity);
            lastEnd = activity.end;
        } else {
            skipped.push(activity);
        }
    }

    result.innerHTML = `
        <h3>Appointment Optimization Results</h3>
        <p><strong>Appointments selected:</strong>
            ${selected.length}</p>
        <p><strong>Overlapping appointments skipped:</strong>
            ${skipped.length}</p>
        <p><strong>Greedy strategy:</strong>
            Earliest finishing time first.</p>
        <p>Each appointment is assumed to last 30 minutes.</p>
        <ul>
            ${selected.map(a => `
                <li>
                    ${escapeHTML(a.name)} —
                    ${escapeHTML(a.date)} at ${escapeHTML(a.time)}
                </li>
            `).join("")}
        </ul>
    `;
}


/* =====================================================
   MEDICAL SUPPLY SELECTION - DYNAMIC PROGRAMMING
   0/1 Knapsack
===================================================== */

function runKnapsackDemo() {
    const result = document.getElementById("knapsackResult");
    const input = document.getElementById("knapsackCapacity");

    if (!result || !input) return;

    const capacity = Number(input.value);

    if (!Number.isInteger(capacity) ||
        capacity < 0 || capacity > 30) {
        result.textContent =
            "Enter a whole-number capacity between 0 and 30.";
        return;
    }

    // Example data for demonstrating the algorithm.
    const items = [
        { name: "First Aid Kit", weight: 3, value: 40 },
        { name: "Stethoscope", weight: 2, value: 30 },
        { name: "Thermometer", weight: 1, value: 20 },
        { name: "BP Monitor", weight: 4, value: 50 },
        { name: "Glucose Meter", weight: 2, value: 35 }
    ];

    const n = items.length;

    // dp[i][w] stores the maximum value obtainable
    // using the first i items with capacity w.
    const dp = Array.from(
        { length: n + 1 },
        () => Array(capacity + 1).fill(0)
    );

    for (let i = 1; i <= n; i++) {
        const item = items[i - 1];

        for (let w = 0; w <= capacity; w++) {
            dp[i][w] = dp[i - 1][w];

            if (item.weight <= w) {
                dp[i][w] = Math.max(
                    dp[i][w],
                    item.value + dp[i - 1][w - item.weight]
                );
            }
        }
    }

    const chosen = [];
    let remaining = capacity;

    for (let i = n; i > 0; i--) {
        if (dp[i][remaining] > dp[i - 1][remaining]) {
            const item = items[i - 1];
            chosen.push(item);
            remaining -= item.weight;
        }
    }

    chosen.reverse();

    const totalWeight = chosen.reduce(
        (sum, item) => sum + item.weight, 0
    );

    result.innerHTML = `
        <h3>Medical Supply Selection Results</h3>
        <p><strong>Capacity:</strong> ${capacity}</p>
        <p><strong>Selected supplies:</strong></p>
        <ul>
            ${chosen.map(item => `
                <li>
                    ${escapeHTML(item.name)} —
                    Weight: ${item.weight},
                    Value: ${item.value}
                </li>
            `).join("") || "<li>No supplies selected.</li>"}
        </ul>
        <p><strong>Total weight:</strong> ${totalWeight}</p>
        <p><strong>Maximum total value:</strong> ${dp[n][capacity]}</p>
        <p>Dynamic programming stores solutions for smaller capacities
           and uses them to calculate the best result.</p>
        <p><em>These supply values are sample data for demonstrating
           the algorithm.</em></p>
    `;
}


/* =====================================================
   N-QUEENS - BACKTRACKING ALGORITHM
===================================================== */

function runNQueensDemo() {
    const result = document.getElementById("nQueensResult");
    const input = document.getElementById("nQueensSize");

    if (!result || !input) return;

    const n = Number(input.value);

    if (!Number.isInteger(n) || n < 4 || n > 8) {
        result.textContent =
            "Enter a board size between 4 and 8.";
        return;
    }

    const board = Array(n).fill(-1);

    const columns = new Set();
    const diagonalDown = new Set();
    const diagonalUp = new Set();

    function placeQueen(row) {
        if (row === n) return true;

        for (let col = 0; col < n; col++) {
            const down = row - col;
            const up = row + col;

            if (
                columns.has(col) ||
                diagonalDown.has(down) ||
                diagonalUp.has(up)
            ) {
                continue;
            }

            // Place a queen in this position.
            board[row] = col;
            columns.add(col);
            diagonalDown.add(down);
            diagonalUp.add(up);

            if (placeQueen(row + 1)) {
                return true;
            }

            // Backtrack when the placement cannot produce a solution.
            board[row] = -1;
            columns.delete(col);
            diagonalDown.delete(down);
            diagonalUp.delete(up);
        }

        return false;
    }

    if (!placeQueen(0)) {
        result.textContent = "No solution found.";
        return;
    }

    result.innerHTML = `
        <h3>N-Queens Solution (${n} × ${n})</h3>
        <p>No two queens share a row, column or diagonal.</p>

        <div style="
            display: grid;
            grid-template-columns: repeat(${n}, 38px);
            width: max-content;
            border: 2px solid #64748b;
            margin: 12px 0;
        ">
            ${board.map((queenCol, row) =>
                Array.from({ length: n }, (_, col) => `
                    <div style="
                        width: 38px;
                        height: 38px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 25px;
                        background: ${(row + col) % 2 === 0
                            ? "#e0f2fe" : "#94a3b8"};
                    ">
                        ${queenCol === col ? "♛" : ""}
                    </div>
                `).join("")
            ).join("")}
        </div>

        <p><strong>Queens placed:</strong> ${n}</p>
        <p>Backtracking tries positions and reverses a placement
           when it leads to a dead end.</p>
    `;
}
/* =====================================================
   CAREPOINT - ADDITIONAL ALGORITHMS
===================================================== */

/* 1. GREEDY ALGORITHM: APPOINTMENT SLOT OPTIMIZATION */

function runGreedyAppointments() {
    const result = document.getElementById("greedyResult");
    if (!result) return;

    if (appointments.length === 0) {
        result.textContent = "Please add appointments first.";
        return;
    }

    const activities = appointments.map(a => {
        const match = String(a.time || "").match(
            /^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i
        );

        if (!match) return null;

        let hour = Number(match[1]);
        const minute = Number(match[2]);
        const period = match[3]?.toUpperCase();

        if (minute > 59) return null;

        if (period) {
            if (hour < 1 || hour > 12) return null;
            if (period === "AM" && hour === 12) hour = 0;
            if (period === "PM" && hour !== 12) hour += 12;
        }

        if (hour < 0 || hour > 23) return null;

        const start = hour * 60 + minute;

        return {
            name: a.patientName || "Patient",
            date: String(a.date || ""),
            time: String(a.time),
            start,
            end: start + 30
        };
    }).filter(a => a && a.date);

    if (activities.length === 0) {
        result.textContent = "No valid appointments found.";
        return;
    }

    // Greedy choice: earliest finishing appointment first.
    activities.sort((a, b) =>
        a.date.localeCompare(b.date) || a.end - b.end
    );

    const selected = [];
    let currentDate = "";
    let lastEnd = -1;

    for (const activity of activities) {
        if (activity.date !== currentDate) {
            currentDate = activity.date;
            lastEnd = -1;
        }

        if (activity.start >= lastEnd) {
            selected.push(activity);
            lastEnd = activity.end;
        }
    }

    result.innerHTML = `
        <h3>Appointment Optimization Results</h3>
        <p>Appointments selected: ${selected.length}</p>
        <p>Strategy: Earliest finishing time first</p>
        <p>Assumed appointment duration: 30 minutes</p>
        <ul>
            ${selected.map(a => `
                <li>${escapeHTML(a.name)} —
                ${escapeHTML(a.date)} at ${escapeHTML(a.time)}</li>
            `).join("")}
        </ul>
    `;
}


/* 2. DYNAMIC PROGRAMMING: 0/1 KNAPSACK */

function runKnapsackDemo() {
    const result = document.getElementById("knapsackResult");
    const input = document.getElementById("knapsackCapacity");

    if (!result || !input) return;

    const capacity = Number(input.value);

    if (!Number.isInteger(capacity) ||
        capacity < 0 || capacity > 30) {
        result.textContent = "Enter a capacity between 0 and 30.";
        return;
    }

    const items = [
        { name: "First Aid Kit", weight: 3, value: 40 },
        { name: "Stethoscope", weight: 2, value: 30 },
        { name: "Thermometer", weight: 1, value: 20 },
        { name: "BP Monitor", weight: 4, value: 50 },
        { name: "Glucose Meter", weight: 2, value: 35 }
    ];

    const n = items.length;
    const dp = Array.from(
        { length: n + 1 },
        () => Array(capacity + 1).fill(0)
    );

    for (let i = 1; i <= n; i++) {
        const item = items[i - 1];

        for (let w = 0; w <= capacity; w++) {
            dp[i][w] = dp[i - 1][w];

            if (item.weight <= w) {
                dp[i][w] = Math.max(
                    dp[i][w],
                    item.value + dp[i - 1][w - item.weight]
                );
            }
        }
    }

    const chosen = [];
    let remaining = capacity;

    for (let i = n; i > 0; i--) {
        if (dp[i][remaining] > dp[i - 1][remaining]) {
            chosen.push(items[i - 1]);
            remaining -= items[i - 1].weight;
        }
    }

    chosen.reverse();

    result.innerHTML = `
        <h3>Medical Supply Selection Results</h3>
        <p>Capacity: ${capacity}</p>
        <p><strong>Selected supplies:</strong></p>
        <ul>
            ${chosen.map(item => `
                <li>${escapeHTML(item.name)} —
                Weight: ${item.weight}, Value: ${item.value}</li>
            `).join("") || "<li>No supplies selected.</li>"}
        </ul>
        <p>Total weight: ${
            chosen.reduce((sum, item) => sum + item.weight, 0)
        }</p>
        <p><strong>Maximum total value: ${dp[n][capacity]}</strong></p>
        <p>Dynamic Programming reuses results from smaller capacities.</p>
        <p>Values shown are sample data for this algorithm demonstration.</p>
    `;
}


/* 3. BACKTRACKING: N-QUEENS */

function runNQueensDemo() {
    const result = document.getElementById("nQueensResult");
    const input = document.getElementById("nQueensSize");

    if (!result || !input) return;

    const n = Number(input.value);

    if (!Number.isInteger(n) || n < 4 || n > 8) {
        result.textContent = "Enter a board size between 4 and 8.";
        return;
    }

    const board = Array(n).fill(-1);
    const columns = new Set();
    const diagonalDown = new Set();
    const diagonalUp = new Set();

    function placeQueen(row) {
        if (row === n) return true;

        for (let col = 0; col < n; col++) {
            const down = row - col;
            const up = row + col;

            if (columns.has(col) ||
                diagonalDown.has(down) ||
                diagonalUp.has(up)) {
                continue;
            }

            board[row] = col;
            columns.add(col);
            diagonalDown.add(down);
            diagonalUp.add(up);

            if (placeQueen(row + 1)) return true;

            // Backtrack if this placement doesn't work.
            board[row] = -1;
            columns.delete(col);
            diagonalDown.delete(down);
            diagonalUp.delete(up);
        }

        return false;
    }

    if (!placeQueen(0)) {
        result.textContent = "No solution found.";
        return;
    }

    result.innerHTML = `
        <h3>N-Queens Solution (${n} × ${n})</h3>
        <p>No two queens share a row, column or diagonal.</p>
        <div style="
            display:grid;
            grid-template-columns:repeat(${n},38px);
            width:max-content;
            border:2px solid #64748b;
            margin:12px 0;">
            ${board.map((queenCol, row) =>
                Array.from({ length: n }, (_, col) => `
                    <div style="
                        width:38px;
                        height:38px;
                        display:flex;
                        align-items:center;
                        justify-content:center;
                        font-size:25px;
                        background:${(row + col) % 2 === 0
                            ? "#e0f2fe" : "#94a3b8"};">
                        ${queenCol === col ? "♛" : ""}
                    </div>
                `).join("")
            ).join("")}
        </div>
        <p>Queens placed: ${n}</p>
        <p>Backtracking tries positions and reverses choices
        that lead to a dead end.</p>
    `;
}