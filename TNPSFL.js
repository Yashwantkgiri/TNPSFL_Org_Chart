// Dynamic employee array - starts empty
        let employees = [];
        let currentEditingEmployee = null;

        // Data persistence functions
        function saveDataToStorage() {
            try {
                const data = JSON.stringify(employees);
                // Store data in browser's local storage for persistence
                window.localStorage.setItem('tnpsfl_employees', data);
                console.log('Data saved successfully');
            } catch (error) {
                console.error('Error saving data:', error);
                // Fallback: store in memory variable
                window.tnpsflEmployeeData = employees;
            }
        }

        function loadDataFromStorage() {
            try {
                const data = window.localStorage.getItem('tnpsfl_employees');
                if (data) {
                    employees = JSON.parse(data);
                    console.log('Data loaded from storage:', employees.length, 'employees');
                } else {
                    // Try fallback
                    if (window.tnpsflEmployeeData) {
                        employees = window.tnpsflEmployeeData;
                    } else {
                        employees = [];
                    }
                }
            } catch (error) {
                console.error('Error loading data:', error);
                employees = [];
            }
        }

        // Initialize the application
        document.addEventListener('DOMContentLoaded', function() {
            loadDataFromStorage();
            loadEmployeeOptions();
            renderOrganizationalChart();
            renderEmployeeTable();
            renderDepartmentView();
            updateStatistics();
            
            // Add advanced features after initial load
            setTimeout(initializeAdvancedFeatures, 1000);
        });

        // Update statistics
        function updateStatistics() {
            const totalEmployees = employees.length;
            const departments = [...new Set(employees.map(emp => emp.department))];
            const levels = [...new Set(employees.map(emp => emp.level))];
            
            document.getElementById('total-employees').textContent = totalEmployees;
            document.getElementById('total-departments').textContent = departments.length;
            document.getElementById('total-levels').textContent = levels.length;
        }

        // Tab functionality
        function showTab(tabName) {
            // Hide all tabs
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            
            // Remove active class from all nav tabs
            document.querySelectorAll('.nav-tab').forEach(tab => {
                tab.classList.remove('active');
            });
            
            // Show selected tab
            document.getElementById(tabName).classList.add('active');
            event.target.classList.add('active');
            
            // Refresh data when switching tabs
            if (tabName === 'chart') {
                renderOrganizationalChart();
                updateStatistics();
            } else if (tabName === 'employee-list') {
                renderEmployeeTable();
            } else if (tabName === 'department-view') {
                renderDepartmentView();
            }
        }

        // Employee form submission
        document.getElementById('employee-form').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const employee = {
                empid: formData.get('empid'),
                name: formData.get('name'),
                role: formData.get('role'),
                level: parseInt(formData.get('level')),
                department: formData.get('department'),
                businessEntity: formData.get('businessEntity'),
                reportingTo: formData.get('reportingTo') || null,
                email: formData.get('email') || null,
                photo: formData.get('photo'),
                dateAdded: new Date().toISOString()
            };
            
            // Check if employee ID already exists
            if (employees.find(emp => emp.empid === employee.empid)) {
                showMessage('Employee ID already exists! Please use a unique ID.', 'error');
                return;
            }
            
            // Add employee to array
            employees.push(employee);
            
            // Save data
            saveDataToStorage();
            
            // Update UI
            loadEmployeeOptions();
            renderOrganizationalChart();
            renderEmployeeTable();
            renderDepartmentView();
            updateStatistics();
            
            // Show success message and reset form
            showMessage('Employee added successfully!', 'success');
            this.reset();
            document.getElementById('photo-preview').innerHTML = '<p>📷 Click to upload photo</p><small>Supported formats: JPG, PNG, GIF (Max: 5MB)</small>';
        });

        // Load employee options for reporting dropdown
        function loadEmployeeOptions() {
            const reportingSelect = document.getElementById('reportingTo');
            reportingSelect.innerHTML = '<option value="">Select Manager (Optional)</option>';
            
            employees.forEach(emp => {
                if (emp.level < 5) { // Only show potential managers
                    const option = document.createElement('option');
                    option.value = emp.empid;
                    option.textContent = `${emp.name} (${emp.role})`;
                    reportingSelect.appendChild(option);
                }
            });
        }

        // Handle photo upload preview
        function handlePhotoUpload(event) {
            const file = event.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    document.getElementById('photo-preview').innerHTML = 
                        `<img src="${e.target.result}" style="max-width: 100px; max-height: 100px; border-radius: 10px;">
                         <p style="margin-top: 10px;">${file.name}</p>`;
                };
                reader.readAsDataURL(file);
            }
        }

        // Render organizational chart
        function renderOrganizationalChart() {
            const chartContainer = document.getElementById('org-chart');
            
            if (employees.length === 0) {
                chartContainer.innerHTML = `
                    <div class="empty-state">
                        <h3>No Employees Added Yet</h3>
                        <p>Start building your organizational chart by adding employees.</p>
                        <button class="btn" onclick="showTab('add-employee')">Add First Employee</button>
                    </div>
                `;
                return;
            }
            
            chartContainer.innerHTML = '';
            
            // Group employees by level
            const levels = {};
            employees.forEach(emp => {
                if (!levels[emp.level]) {
                    levels[emp.level] = [];
                }
                levels[emp.level].push(emp);
            });
            
            // Render each level
            for (let i = 1; i <= 5; i++) {
                if (levels[i] && levels[i].length > 0) {
                    // Add connection line (except for first level)
                    if (i > 1) {
                        const connectionLine = document.createElement('div');
                        connectionLine.className = 'connection-line';
                        chartContainer.appendChild(connectionLine);
                    }
                    
                    const levelDiv = document.createElement('div');
                    levelDiv.className = 'org-level';
                    
                    levels[i].forEach(emp => {
                        const card = createEmployeeCard(emp);
                        levelDiv.appendChild(card);
                    });
                    
                    chartContainer.appendChild(levelDiv);
                }
            }
        }

        // Create employee card for org chart
        function createEmployeeCard(employee) {
            const card = document.createElement('div');
            card.className = 'employee-card';
            
            const initials = employee.name.split(' ').map(n => n[0]).join('').toUpperCase();
            
            card.innerHTML = `
                <div class="employee-photo">
                    ${employee.photo ? `<img src="${employee.photo}" alt="${employee.name}">` : initials}
                </div>
                <div class="employee-name">${employee.name}</div>
                <div class="employee-role">${employee.role}</div>
                <div class="level-badge">Level ${employee.level}</div>
            `;
            
            return card;
        }

        // Render employee table
        function renderEmployeeTable() {
            const tbody = document.getElementById('employee-tbody');
            const emptyState = document.getElementById('empty-employee-list');
            const tableContainer = document.querySelector('#employee-list .table-container');
            
            if (employees.length === 0) {
                tableContainer.style.display = 'none';
                emptyState.style.display = 'block';
                return;
            }
            
            tableContainer.style.display = 'block';
            emptyState.style.display = 'none';
            tbody.innerHTML = '';
            
            employees.forEach(emp => {
                const row = document.createElement('tr');
                const initials = emp.name.split(' ').map(n => n[0]).join('').toUpperCase();
                const manager = employees.find(e => e.empid === emp.reportingTo);
                
                row.innerHTML = `
                    <td>
                        <div class="employee-photo" style="width: 40px; height: 40px; font-size: 16px; margin: 0;">
                            ${emp.photo ? `<img src="${emp.photo}" alt="${emp.name}">` : initials}
                        </div>
                    </td>
                    <td>${emp.empid}</td>
                    <td>${emp.name}</td>
                    <td>${emp.role}</td>
                    <td>Level ${emp.level}</td>
                    <td>${emp.department}</td>
                    <td>${manager ? manager.name : 'None'}</td>
                    <td>
                        <div class="action-btns">
                            <button class="btn btn-success btn-sm" onclick="editEmployee('${emp.empid}')">Edit</button>
                            <button class="btn btn-danger btn-sm" onclick="deleteEmployee('${emp.empid}')">Delete</button>
                        </div>
                    </td>
                `;
                
                tbody.appendChild(row);
            });
        }

        // Render department view
        function renderDepartmentView() {
            const tbody = document.getElementById('department-tbody');
            const emptyState = document.getElementById('empty-department-list');
            const tableContainer = document.querySelector('#department-view .table-container');
            
            if (employees.length === 0) {
                tableContainer.style.display = 'none';
                emptyState.style.display = 'block';
                return;
            }
            
            tableContainer.style.display = 'block';
            emptyState.style.display = 'none';
            tbody.innerHTML = '';
            
            // Group by department
            const departments = {};
            employees.forEach(emp => {
                if (!departments[emp.department]) {
                    departments[emp.department] = [];
                }
                departments[emp.department].push(emp);
            });
            
            Object.keys(departments).forEach(dept => {
                const deptEmployees = departments[dept];
                const levels = [...new Set(deptEmployees.map(emp => emp.level))].sort();
                const head = deptEmployees.find(emp => emp.level === Math.min(...levels));
                const businessEntities = [...new Set(deptEmployees.map(emp => emp.businessEntity))];
                
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td><strong>${dept}</strong></td>
                    <td>${deptEmployees.length}</td>
                    <td>Level ${levels.join(', ')}</td>
                    <td>${head ? head.name : 'N/A'}</td>
                    <td>${businessEntities.join(', ')}</td>
                `;
                
                tbody.appendChild(row);
            });
        }

        // Filter employees by level
        function filterEmployees() {
            const selectedLevel = document.getElementById('levelFilter').value;
            const tbody = document.getElementById('employee-tbody');
            const rows = tbody.querySelectorAll('tr');
            
            rows.forEach(row => {
                if (!selectedLevel || row.cells[4].textContent.includes(selectedLevel)) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        }

        // Filter by department
        function filterByDepartment() {
            const selectedDept = document.getElementById('departmentFilter').value;
            const tbody = document.getElementById('department-tbody');
            const rows = tbody.querySelectorAll('tr');
            
            rows.forEach(row => {
                if (!selectedDept || row.cells[0].textContent.includes(selectedDept)) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        }

        // Edit employee
        function editEmployee(empid) {
            const employee = employees.find(emp => emp.empid === empid);
            if (employee) {
                currentEditingEmployee = empid;
                document.getElementById('edit-name').value = employee.name;
                document.getElementById('edit-role').value = employee.role;
                document.getElementById('edit-level').value = employee.level;
                document.getElementById('edit-department').value = employee.department;
                document.getElementById('editModal').style.display = 'block';
            }
        }

        // Close edit modal
        function closeEditModal() {
            document.getElementById('editModal').style.display = 'none';
            currentEditingEmployee = null;
        }

        // Handle edit form submission
        document.getElementById('edit-employee-form').addEventListener('submit', function(e) {
            e.preventDefault();
            
            if (currentEditingEmployee) {
                const employee = employees.find(emp => emp.empid === currentEditingEmployee);
                if (employee) {
                    const formData = new FormData(this);
                    employee.name = formData.get('name');
                    employee.role = formData.get('role');
                    employee.level = parseInt(formData.get('level'));
                    employee.department = formData.get('department');
                    employee.lastModified = new Date().toISOString();
                    
                    // Save data
                    saveDataToStorage();
                    
                    // Update UI
                    renderEmployeeTable();
                    renderOrganizationalChart();
                    renderDepartmentView();
                    updateStatistics();
                    closeEditModal();
                    
                    showMessage('Employee updated successfully!', 'success', 'employee-list');
                }
            }
        });

        // Delete employee
        function deleteEmployee(empid) {
            if (confirm('Are you sure you want to delete this employee? This action cannot be undone.')) {
                employees = employees.filter(emp => emp.empid !== empid);
                
                // Save data
                saveDataToStorage();
                
                // Update UI
                loadEmployeeOptions();
                renderEmployeeTable();
                renderOrganizationalChart();
                renderDepartmentView();
                updateStatistics();
                
                showMessage('Employee deleted successfully!', 'success', 'employee-list');
            }
        }

        // Reset form
        function resetForm() {
            document.getElementById('photo-preview').innerHTML = '<p>📷 Click to upload photo</p><small>Supported formats: JPG, PNG, GIF (Max: 5MB)</small>';
        }

        // Show success/error messages
        function showMessage(message, type, tabId = 'add-employee') {
            const container = document.getElementById('message-container') || 
                            document.querySelector(`#${tabId} .tab-content`) || 
                            document.getElementById(tabId);
            
            const alertDiv = document.createElement('div');
            alertDiv.className = `alert alert-${type}`;
            alertDiv.textContent = message;
            
            // Remove existing alerts
            const existingAlerts = container.querySelectorAll('.alert');
            existingAlerts.forEach(alert => alert.remove());
            
            // Add new alert
            container.insertBefore(alertDiv, container.firstChild);
            
            // Remove alert after 5 seconds
            setTimeout(() => {
                if (alertDiv.parentNode) {
                    alertDiv.remove();
                }
            }, 5000);
        }

        // Data Management Functions

        // Export to JSON
        function exportToJSON() {
            const dataStr = JSON.stringify(employees, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            const url = window.URL.createObjectURL(dataBlob);
            const downloadLink = document.createElement('a');
            downloadLink.href = url;
            downloadLink.download = 'tnpsfl_employees.json';
            downloadLink.click();
            window.URL.revokeObjectURL(url);
            showMessage('Data exported to JSON successfully!', 'success', 'data-management');
        }

        // Export to CSV
        function exportToCSV() {
            let csvContent = 'Employee ID,Name,Role,Level,Department,Business Entity,Reports To,Email,Date Added\n';
            
            employees.forEach(emp => {
                const manager = employees.find(e => e.empid === emp.reportingTo);
                csvContent += `"${emp.empid}","${emp.name}","${emp.role}",${emp.level},"${emp.department}","${emp.businessEntity}","${manager ? manager.name : 'None'}","${emp.email || ''}","${emp.dateAdded || ''}"\n`;
            });
            
            const csvBlob = new Blob([csvContent], { type: 'text/csv' });
            const csvUrl = window.URL.createObjectURL(csvBlob);
            const downloadLink = document.createElement('a');
            downloadLink.href = csvUrl;
            downloadLink.download = 'tnpsfl_employees.csv';
            downloadLink.click();
            window.URL.revokeObjectURL(csvUrl);
            showMessage('Data exported to CSV successfully!', 'success', 'data-management');
        }

        // Import from JSON
        function importFromJSON(event) {
            const file = event.target.files[0];
            if (file && file.type === 'application/json') {
                const reader = new FileReader();
                reader.onload = function(e) {
                    try {
                        const importedData = JSON.parse(e.target.result);
                        if (Array.isArray(importedData)) {
                            // Validate data structure
                            const isValidData = importedData.every(emp => 
                                emp.empid && emp.name && emp.role && emp.level && emp.department
                            );
                            
                            if (isValidData) {
                                if (confirm(`Import ${importedData.length} employees? This will replace your current data.`)) {
                                    employees = importedData;
                                    saveDataToStorage();
                                    
                                    // Update UI
                                    loadEmployeeOptions();
                                    renderOrganizationalChart();
                                    renderEmployeeTable();
                                    renderDepartmentView();
                                    updateStatistics();
                                    
                                    showMessage(`Successfully imported ${importedData.length} employees!`, 'success', 'data-management');
                                }
                            } else {
                                showMessage('Invalid data format. Please check your JSON file.', 'error', 'data-management');
                            }
                        } else {
                            showMessage('Invalid JSON format. Expected an array of employees.', 'error', 'data-management');
                        }
                    } catch (error) {
                        showMessage('Error reading JSON file. Please check the file format.', 'error', 'data-management');
                    }
                };
                reader.readAsText(file);
            } else {
                showMessage('Please select a valid JSON file.', 'error', 'data-management');
            }
            
            // Reset file input
            event.target.value = '';
        }

        // Clear all data
        function clearAllData() {
            if (confirm('Are you sure you want to clear all employee data? This action cannot be undone.')) {
                employees = [];
                saveDataToStorage();
                
                // Update UI
                loadEmployeeOptions();
                renderOrganizationalChart();
                renderEmployeeTable();
                renderDepartmentView();
                updateStatistics();
                
                showMessage('All data cleared successfully!', 'info', 'data-management');
            }
        }

        // Download sample data format
        function downloadSampleData() {
            const sampleData = [
                {
                    empid: "TNP001",
                    name: "John Doe",
                    role: "General Manager",
                    level: 1,
                    department: "Operations",
                    businessEntity: "TNPSFL",
                    reportingTo: null,
                    email: "john.doe@tnpsfl.com",
                    photo: null,
                    dateAdded: new Date().toISOString()
                },
                {
                    empid: "TNP002",
                    name: "Jane Smith",
                    role: "Senior Manager",
                    level: 2,
                    department: "Finance",
                    businessEntity: "TNPSFL",
                    reportingTo: "TNP001",
                    email: "jane.smith@tnpsfl.com",
                    photo: null,
                    dateAdded: new Date().toISOString()
                }
            ];
            
            const dataStr = JSON.stringify(sampleData, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            const url = window.URL.createObjectURL(dataBlob);
            const downloadLink = document.createElement('a');
            downloadLink.href = url;
            downloadLink.download = 'sample_employee_data.json';
            downloadLink.click();
            window.URL.revokeObjectURL(url);
            showMessage('Sample data format downloaded!', 'success', 'data-management');
        }

        // Export to PDF functionality
        async function exportToPDF() {
            if (employees.length === 0) {
                showMessage('No employees to export!', 'error', 'data-management');
                return;
            }
            
            // Create a temporary container for PDF content
            const pdfContent = document.createElement('div');
            pdfContent.style.cssText = `
                font-family: Arial, sans-serif;
                padding: 20px;
                background: white;
                width: 800px;
                margin: 0 auto;
            `;
            
            // Add header
            pdfContent.innerHTML = `
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #00b894; margin-bottom: 10px;">TNPSFL Organizational Chart</h1>
                    <p style="color: #666;">Tamil Nadu Petroleum Products and Solutions Private Limited</p>
                    <p style="color: #999; font-size: 12px;">Generated on: ${new Date().toLocaleDateString()}</p>
                    <p style="color: #999; font-size: 12px;">Total Employees: ${employees.length}</p>
                </div>
            `;
            
            // Add organizational chart
            const chartSection = document.createElement('div');
            chartSection.innerHTML = '<h2 style="color: #0984e3; border-bottom: 2px solid #00b894; padding-bottom: 10px;">Organizational Hierarchy</h2>';
            
            // Group employees by level for PDF
            const pdfLevels = {};
            employees.forEach(emp => {
                if (!pdfLevels[emp.level]) {
                    pdfLevels[emp.level] = [];
                }
                pdfLevels[emp.level].push(emp);
            });
            
            for (let i = 1; i <= 5; i++) {
                if (pdfLevels[i] && pdfLevels[i].length > 0) {
                    const levelDiv = document.createElement('div');
                    levelDiv.innerHTML = `<h3 style="color: #00b894; margin-top: 25px;">Level ${i}</h3>`;
                    
                    const employeeGrid = document.createElement('div');
                    employeeGrid.style.cssText = 'display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px; margin-bottom: 20px;';
                    
                    pdfLevels[i].forEach(emp => {
                        const manager = employees.find(e => e.empid === emp.reportingTo);
                        const empCard = document.createElement('div');
                        empCard.style.cssText = 'border: 1px solid #e1e8ed; border-radius: 8px; padding: 15px; background: #f9f9f9;';
                        empCard.innerHTML = `
                            <div style="font-weight: bold; color: #2c3e50; margin-bottom: 5px;">${emp.name}</div>
                            <div style="color: #7f8c8d; font-size: 14px; margin-bottom: 8px;">${emp.role}</div>
                            <div style="font-size: 12px; color: #666;">
                                <div><strong>ID:</strong> ${emp.empid}</div>
                                <div><strong>Department:</strong> ${emp.department}</div>
                                <div><strong>Reports to:</strong> ${manager ? manager.name : 'None'}</div>
                                ${emp.email ? `<div><strong>Email:</strong> ${emp.email}</div>` : ''}
                            </div>
                        `;
                        employeeGrid.appendChild(empCard);
                    });
                    
                    levelDiv.appendChild(employeeGrid);
                    chartSection.appendChild(levelDiv);
                }
            }
            
            pdfContent.appendChild(chartSection);
            
            // Simple PDF generation using window.print
            generateSimplePDF(pdfContent);
        }
        
        // Fallback PDF generation method
        function generateSimplePDF(content) {
            const printWindow = window.open('', '_blank');
            printWindow.document.write(`
                <html>
                <head>
                    <title>TNPSFL Organizational Chart</title>
                    <style>
                        body { 
                            font-family: Arial, sans-serif; 
                            line-height: 1.4;
                            color: #333;
                            max-width: 800px;
                            margin: 0 auto;
                            padding: 20px;
                        }
                        h1 { color: #00b894; text-align: center; }
                        h2 { color: #0984e3; border-bottom: 2px solid #00b894; padding-bottom: 10px; }
                        h3 { color: #00b894; margin-top: 25px; }
                        .emp-card { 
                            border: 1px solid #e1e8ed; 
                            border-radius: 8px; 
                            padding: 15px; 
                            margin: 10px 0;
                            background: #f9f9f9;
                            display: inline-block;
                            width: 45%;
                            margin-right: 2%;
                            vertical-align: top;
                        }
                        @media print {
                            body { margin: 0; padding: 15px; }
                            .emp-card { break-inside: avoid; }
                        }
                    </style>
                </head>
                <body>
                    ${content.innerHTML}
                </body>
                </html>
            `);
            printWindow.document.close();
            
            setTimeout(() => {
                printWindow.print();
                showMessage('PDF export opened in new window. Use your browser\'s print dialog to save.', 'success', 'data-management');
            }, 1000);
        }

        // Advanced search functionality
        function searchEmployees() {
            const searchTerm = document.getElementById('searchInput').value.toLowerCase();
            const tbody = document.getElementById('employee-tbody');
            const rows = tbody.querySelectorAll('tr');
            
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                if (text.includes(searchTerm)) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        }

        // Initialize advanced features
        function initializeAdvancedFeatures() {
            // Add search functionality to employee list
            const searchContainer = document.createElement('div');
            searchContainer.style.marginBottom = '20px';
            searchContainer.style.textAlign = 'center';
            searchContainer.innerHTML = `
                <input type="text" id="searchInput" placeholder="Search employees..." 
                       style="padding: 12px 20px; border: 2px solid #00b894; border-radius: 25px; width: 300px; margin-right: 10px;"
                       onkeyup="searchEmployees()">
            `;
            
            const employeeListTab = document.getElementById('employee-list');
            const existingSearch = employeeListTab.querySelector('#searchInput');
            if (!existingSearch) {
                employeeListTab.insertBefore(searchContainer, employeeListTab.children[1]);
            }
        }

        // Close modal when clicking outside
        window.onclick = function(event) {
            const modal = document.getElementById('editModal');
            if (event.target == modal) {
                closeEditModal();
            }
        }