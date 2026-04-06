// Default Initial Data
const defaultEmployees = [
    { id: "101", name: "John Doe", gender: "Male", salary: 50000 },
    { id: "102", name: "Jane Smith", gender: "Female", salary: 62000 },
    { id: "103", name: "Alex Johnson", gender: "Other", salary: 55000 },
    { id: "104", name: "Sarah Williams", gender: "Female", salary: 75000 },
    { id: "105", name: "Michael Brown", gender: "Male", salary: 48000 }
];

// Employee Data Store (Load from localStorage or defaults)
let employees = JSON.parse(localStorage.getItem("employees")) || defaultEmployees;

// Function to save data to localStorage
function saveToLocalStorage() {
    localStorage.setItem("employees", JSON.stringify(employees));
}

// State Management
let editingId = null;

// Select DOM elements
const employeeTableBody = document.getElementById("employeeTableBody");
const totalEmployeesEl = document.getElementById("totalEmployees");
const totalSalaryEl = document.getElementById("totalSalary");
const addBtn = document.getElementById("addBtn");
const employeeIDInput = document.getElementById("employeeID");
const searchInput = document.getElementById("searchInput");

// Function to render employee table
function renderTable(dataToRender = employees) {
    employeeTableBody.innerHTML = "";
    dataToRender.forEach(employee => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${employee.id}</td>
            <td>${employee.name}</td>
            <td>${employee.gender}</td>
            <td>$${employee.salary.toLocaleString()}</td>
            <td>
                <div class="btn-group">
                    <button class="edit-btn" onclick="editEmployee('${employee.id}')">Edit</button>
                    <button class="delete-btn" onclick="deleteEmployee('${employee.id}')">Delete</button>
                </div>
            </td>
        `;
        employeeTableBody.appendChild(row);
    });
    updateSummary();
}

// Function to update summary section
function updateSummary() {
    const totalEmployees = employees.length;
    const totalSalary = employees.reduce((sum, emp) => sum + emp.salary, 0);

    totalEmployeesEl.innerText = totalEmployees;
    totalSalaryEl.innerText = `$${totalSalary.toLocaleString()}`;
}

// Function to delete employee
function deleteEmployee(id) {
    if (editingId === id) resetForm();
    employees = employees.filter(emp => emp.id !== id);
    saveToLocalStorage(); // Save changes
    renderTable();
    console.log(`Employee ${id} deleted.`);
}

// Function to edit employee
function editEmployee(id) {
    const employee = employees.find(emp => emp.id === id);
    if (!employee) return;

    editingId = id;
    
    // Fill form
    employeeIDInput.value = employee.id;
    employeeIDInput.disabled = true; // Disable ID during edit
    document.getElementById("employeeName").value = employee.name;
    document.getElementById("employeeGender").value = employee.gender;
    document.getElementById("salary").value = employee.salary;
    
    addBtn.innerText = "Update Employee";
    addBtn.style.backgroundColor = "#16a34a"; // Green for update
}

function resetForm() {
    editingId = null;
    document.getElementById("employeeForm").reset();
    employeeIDInput.disabled = false;
    addBtn.innerText = "Add Employee";
    addBtn.style.backgroundColor = ""; // Reset to primary
    document.querySelectorAll(".error-message").forEach(el => el.innerText = "");
}

// Initial render
renderTable();

// Handle Form Submission
document.getElementById("employeeForm").addEventListener("submit", function(e) {
    e.preventDefault();
    
    // Clear previous errors
    document.querySelectorAll(".error-message").forEach(el => el.innerText = "");
    
    const id = employeeIDInput.value;
    const name = document.getElementById("employeeName").value;
    const gender = document.getElementById("employeeGender").value;
    const salary = parseFloat(document.getElementById("salary").value);
    
    let isValid = true;
    
    // Validation for NEW entries only (or if ID changed)
    if (!editingId && employees.find(emp => emp.id === id)) {
        document.getElementById("idError").innerText = "ID already exists.";
        isValid = false;
    }
    
    if (isNaN(salary) || salary <= 0) {
        document.getElementById("salaryError").innerText = "Please enter a valid salary.";
        isValid = false;
    }
    
    if (isValid) {
        if (editingId) {
            // Update existing
            const index = employees.findIndex(emp => emp.id === editingId);
            employees[index] = { id: editingId, name, gender, salary };
            console.log("Employee updated:", employees[index]);
        } else {
            // Add new
            const newEmployee = { id, name, gender, salary };
            employees.push(newEmployee);
            console.log("New employee added:", newEmployee);
        }
        
        saveToLocalStorage(); // Save changes
        renderTable();
        resetForm();
    }
});

// Search functionality
searchInput.addEventListener("input", (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filteredEmployees = employees.filter(emp => 
        emp.name.toLowerCase().includes(searchTerm) || 
        emp.id.toString().toLowerCase().includes(searchTerm)
    );
    renderTable(filteredEmployees);
});
