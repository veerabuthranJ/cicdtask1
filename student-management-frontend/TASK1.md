# Task 1: Student Management System – Frontend & AWS S3 CI/CD Pipeline

## 1. Objective

Build a responsive, professional **Student Management System** static web application using **HTML5**, **CSS3**, and **Vanilla JavaScript** (with browser `localStorage` for client-side persistence—no backend), host it on **AWS S3 Static Website Hosting** in `ap-south-1`, and automate deployments using **GitHub Actions** with **AWS OIDC** (OpenID Connect) keyless authentication.

---

## 2. Architecture Diagram

```mermaid
flowchart LR
    Dev["Developer (Local Machine)"] -->|"git push origin main"| GH["GitHub Repository"]
    GH -->|"Triggers on push to main"| GHA["GitHub Actions Runner (ubuntu-latest)"]
    GHA -->|"1. Requests OIDC JWT Token"| OIDC["AWS IAM OIDC Identity Provider"]
    OIDC -->|"2. Assumes IAM Role (Temporary Creds)"| IAM["AWS IAM Role (Minimum S3 Permissions)"]
    GHA -->|"3. aws s3 sync (excludes .git & .github)"| S3["AWS S3 Bucket (ap-south-1, Static Website Hosting)"]
    User["Student / Admin Browser"] -->|"HTTP GET index.html, style.css, script.js"| S3
```

---

## 3. Technologies Used

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Structure** | HTML5 | Semantic dashboard layout, registration form, and records table |
| **Styling** | CSS3 | Responsive layout (CSS Grid/Flexbox), cards, badges, toast notifications |
| **Interactivity** | Vanilla JavaScript (ES6+) | Form validation, ID generation, search filtering, DOM updates |
| **Browser Storage** | `localStorage` | Persists student records across page refreshes in the browser |
| **Hosting** | AWS S3 (`ap-south-1`) | Serves static frontend files over HTTP |
| **Source Control** | Git & GitHub | Tracks code changes and triggers CI/CD workflows |
| **CI/CD** | GitHub Actions | Validates `index.html` and syncs files to S3 on every push to `main` |
| **Security / Auth** | AWS IAM OIDC | Grants temporary, short-lived AWS credentials without static access keys |

---

## 4. Project Structure

```text
student-management-frontend/
│
├── index.html                   # Main dashboard page (form + table + summary cards)
├── style.css                    # Responsive styling and notification animations
├── script.js                    # Validation, localStorage CRUD, search, sample data
├── README.md                    # Quick repository overview
├── TASK1.md                     # Complete Task 1 workshop documentation
│
└── .github/
    └── workflows/
        └── deploy.yml           # GitHub Actions CI/CD workflow for AWS S3
```

---

## 5. Local Setup & Testing

### Option A: VS Code Live Server (Recommended for Beginners)
1. Install the **Live Server** extension by Ritwick Dey in VS Code.
2. Open the `student-management-frontend` folder in VS Code (`File -> Open Folder...`).
3. Right-click `index.html` and select **Open with Live Server**.
4. Your browser opens automatically (typically `http://127.0.0.1:5500/index.html`).

### Option B: Python Built-in HTTP Server
Open a terminal inside `student-management-frontend/` and run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000` in your browser.

### Option C: Node.js `serve` (if Node.js is already installed)
```bash
npx serve .
```

> **Why use a local HTTP server instead of double-clicking `index.html` (`file://`)?**
> Serving over `http://localhost` matches how AWS S3 serves your files over HTTP and ensures consistent `localStorage` origin behavior across refreshes.

---

## 6. AWS S3 Static Website Hosting Setup

### Step 1: Create an S3 Bucket
1. Sign in to the **AWS Management Console** and switch region to **Asia Pacific (Mumbai) `ap-south-1`**.
2. Open **S3** -> click **Create bucket**.
3. Enter a globally unique **Bucket name** (for example: `college-student-mgmt-frontend-yourname`).
4. Keep **Object Ownership** as `ACLs disabled (recommended)`.

### Step 2: Configure Block Public Access (For Beginner Public Website Demo)
1. Under **Block Public Access settings for this bucket**, uncheck **Block all public access**.
2. Acknowledge the warning checkbox (`I acknowledge that the current settings might result in this bucket and the objects within becoming public.`).
3. Click **Create bucket**.

### Step 3: Enable Static Website Hosting
1. Open your newly created bucket -> go to the **Properties** tab.
2. Scroll down to **Static website hosting** -> click **Edit**.
3. Select **Enable**.
4. Hosting type: **Host a static website**.
5. **Index document**: enter `index.html`.
6. **Error document** (optional): enter `index.html`.
7. Click **Save changes**.

