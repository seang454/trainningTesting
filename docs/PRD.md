# Product Requirements Document (PRD)

## 1. Overview
- **Project Name:** trainningTesting (Todo API with Auth)
- **Goal:** A secure Express 5 + TypeScript REST API where users can register, log in with JWT authentication, and manage their own todos.

## 2. Target Users & Roles
- **User:** Can register, log in, view todos, and create/update/delete **only their own** todos.

## 3. Core MVP Features
1. **Auth & Protected Todos (`docs/specs/01-auth.md`)**
   - User model with register and login
   - Hash passwords and issue a JWT
   - Protect todo create, update, and delete routes
   - Enforce ownership so users can only change their own todos
   - Write tests first (TDD), then make `npm run check` green

## 4. Non-Goals (Out of Scope for MVP)
- Password reset emails, OAuth social login, admin roles, frontend UI
