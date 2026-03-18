# Student Management Application 

## Project Overview

A full-stack Student Management application built with **Java Spring Boot** (backend) and **Angular 18** (frontend), demonstrating CRUD operations, routing, modals, form validation, error handling, and multi-component communication.

# Backend
This is a Spring Boot 3.2.0 application for managing student records, built with Java 17. The system provides REST APIs for CRUD operations on students, courses, and enrollments.

# Features

- **Students**: Full CRUD (create, read, update, delete) with search and filtering
- **Courses**: Full CRUD with course catalog in card grid layout
- **Enrollments**: Enroll/unenroll students in courses from the student detail modal; view enrolled students per course
- **Grade Tracking**: Record grades for student-course enrollments
- **Dashboard**: Overview stats, recent students, popular courses, quick actions
- **Modal Confirmations**: All destructive actions require confirmation
- **Toast Notifications**: Success/error feedback for all operations
- **Form Validation**: Both frontend (Angular Reactive Forms) and backend (Bean Validation) validation
- **Error Handling**: Global exception handler + HTTP interceptor
- **Transactions**: Spring `@Transactional` on all service methods
- **Unit Tests**: JUnit 5 + Mockito tests for service layer


# Prerequisites

- **Java 17+** — [Download](https://adoptium.net/)
- **Maven 3.8+** — [Download](https://maven.apache.org/)
- **Node.js 18+** — [Download](https://nodejs.org/)
- **Angular CLI 18** — `npm install -g @angular/cli`

---

## Architecture

- **Layered Architecture**: Controllers handle HTTP requests, Services contain business logic, Repositories manage data persistence
**FrontEnd**: Angular 18, Typescript, RxJS, SCSS
 **State Management**: RxJS `BehaviorSubject` in services; Angular Signals for component-local state
- **Routing**: Lazy-loaded standalone components via Angular Router
- **Forms**: Angular Reactive Forms with custom validation messages
- **Data Flow**: HTTP Request → Controller → Service → Repository → Database
- **Database**: H2 in-memory database for development (configured in `backend/pom.xml`)
- **Error Handling**: Spring `@RestControllerAdvice` + Angular `HttpInterceptor`
- **Transactions**: `@Transactional` on all service methods; `@Transactional(readOnly=true)` for reads
- **DTOs**: Separate DTO layer prevents entity exposure; validates input at controller level

## Database

Uses **H2 in-memory database** — no installation needed. The database is seeded with sample data on startup.

Use of import.sql to feed data.

Access the H2 console at: **http://localhost:8080/h2-console**
- JDBC URL: `jdbc:h2:mem:studentdb`
- Username: `sa`
- Password: *(leave blank)*


## Steps to start Application 
#### Backend

```bash
cd backend
mvn spring-boot:run
```

The backend starts at **http://localhost:8080**

#### Frontend

```bash
cd frontend
npm install
ng serve
```

The frontend starts at **http://localhost:4200**

### Open in Browser

Navigate to **http://localhost:4200**