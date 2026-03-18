# Student Management System 

## Project Overview
This is a Spring Boot 3.2.0 application for managing student records, built with Java 17. The system provides REST APIs for CRUD operations on students, courses, and enrollments.

## Architecture
- **Layered Architecture**: Controllers handle HTTP requests, Services contain business logic, Repositories manage data persistence
- **Data Flow**: HTTP Request → Controller → Service → Repository → Database
- **Database**: H2 in-memory database for development (configured in `backend/pom.xml`)

## Key Technologies & Patterns
- **Spring Boot Starters**: Web, Data JPA, Validation (see `backend/pom.xml` for full dependency list)
- **Lombok Usage**: Use `@Getter`, `@Setter`, `@Entity`, `@Builder` for entities and DTOs to reduce boilerplate
- **JPA Entities**: Standard JPA annotations with Lombok; use `@Entity`, `@Id`, `@GeneratedValue` for primary keys
- **Validation**: Use Bean Validation annotations (`@NotNull`, `@Size`, etc.) on DTOs and entities
- **Repository Pattern**: Extend `JpaRepository<Student, Long>` for data access; follow naming conventions for query methods
- **Controller Pattern**: Use `@RestController`, `@RequestMapping`, `@GetMapping/@PostMapping` etc.
- **Service Layer**: Use `@Service` annotation; implement business logic and validation
- **Exception Handling**: Use `@ControllerAdvice` for global exception handling with custom error responses

## Frontend
- **Framework**: React with TypeScript (or Vue.js/Angular as alternative)
- **State Management**: React Context API or Redux for state management
- **HTTP Client**: Axios or Fetch API for backend communication
- **Styling**: Tailwind CSS or Material-UI for component styling
- **Package Manager**: npm or yarn
- **Build Tool**: Vite or Create React App
- **Development**: `npm start` (runs on port 3000 by default)
- **Build**: `npm run build` (production build)
- **Testing**: Jest and React Testing Library for unit/integration tests
- **Environment**: Use `.env` files for API endpoints (e.g., `REACT_APP_API_URL=http://localhost:8080`)

## Development Workflow
- **Build**: `mvn clean compile` (from backend directory)
- **Run**: `mvn spring-boot:run` (starts on port 8080)
- **Test**: `mvn test` (unit tests with Mockito, integration tests with Spring Boot Test)
- **Database**: H2 console available at `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:testdb`)

## Code Conventions
- **Package Structure**: `com.studentmgmt.{controller,service,repository,model,dto,exception}`
- **Naming**: CamelCase for classes, methods; follow Spring Boot naming conventions
- **DTOs**: Use separate DTOs for requests/responses; map with manual mapping or MapStruct
- **Testing**: Write unit tests for services with Mockito; integration tests for controllers
- **Configuration**: Use `application.properties` for H2 and other settings (auto-configured by Spring Boot)

## Integration Points
- **Database Migrations**: No Flyway/Liquibase yet; use JPA DDL auto-generation for schema
- **External APIs**: None currently; add Feign clients or RestTemplate for future integrations
- **Security**: No auth yet; consider Spring Security for future user management
- **CORS**: Configure CORS in Spring Boot to allow frontend requests from `http://localhost:3000`

Reference `backend/pom.xml` for dependency management and build configuration.