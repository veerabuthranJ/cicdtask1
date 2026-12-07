/**
 * Student Management System - Frontend Application Logic
 * Uses browser localStorage for client-side persistence.
 */

(function () {
  "use strict";

  const STORAGE_KEY = "sms_students_v1";

  /**
   * Sample student records loaded on first visit for demonstration.
   */
  const SAMPLE_STUDENTS = [
    {
      id: "STU-2026-1001",
      name: "Aarav Sharma",
      registerNumber: "21CSE014",
      email: "aarav.sharma@college.edu",
      phone: "9876543210",
      department: "CSE",
      yearOfStudy: "3rd Year",
      createdAt: "2026-01-10T09:30:00.000Z"
    },
    {
      id: "STU-2026-1002",
      name: "Priya Nair",
      registerNumber: "22ECE028",
      email: "priya.nair@college.edu",
      phone: "9845012345",
      department: "ECE",
      yearOfStudy: "2nd Year",
      createdAt: "2026-01-12T11:15:00.000Z"
    },
    {
      id: "STU-2026-1003",
      name: "Rohan Verma",
      registerNumber: "20IT009",
      email: "rohan.verma@college.edu",
      phone: "9790054321",
      department: "IT",
      yearOfStudy: "4th Year",
      createdAt: "2026-01-14T14:45:00.000Z"
    },
    {
      id: "STU-2026-1004",
      name: "Ananya Iyer",
      registerNumber: "23AIDS042",
      email: "ananya.iyer@college.edu",
      phone: "9123456780",
      department: "AI & DS",
      yearOfStudy: "1st Year",
      createdAt: "2026-01-18T10:00:00.000Z"
    }
  ];

  // DOM References
  const studentForm = document.getElementById("student-form");
  const resetFormBtn = document.getElementById("reset-form-btn");
  const searchInput = document.getElementById("search-input");
  const restoreSamplesBtn = document.getElementById("restore-samples-btn");
  const tableBody = document.getElementById("students-table-body");
  const studentsTable = document.getElementById("students-table");
  const emptyState = document.getElementById("empty-state");
  const emptyStateTitle = document.getElementById("empty-state-title");
  const emptyStateMessage = document.getElementById("empty-state-message");
  const totalStudentsEl = document.getElementById("total-students-count");
  const totalDepartmentsEl = document.getElementById("total-departments-count");
  const toastContainer = document.getElementById("toast-container");
  const navLinks = document.querySelectorAll(".nav-link");

  // Form Fields
  const fields = {
    name: document.getElementById("student-name"),
    registerNumber: document.getElementById("register-number"),
    email: document.getElementById("email"),
    phone: document.getElementById("phone"),
    department: document.getElementById("department"),
    yearOfStudy: document.getElementById("year-of-study")
  };

  // Error Display Elements
  const errorElements = {
    name: document.getElementById("error-student-name"),
    registerNumber: document.getElementById("error-register-number"),
    email: document.getElementById("error-email"),
    phone: document.getElementById("error-phone"),
    department: document.getElementById("error-department"),
    yearOfStudy: document.getElementById("error-year-of-study")
  };

  // Application State
  let students = [];

  /**
   * Load student records from localStorage, or initialize with sample records on first visit.
   */
  function loadStudents() {
    const rawData = localStorage.getItem(STORAGE_KEY);

    if (rawData === null) {
      students = SAMPLE_STUDENTS.map((student) => ({ ...student }));
      saveStudents();
      return;
    }

    try {
      const parsed = JSON.parse(rawData);
      students = Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      console.error("Failed to parse students from localStorage:", error);
      students = [];
    }
  }

  /**
   * Persist the current students array to localStorage.
   */
  function saveStudents() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  }

  /**
   * Generate a unique student ID (e.g., STU-2026-4821).
   */
  function generateStudentId() {
    const year = new Date().getFullYear();
    const existingIds = new Set(students.map((s) => s.id));
    let candidate = "";

    do {
      const randomDigits = Math.floor(1000 + Math.random() * 9000);
      candidate = `STU-${year}-${randomDigits}`;
    } while (existingIds.has(candidate));

    return candidate;
  }

  /**
   * Display a temporary toast notification.
   * @param {string} message
   * @param {"success"|"error"|"info"} type
   */
  function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.textContent = message;

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(20px)";
      toast.style.transition = "opacity 0.2s ease, transform 0.2s ease";
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  /**
   * Clear all inline field validation errors.
   */
  function clearValidationErrors() {
    Object.keys(fields).forEach((key) => {
      fields[key].classList.remove("input-error");
      errorElements[key].textContent = "";
    });
  }

  /**
   * Set an inline validation error for a specific field.
   */
  function setFieldError(fieldKey, message) {
    fields[fieldKey].classList.add("input-error");
    errorElements[fieldKey].textContent = message;
  }

  /**
   * Validate all registration form inputs.
   * @returns {boolean} True if all fields are valid.
   */
  function validateForm() {
    clearValidationErrors();
    let isValid = true;
    let firstInvalidField = null;

    const nameVal = fields.name.value.trim();
    const regVal = fields.registerNumber.value.trim().toUpperCase();
    const emailVal = fields.email.value.trim();
    const phoneVal = fields.phone.value.trim();
    const deptVal = fields.department.value;
    const yearVal = fields.yearOfStudy.value;

    const markInvalid = (key, message) => {
      setFieldError(key, message);
      if (!firstInvalidField) {
        firstInvalidField = fields[key];
      }
      isValid = false;
    };

    if (nameVal.length < 2) {
      markInvalid("name", "Please enter a valid student name (at least 2 characters).");
    }

    if (!/^[A-Za-z0-9-]{4,20}$/.test(regVal)) {
      markInvalid("registerNumber", "Enter a valid register number (4-20 letters/numbers).");
    } else if (students.some((s) => s.registerNumber.toUpperCase() === regVal)) {
      markInvalid("registerNumber", "A student with this register number already exists.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      markInvalid("email", "Please enter a valid email address.");
    }

    const digitsOnlyPhone = phoneVal.replace(/[\s()-]/g, "");
    if (!/^\+?\d{10,13}$/.test(digitsOnlyPhone)) {
      markInvalid("phone", "Please enter a valid 10-digit phone number.");
    }

    if (!deptVal) {
      markInvalid("department", "Please select a department.");
    }

    if (!yearVal) {
      markInvalid("yearOfStudy", "Please select the year of study.");
    }

    if (firstInvalidField) {
      firstInvalidField.focus();
    }

    return isValid;
  }

  /**
   * Update dashboard summary stat cards.
   */
  function updateStats() {
    totalStudentsEl.textContent = String(students.length);
    const uniqueDepartments = new Set(students.map((s) => s.department));
    totalDepartmentsEl.textContent = String(uniqueDepartments.size);
  }

  /**
   * Render the student records table filtered by the search query.
   */
  function renderStudents() {
    const query = searchInput.value.trim().toLowerCase();

    const filteredStudents = students.filter((student) => {
      if (!query) return true;
      return (
        student.name.toLowerCase().includes(query) ||
        student.registerNumber.toLowerCase().includes(query)
      );
    });

    tableBody.innerHTML = "";
    updateStats();

    if (filteredStudents.length === 0) {
      studentsTable.classList.add("hidden");
      emptyState.classList.remove("hidden");

      if (students.length === 0) {
        emptyStateTitle.textContent = "No student records available";
        emptyStateMessage.textContent =
          "Register a new student using the form or click \"Load Sample Data\" to populate sample records.";
      } else {
        emptyStateTitle.textContent = "No matching student records found";
        emptyStateMessage.textContent =
          `No student matched "${searchInput.value.trim()}". Try searching another name or register number.`;
      }
      return;
    }

    studentsTable.classList.remove("hidden");
    emptyState.classList.add("hidden");

    const fragment = document.createDocumentFragment();

    filteredStudents.forEach((student) => {
      const row = document.createElement("tr");

      // Student ID
      const idCell = document.createElement("td");
      const idBadge = document.createElement("span");
      idBadge.className = "student-id-badge";
      idBadge.textContent = student.id;
      idCell.appendChild(idBadge);

      // Name
      const nameCell = document.createElement("td");
      nameCell.style.fontWeight = "600";
      nameCell.textContent = student.name;

      // Register Number
      const regCell = document.createElement("td");
      regCell.textContent = student.registerNumber;

      // Email
      const emailCell = document.createElement("td");
      emailCell.textContent = student.email;

      // Phone
      const phoneCell = document.createElement("td");
      phoneCell.textContent = student.phone;

      // Department
      const deptCell = document.createElement("td");
      const deptBadge = document.createElement("span");
      deptBadge.className = "dept-badge";
      deptBadge.textContent = student.department;
      deptCell.appendChild(deptBadge);

      // Year of Study
      const yearCell = document.createElement("td");
      yearCell.textContent = student.yearOfStudy;

      // Action (Delete)
      const actionCell = document.createElement("td");
      actionCell.className = "text-right";
      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-delete";
      deleteBtn.textContent = "Delete";
      deleteBtn.setAttribute("aria-label", `Delete ${student.name}`);
      deleteBtn.addEventListener("click", () => handleDeleteStudent(student.id));
      actionCell.appendChild(deleteBtn);

      row.append(
        idCell,
        nameCell,
        regCell,
        emailCell,
        phoneCell,
        deptCell,
        yearCell,
        actionCell
      );

      fragment.appendChild(row);
    });

    tableBody.appendChild(fragment);
  }

  /**
   * Handle new student registration form submission.
   */
  function handleFormSubmit(event) {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    const newStudent = {
      id: generateStudentId(),
      name: fields.name.value.trim(),
      registerNumber: fields.registerNumber.value.trim().toUpperCase(),
      email: fields.email.value.trim().toLowerCase(),
      phone: fields.phone.value.trim(),
      department: fields.department.value,
      yearOfStudy: fields.yearOfStudy.value,
      createdAt: new Date().toISOString()
    };

    students.unshift(newStudent);
    saveStudents();
    renderStudents();

    studentForm.reset();
    clearValidationErrors();
    showToast(`Registered ${newStudent.name} (${newStudent.id}) successfully!`, "success");
  }

  /**
   * Delete a student record by unique ID.
   */
  function handleDeleteStudent(studentId) {
    const target = students.find((s) => s.id === studentId);
    if (!target) return;

    students = students.filter((s) => s.id !== studentId);
    saveStudents();
    renderStudents();
    showToast(`Removed record for ${target.name} (${target.registerNumber}).`, "info");
  }

  /**
   * Load sample records (adds any missing sample students without duplicating register numbers).
   */
  function handleRestoreSamples() {
    const existingRegNos = new Set(students.map((s) => s.registerNumber.toUpperCase()));
    let addedCount = 0;

    SAMPLE_STUDENTS.forEach((sample) => {
      if (!existingRegNos.has(sample.registerNumber.toUpperCase())) {
        students.push({ ...sample });
        addedCount += 1;
      }
    });

    if (addedCount === 0) {
      showToast("All sample student records are already present.", "info");
      return;
    }

    saveStudents();
    searchInput.value = "";
    renderStudents();
    showToast(`Loaded ${addedCount} sample student record(s).`, "success");
  }

  /**
   * Initialize event listeners and initial render.
   */
  function init() {
    loadStudents();
    renderStudents();

    studentForm.addEventListener("submit", handleFormSubmit);

    resetFormBtn.addEventListener("click", () => {
      clearValidationErrors();
    });

    // Clear individual field error when the user edits that input
    Object.keys(fields).forEach((key) => {
      fields[key].addEventListener("input", () => {
        fields[key].classList.remove("input-error");
        errorElements[key].textContent = "";
      });
    });

    searchInput.addEventListener("input", renderStudents);
    restoreSamplesBtn.addEventListener("click", handleRestoreSamples);

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.forEach((item) => item.classList.remove("active"));
        link.classList.add("active");
      });
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
