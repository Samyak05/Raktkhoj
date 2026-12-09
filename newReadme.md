# 🩸 RaktKhoj — Blood Donor Discovery & Emergency Request System

RaktKhoj is a backend application designed to simplify blood donor discovery and coordination during medical emergencies. It connects people who need blood with nearby, compatible donors based on blood group, location, and donor availability.

The application provides an API-driven workflow for creating emergency blood requests, finding compatible donors, responding to requests, and tracking request status.

## ✨ Features

- **User Authentication:** OTP-based authentication with JWT token generation.
- **Donor Profiles:** Manage donor details, blood group, location, and availability.
- **Emergency Blood Requests:** Create requests with patient and hospital information.
- **Donor Matching:** Find compatible donors based on blood group, location, and availability.
- **Request Preview:** Preview compatible donors before submitting an emergency request.
- **Donor Notifications:** Notify matching donors when a request is created.
- **Donor Responses:** Allow donors to accept or decline requests.
- **Request Tracking:** Track responses and request status.
- **Request Fulfillment:** Allow request owners to mark requests as fulfilled.
- **Eligibility Management:** Donors can update their donation eligibility.
- **Rate Limiting:** Restrict excessive request creation.
- **Access Control:** Protect authenticated endpoints and prevent users from accessing other users' requests.

## 🛠️ Tech Stack

| Component | Technology |
|---|---|
| Language | Java 21 |
| Backend Framework | Spring Boot 3.3.5 |
| Database | PostgreSQL 16 |
| ORM | Spring Data JPA / Hibernate |
| Authentication | Spring Security, JWT |
| Build Tool | Maven |
| Testing | JUnit 5, Spring Boot Test, H2 |
| API Testing | Postman |
| Containerization | Docker / Podman |

## 🏗️ Architecture Overview

The application follows a layered architecture to separate API handling, business logic, and database operations.

```text
                 ┌──────────────────────┐
                 │      Postman /       │
                 │     API Client       │
                 └──────────┬───────────┘
                            │ HTTP Requests
                            ▼
                 ┌──────────────────────┐
                 │   REST Controllers   │
                 │                      │
                 │ AuthController       │
                 │ DonorController      │
                 │ RequestController    │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │    Service Layer     │
                 │                      │
                 │ AuthService          │
                 │ DonorService         │
                 │ RequestService       │
                 │ NotificationService  │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │ Repository Layer     │
                 │ Spring Data JPA      │
                 └──────────┬───────────┘
                            │
                            ▼
                 ┌──────────────────────┐
                 │     PostgreSQL       │
                 │                      │
                 │ Users                │
                 │ Donors               │
                 │ Blood Requests       │
                 │ Responses            │
                 └──────────────────────┘
```

### Request Workflow

1. A requester authenticates and obtains a JWT token.
2. The requester submits blood requirement details.
3. RaktKhoj identifies compatible donors using blood group, location, and availability.
4. Matching donors are notified about the request.
5. Donors can accept or decline the request.
6. The requester can view donor responses and contact an accepting donor.
7. The requester marks the blood request as fulfilled when the requirement is met.

## 🔌 API Endpoints

All endpoints use the base URL:

```text
http://localhost:8080
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/request-otp` | Request an OTP |
| POST | `/auth/verify-otp` | Verify OTP and authenticate |

### Donor Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/donors/me` | Get the authenticated donor's profile |
| PATCH | `/donors/me` | Update donor profile and availability |
| GET | `/donors/me/requests` | View requests received by the donor |

### Blood Requests

| Method | Endpoint | Description |
|---|---|---|
| POST | `/requests/preview` | Preview matching donors |
| POST | `/requests` | Create a blood request |
| GET | `/requests` | List blood requests |
| GET | `/requests/{id}/donors` | View donors associated with a request |
| POST | `/requests/{id}/respond` | Accept or decline a request |
| PATCH | `/requests/{id}/fulfilled` | Mark a request as fulfilled |

**Note:** Protected endpoints require a valid JWT bearer token in the `Authorization` header.

```http
Authorization: Bearer <JWT_TOKEN>
```

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- Java 21
- Maven
- Docker or Podman
- Postman (for API testing)

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/raktkhoj-springboot.git

cd raktkhoj-springboot
```

### 2. Configure Environment Variables

Create a `.env` file in the project root.

```env
POSTGRES_DB=raktkhoj
POSTGRES_USER=samyak
POSTGRES_PASSWORD=your_password

SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/raktkhoj
SPRING_DATASOURCE_USERNAME=samyak
SPRING_DATASOURCE_PASSWORD=your_password

JWT_SECRET=your_secure_jwt_secret
```

Use your own database credentials and a sufficiently strong JWT secret. Do not commit `.env` to GitHub.

### 3. Start the Application Using Containers

With Docker Compose:

```bash
docker compose up -d --build
```

With Podman Compose:

```bash
podman-compose up -d --build
```

This starts:

- PostgreSQL database
- Spring Boot API

The API will be available at:

```text
http://localhost:8080
```

### 4. Run Locally Using Maven (Alternative)

If you prefer to run the application outside a container, start PostgreSQL separately and configure the datasource for your local database.

Then run:

```bash
mvn spring-boot:run
```

## 🧪 Testing

The project includes automated integration/flow tests using Spring Boot Test and an H2 in-memory database.

Run the test suite:

```bash
mvn test
```

Latest test results:

| Metric | Result |
|---|---:|
| Tests executed | 7 |
| Failures | 0 |
| Errors | 0 |
| Skipped | 0 |
| Build status | SUCCESS |

The API was also manually tested using Postman, covering:

- OTP authentication and JWT authorization
- Blood request creation and preview
- Donor matching and availability updates
- Donor acceptance and decline
- Duplicate response prevention
- Request fulfillment
- Request ownership isolation
- Unauthenticated access
- Invalid input validation
- Rate limiting

## 📁 Project Structure

```text
raktkhoj-springboot/
│
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── com/raktkhoj/
│   │   │       ├── config/
│   │   │       ├── domain/
│   │   │       ├── dto/
│   │   │       ├── repository/
│   │   │       ├── security/
│   │   │       ├── service/
│   │   │       ├── web/
│   │   │       └── RaktKhojApplication.java
│   │   │
│   │   └── resources/
│   │       └── application.yml
│   │
│   └── test/
│       └── java/
│           └── com/raktkhoj/
│               └── FlowTest.java
│
├── Dockerfile
├── docker-compose.yml
├── pom.xml
├── .env.example
├── .gitignore
└── README.md
```

## 🔐 Security Considerations

- JWT-based authentication for protected API endpoints.
- Authentication checks before accessing user-specific resources.
- Ownership validation for blood request operations.
- Input validation to reject invalid request data.
- Rate limiting to restrict excessive request creation.
- Environment-based configuration for sensitive credentials.

## 🔮 Future Improvements

Potential enhancements include:

- Integration with a real SMS gateway for OTP delivery.
- Real-time donor notifications.
- A frontend application with an interactive donor map.
- Improved donor eligibility and donation history tracking.
- Deployment to a cloud hosting platform.
- More comprehensive automated tests and API documentation.

## 👨‍💻 Author

**Samyak**

M.Tech — Computer Science and Engineering (Information Security)

Interested in backend development, computer networks, and information security.

---

*RaktKhoj aims to make emergency blood donor discovery more accessible by connecting requesters with compatible donors through a simple API-driven workflow.*