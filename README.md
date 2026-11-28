# VolunteerHub — Volunteer Registration System

A beginner-friendly academic project made with HTML, CSS and vanilla JavaScript.

## Features
- Volunteer registration and login
- Three roles: Volunteer, Coordinator and Admin
- Role-based dashboard navigation
- Event CRUD (create, read, update, delete)
- Volunteer event applications
- Application workflow: Pending → Approved / Rejected → Completed
- Search and filters
- Notifications
- Summary reports and CSV export
- Responsive layout for mobile and desktop

## Run the project
1. Extract the project folder.
2. Open the folder in Visual Studio Code.
3. Install the **Live Server** extension if it is not already installed.
4. Right-click `index.html` and choose **Open with Live Server**.
5. Use one of the demo accounts below.

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Admin | admin@demo.com | Admin123 |
| Coordinator | coordinator@demo.com | Coord123 |
| Volunteer | volunteer@demo.com | Vol12345 |

New accounts created through the registration form receive the Volunteer role.

## How data is stored
The prototype uses browser LocalStorage. Data stays in the same browser on the same device until site data is cleared. Different browsers/devices do not share data.

## Important limitations
This is a frontend-only educational prototype. It does not have a server or shared database. Passwords are stored in browser LocalStorage as plain text, so do not use real passwords or real personal information. Role checks in frontend JavaScript can be bypassed by a technically skilled user. A production version needs a backend, database, server-side authorization, password hashing and secure sessions.

## Suggested presentation flow
1. Explain the problem: volunteer information and event applications can be difficult to track manually.
2. Show volunteer registration and login.
3. Show the volunteer dashboard and apply for an event.
4. Log in as coordinator and approve/reject the application.
5. Log in as admin and show user management and reports.
6. Explain LocalStorage, validation, CRUD and the workflow.


## Theme
This version preserves the original navy-and-white layout and adds subtle dusty-pink accents to primary buttons, active tabs, role chips, focus states and highlights.
