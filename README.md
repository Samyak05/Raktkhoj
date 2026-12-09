# RaktKhoj 🩸🚀
*An Emergency-First, Geo-Distributed Blood Availability & Peer-to-Peer Donor Dispatch Platform*

[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.5-brightgreen.svg)](https://spring.io/projects/spring-boot)
[![Java](https://img.shields.io/badge/Java-21-orange.svg)](https://openjdk.org/projects/jdk/21/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-PostGIS-blue.svg)](https://postgis.net/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## 🚨 The Problem Statement
During medical emergencies, finding rare or matching blood units in India is a high-stress, time-critical challenge. While government portals like **e-RaktKosh** host millions of registered donors, navigating their complex, clunky UIs during a crisis is slow and inefficient.

Consequently, desperate families flood WhatsApp groups and social media with fragmented requests. Furthermore, **12% of districts in India are located over 100 km away from the nearest blood bank**, creating a severe geographical barrier.

## 💡 The Solution: **RaktKhoj**
**RaktKhoj** abstracts interface complexity into an emergency-first, hyper-accessible flow. It instantly queries nearby blood banks using geospatial indexing. If banks are unavailable or too far (>30km / >100km remote gaps), it dynamically filters and broadcasts alerts to **eligible, cooling-period-verified donors nearby**, bridging the gap between patients and donors in minutes.

---

## 🛠️ Core Architecture & Key Features

1. **Geospatial Proximity Matching (PostGIS):**
    * Uses spatial indexing (`ST_DWithin`) to calculate donor and hospital radii efficiently, preventing full table scans across large user bases.
2. **Automated 90-Day Cooling Period Enforcement:**
    * Tracks donor donation history (`lastDonationDate`) to enforce India's standard 3-month medical cooldown rule, preventing user fatigue and health risks.
3. **Frictionless Dispatch & Micro-Verification:**
    * Generates standardized broadcast payloads for WhatsApp/SMS.
    * Donors go through a quick micro-verification check (`accept/decline`, `donated_recently`) before secure contact coordinates are exchanged.
4. **Blood Bank & Remote Gap Fallback:**
    * Intelligently detects if blood banks are out of stock or out of range, automatically prompting the user to transition into the peer-to-peer donor dispatch network.

---

## ⚙️ Tech Stack

* **Backend:** Java 21, Spring Boot 3.3, Spring Data JPA, Spring Security (JWT)
* **Database & Spatial Engine:** PostgreSQL 16 with Hibernate Spatial / PostGIS support
* **Testing:** JUnit 5, MockMvc, H2 In-Memory Database (for lightning-fast isolated test suites)
* **Containerization:** Docker & Podman Compose (Multi-stage builds)
* **API Documentation:** SpringDoc OpenAPI / Swagger UI (`/swagger-ui/index.html`)

---

## 📂 Project Structure

```text
com.raktkhoj
├── common         # Geospatial utilities (GeoUtil), Phone formatting, Eligibility rules
├── config         # Security, OpenAPI/Swagger, Data Seeder configs
├── domain         # JPA Entities (User, Donor, BloodBank, BloodRequest, DonorResponse)
├── dto            # Request/Response Data Transfer Objects
├── repository     # Spring Data JPA repositories with custom spatial queries
├── security       # JWT authentication filter & token generation service
├── service        # Core business logic (Matching, Notifications, Auth, Requests)
└── web            # REST Controllers (Auth, Donors, Requests, BloodBanks, Health)
```

---

## 🚀 Getting Started & Running Locally

### Prerequisites
* Java 21 SDK installed
* Podman or Docker & Podman Compose / Docker Compose

### 1. Environment Setup
Create a `.env` file in the root directory based on `.env.example`:
```env
# PostgreSQL
POSTGRES_DB=raktkhoj
POSTGRES_USER=your_database_user
POSTGRES_PASSWORD=replace_with_database_password

# Spring Boot datasource
SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/raktkhoj
SPRING_DATASOURCE_USERNAME=your_database_user
SPRING_DATASOURCE_PASSWORD=replace_with_database_password

# JWT
JWT_SECRET=replace-with-your-own-secret  #In Linux, you can create it using ```openssl rand -base64 32```
```

### 2. Run with Containers (Podman / Docker)
Spin up PostgreSQL and the Spring Boot application containers:
```bash
podman-compose up -d --build
# or: docker compose up -d --build
```
### Create .env file
```bash
cp .env.example .env
```


### 3. Run Automated Tests
To run the full integration and unit test suite against the embedded H2 database:

From your project root, execute:
```bash
mvn clean test
```

### 4. Explore APIs via Swagger UI
Once running, access the interactive Swagger documentation and test endpoints directly:
👉 `http://localhost:8080/swagger-ui/index.html`

---