### Step 4: Add a Bucket Policy for Public Read Access
1. Go to the **Permissions** tab -> **Bucket policy** -> click **Edit**.
2. Paste the following policy (replace `YOUR-BUCKET-NAME` with your actual bucket name):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME/*"
    }
  ]
}
```

3. Click **Save changes**.

### Step 5: Find & Test the S3 Website Endpoint
1. Go back to **Properties** -> **Static website hosting**.
2. Copy the **Bucket website endpoint** URL, which looks like:
   `http://YOUR-BUCKET-NAME.s3-website.ap-south-1.amazonaws.com`
3. After your first GitHub Actions deployment, open this URL in a browser to test your live website.

### Security Implications & Production Recommendation
- **Public S3 Website Hosting Risk**: Unblocking public access and using `"Principal": "*"` makes every object in the bucket readable on the internet over plain **HTTP** (not HTTPS). Anyone can access files directly via the S3 endpoint, and there is no built-in WAF, custom SSL certificate, or edge caching.
- **Recommended Production Approach (Amazon CloudFront)**: In production, keep **Block all public access** **ON**, disable the S3 static website endpoint, place **Amazon CloudFront** in front of the S3 bucket using **Origin Access Control (OAC)**, and enforce **HTTPS** with an ACM SSL certificate. That way, only CloudFront can read from your private S3 bucket.

---

## 7. GitHub Repository Setup

1. Log in to **GitHub** and click **New repository**.
2. Name it `student-management-frontend` (Public or Private), **do not** initialize with a README if pushing your local folder, and click **Create repository**.
3. Open a terminal inside `student-management-frontend/` and run:

```bash
git init
git branch -M main
git add .
git commit -m "Initial commit: Student Management System frontend and CI/CD workflow"
git remote add origin https://github.com/YOUR-USERNAME/student-management-frontend.git
git push -u origin main
```

---

## 8. AWS IAM OIDC & GitHub Secrets/Variables Setup

Using **OpenID Connect (OIDC)** lets GitHub Actions request temporary credentials directly from AWS STS—meaning **zero long-lived AWS Access Keys** are stored in GitHub.

### Step 1: Create the GitHub OIDC Identity Provider in AWS IAM
1. Open the **AWS IAM Console** -> **Identity providers** -> **Add provider**.
2. Select **OpenID Connect**.
3. **Provider URL**: `https://token.actions.githubusercontent.com`
4. **Audience**: `sts.amazonaws.com`
5. Click **Add provider**.

### Step 2: Create an IAM Role with Minimum S3 Deployment Permissions
1. Go to **IAM** -> **Policies** -> **Create policy** -> **JSON** tab.
2. Paste this least-privilege policy (replace `YOUR-BUCKET-NAME`):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ListBucketForSync",
      "Effect": "Allow",
      "Action": [
        "s3:ListBucket"
      ],
      "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME"
    },
    {
      "Sid": "SyncWebsiteObjects",
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:DeleteObject"
      ],
      "Resource": "arn:aws:s3:::YOUR-BUCKET-NAME/*"
    }
  ]
}
```

3. Name the policy `GitHubActionsS3DeployPolicy` and click **Create policy**.
4. Go to **IAM** -> **Roles** -> **Create role**.
5. Select **Custom trust policy** and paste (replace `YOUR-AWS-ACCOUNT-ID`, `YOUR-GITHUB-USERNAME`, and `YOUR-REPO-NAME`):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::YOUR-AWS-ACCOUNT-ID:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com"
        },
        "StringLike": {
          "token.actions.githubusercontent.com:sub": "repo:YOUR-GITHUB-USERNAME/YOUR-REPO-NAME:ref:refs/heads/main"
        }
      }
    }
  ]
}
```

6. Attach `GitHubActionsS3DeployPolicy`, name the role `GitHubActionsS3DeployRole`, and create it.
7. Copy the **Role ARN** (e.g., `arn:aws:iam::123456789012:role/GitHubActionsS3DeployRole`).

### Step 3: Configure GitHub Repository Secret & Variable
In your GitHub repository, open **Settings -> Secrets and variables -> Actions**:
1. Under **Secrets** -> **New repository secret**:
   - Name: `AWS_ROLE_ARN`
   - Value: `arn:aws:iam::YOUR-AWS-ACCOUNT-ID:role/GitHubActionsS3DeployRole`
2. Under **Variables** -> **New repository variable**:
   - Name: `S3_BUCKET_NAME`
   - Value: `YOUR-BUCKET-NAME`

---

## 9. GitHub Actions YAML Explanation (`.github/workflows/deploy.yml`)

- **Workflow (`name: Deploy Frontend to AWS S3`)**: The overall automated pipeline displayed in the GitHub Actions tab.
- **Trigger (`on: push: branches: [main]`)**: Tells GitHub to automatically run this workflow whenever a commit is pushed to the `main` branch.
- **Permissions (`id-token: write`, `contents: read`)**: Grants the job permission to request an OIDC JWT token from GitHub (`id-token: write`) and read repository files (`contents: read`).
- **Runner (`runs-on: ubuntu-latest`)**: Provisions a fresh Ubuntu Linux virtual machine in the cloud for each workflow run.
- **Job (`jobs: deploy`)**: A named unit of work executed sequentially on the runner.
- **Steps**: Individual tasks inside the job:
  1. **Checkout (`actions/checkout@v4`)**: Downloads your repository code onto the runner.
  2. **Verification (`Verify index.html exists`)**: Confirms `index.html` is present before deploying, failing fast if missing.
  3. **Authentication (`aws-actions/configure-aws-credentials@v4`)**: Exchanges the GitHub OIDC token for short-lived AWS credentials for `secrets.AWS_ROLE_ARN` in `ap-south-1`.
  4. **Deployment (`aws s3 sync`)**: Uploads changed files to `vars.S3_BUCKET_NAME`, deletes removed files (`--delete`), and excludes `.git/*`, `.github/*`, `README.md`, and `TASK1.md`.

---

## 10. Deployment Instructions

1. Ensure the S3 bucket, bucket policy, OIDC provider, IAM role, `AWS_ROLE_ARN` secret, and `S3_BUCKET_NAME` variable are configured.
2. Push your code to `main` (`git push -u origin main`).
3. Open your GitHub repository -> **Actions** tab and watch the `Deploy Frontend to AWS S3` workflow turn green.
4. Open your S3 static website endpoint (`http://YOUR-BUCKET-NAME.s3-website.ap-south-1.amazonaws.com`) and verify the live dashboard.

---

## 11. Testing

### Local Functional Checklist
- [ ] Page loads sample student records on first open.
- [ ] Submitting an empty or invalid form shows inline error messages.
- [ ] Registering a valid student creates a unique `STU-YYYY-XXXX` ID, adds a row, updates counts, and shows a success toast.
- [ ] Refreshing the browser preserves newly added students via `localStorage`.
- [ ] Searching by student name or register number filters rows live.
- [ ] Deleting all records displays the "No student records available" empty state.

### Practical CI/CD Verification Test
1. Edit `index.html` and change the heading text inside `<h1 id="dashboard-heading">`.
2. Commit and push:
   ```bash
   git add .
   git commit -m "Updated student dashboard"
   git push origin main
   ```
3. Check **GitHub -> Actions** to confirm the workflow passes all steps.
4. Hard-refresh (`Ctrl + Shift + R`) your S3 website endpoint to confirm the new heading is live.

---

## 12. Troubleshooting

| Symptom | Likely Cause | Fix |
| :--- | :--- | :--- |
| **`403 Forbidden` on S3 website URL** | Block Public Access is still enabled or Bucket Policy is missing/misspelled | Uncheck Block Public Access and verify `Resource` in the bucket policy ends with `/*` |
| **`404 Not Found` on S3 website URL** | Static website hosting is disabled or `index.html` wasn't synced to bucket root | Enable Static Website Hosting with `index.html` as Index document; check S3 object list |
| **`Error: Not authorized to perform sts:AssumeRoleWithWebIdentity`** | Trust policy `sub` doesn't match `repo:OWNER/REPO:ref:refs/heads/main`, or OIDC provider missing | Verify exact GitHub username, repo name, branch, and `sts.amazonaws.com` audience |
| **`AccessDenied` during `aws s3 sync`** | IAM role lacks `s3:ListBucket`, `s3:PutObject`, or `s3:DeleteObject` | Check `GitHubActionsS3DeployPolicy` ARNs match your exact bucket name |
| **Old page still shows after push** | Browser cache | Perform a hard refresh (`Ctrl + Shift + R`) or open an incognito window |

---

## 13. Five Interview Questions and Answers

1. **Why should we use AWS OIDC instead of storing `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` in GitHub Secrets?**
   - *Answer*: Static IAM access keys are long-lived credentials that can be leaked or forgotten without rotation. With OIDC, GitHub Actions requests a short-lived JWT token per job and exchanges it via AWS STS for temporary credentials scoped strictly to a specific repository and branch.

2. **What is the difference between the S3 REST API endpoint and the S3 Static Website Hosting endpoint?**
   - *Answer*: The Static Website endpoint (`bucket.s3-website.<region>.amazonaws.com`) automatically serves `index.html` at the root path `/` and supports custom error documents over HTTP. The REST endpoint (`bucket.s3.<region>.amazonaws.com`) does not automatically resolve directory index documents without additional configuration.

3. **Why does `deploy.yml` exclude `.git/*` and `.github/*` during `aws s3 sync`?**
   - *Answer*: The `.git` directory contains full commit history and metadata, and `.github` contains CI/CD workflow definitions. Uploading them to a public S3 website bucket wastes storage and needlessly exposes internal repository metadata on the public internet.

4. **What are the security limitations of hosting directly on a public S3 website endpoint, and how do you fix them in production?**
   - *Answer*: S3 website endpoints only support unencrypted HTTP and require the bucket to allow public read access. In production, you keep the S3 bucket completely private (Block Public Access enabled) and serve the site through **Amazon CloudFront** using **Origin Access Control (OAC)** with HTTPS enforced.

5. **How does `localStorage` work in this application, and what are its limitations?**
   - *Answer*: `localStorage` stores key-value string data (`JSON.stringify` / `JSON.parse`) inside the user's browser per origin, persisting across page reloads. However, it is local to that single browser and device—data is not shared across users or devices, which is why real multi-user applications add a backend API and database.
