# Student Management System – Frontend

A responsive, zero-backend Student Management System dashboard built with **HTML5**, **CSS3**, and **Vanilla JavaScript**, designed for Task 1 of the College CI/CD Workshop.

Static website assets are hosted on **AWS S3** and automatically deployed via **GitHub Actions** using **AWS OIDC** (keyless IAM role authentication).

## Features

- **Student Registration Form** with validation for Student Name, Register Number, Email Address, Phone Number, Department, and Year of Study.
- **Automatic Unique Student ID** generation (e.g., `STU-2026-1001`).
- **Student Records Table** with live search by name or register number, one-click delete, empty-state handling, and toast notifications.
- **Client-Side Persistence** using browser `localStorage`, preloaded with sample student records on first visit.
- **Automated CI/CD Pipeline** (`.github/workflows/deploy.yml`) deploying to AWS S3 (`ap-south-1`) on every push to `main`.

## Project Structure

```text
student-management-frontend/
│
├── index.html
├── style.css
├── script.js
├── README.md
├── TASK1.md
│
└── .github/
    └── workflows/
        └── deploy.yml
```

## Quick Start (Local)

1. Open the `student-management-frontend/` folder in **VS Code**.
2. Right-click `index.html` and choose **Open with Live Server** (or run `python -m http.server 8000` inside `student-management-frontend/`).
3. Open `http://localhost:8000` (or the Live Server URL) in your browser.

## Full Workshop Documentation

See [TASK1.md](TASK1.md) for the complete architecture diagram, AWS S3 static hosting setup, GitHub OIDC IAM configuration, pipeline explanation, testing steps, troubleshooting guide, and interview Q&A.
