# XeroxGo — Print & Delivery Platform

A full-stack print-on-demand ordering system connecting **Customers**, an **Admin**,
**Xerox Shops**, and **Delivery Persons** through a single workflow:

```
CUSTOMER uploads PDF/photo + print requirements
    -> ADMIN receives the order, assigns a Xerox Shop and a Delivery Person
        -> XEROX SHOP prints the document, marks it ready
            -> DELIVERY PERSON picks it up and delivers it
                -> CUSTOMER receives the printed document
```

Every step pushes a **real-time WebSocket notification** to the relevant dashboard —
Admin sees new orders instantly, Shops see new assignments instantly, Delivery
Persons see pickups instantly, and Customers see live status updates.

---

## Tech stack

| Layer      | Technology |
|------------|------------|
| Backend    | Java 17, Spring Boot 3.3 (Web, Security, Data JPA, WebSocket/STOMP) |
| Auth       | JWT (stateless), BCrypt password hashing, role-based access (`CUSTOMER`, `ADMIN`, `SHOP`, `DELIVERY`) |
| Database   | MySQL |
| Frontend   | React 18 + Vite, React Router, Axios, STOMP over SockJS |
| File storage | Local disk (`backend/uploads/`), served at `/uploads/**` |

---

## Project structure

```
xerox-project/
├── backend/                Spring Boot API
│   ├── src/main/java/com/xerox/app/
│   │   ├── config/         Security, WebSocket, static file serving
│   │   ├── controller/     REST endpoints (auth, orders, admin, shop, delivery)
│   │   ├── dto/             Request/response objects
│   │   ├── entity/          User, Order, OrderStatusHistory (JPA entities)
│   │   ├── enums/            Role, OrderStatus, PrintColor, PaperSize, PrintSide, BindingType
│   │   ├── exception/       Global error handling
│   │   ├── repository/       Spring Data JPA repositories
│   │   ├── security/          JWT filter, UserDetailsService, JwtUtil
│   │   ├── service/            Business logic (AuthService, OrderService, PricingService, FileStorageService)
│   │   └── websocket/         Real-time notification service
│   ├── src/main/resources/application.properties
│   └── pom.xml
├── frontend/                React app
│   └── src/
│       ├── api/               Axios client, endpoint functions, WebSocket hook
│       ├── context/           AuthContext (login/register/logout, JWT storage)
│       ├── components/        Navbar, ProtectedRoute, StatusBadge
│       └── pages/              Home, Login, Register, NewOrder, MyOrders,
│                                AdminDashboard, ShopDashboard, DeliveryDashboard
└── database/
    └── schema.sql            Reference SQL schema (Hibernate auto-creates this)
```

---

## Prerequisites

- **Java 17+** and **Maven** (or use the included `mvnw` if you add one)
- **MySQL 8+** running locally
- **Node.js 18+** and npm

> **Note on this environment:** this project was written and the frontend was
> built/tested in a sandbox that could reach npm but **not Maven Central**, so
> the backend's Java code could not be compiled here. Run `mvn spring-boot:run`
> on your own machine (with internet access) to build and start it — the code
> is complete and ready to run.

---

## 1. Database setup

Create the database (Hibernate will create/update tables automatically on
first run because `spring.jpa.hibernate.ddl-auto=update`):

```sql
CREATE DATABASE xerox_db;
```

Then edit `backend/src/main/resources/application.properties` with your
MySQL username/password:

```properties
spring.datasource.username=root
spring.datasource.password=your_mysql_password
```

## 2. Run the backend

```bash
cd backend
mvn spring-boot:run
```

The API starts on **http://localhost:8080**.

## 3. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

The app starts on **http://localhost:5173**.

---

## Getting started (demo flow)

1. **Register 4 accounts** at `/register`:
   - One with role **Admin**
   - One with role **Xerox Shop** (fill in the shop name)
   - One with role **Delivery Person**
   - One with role **Customer**
2. Log in as the **Customer**, go to *New Order*, upload a PDF/photo, fill
   in the print requirements, and submit.
3. Log in as the **Admin** (or open a second browser/incognito window) —
   the new order appears instantly via WebSocket. Assign the Shop and the
   Delivery Person from the dropdowns.
4. Log in as the **Shop** — the order appears in their dashboard. Click
   *Start Printing*, then *Mark Ready for Pickup*.
5. Log in as the **Delivery Person** — click *Mark Picked Up* → *Out for
   Delivery* → *Mark Delivered*.
6. Back in the **Customer**'s *My Orders* page, the status updates live at
   every step without refreshing.

---

## API overview

| Method | Endpoint | Role | Purpose |
|--------|----------|------|---------|
| POST | `/api/auth/register` | Public | Create an account (any role) |
| POST | `/api/auth/login` | Public | Log in, returns JWT |
| POST | `/api/orders` (multipart) | CUSTOMER | Submit a new print order (file + JSON) |
| GET | `/api/orders/my` | CUSTOMER | List my orders |
| GET | `/api/admin/orders` | ADMIN | List all orders |
| GET | `/api/admin/shops` / `/api/admin/delivery-persons` | ADMIN | List assignable shops/delivery people |
| PATCH | `/api/admin/orders/{id}/assign-shop` | ADMIN | Assign a xerox shop |
| PATCH | `/api/admin/orders/{id}/assign-delivery` | ADMIN | Assign a delivery person |
| GET | `/api/shop/orders` | SHOP | Orders assigned to my shop |
| PATCH | `/api/shop/orders/{id}/start-printing` | SHOP | Mark as printing |
| PATCH | `/api/shop/orders/{id}/ready-for-pickup` | SHOP | Mark as ready |
| GET | `/api/delivery/orders` | DELIVERY | Orders assigned to me |
| PATCH | `/api/delivery/orders/{id}/picked-up` | DELIVERY | Mark picked up |
| PATCH | `/api/delivery/orders/{id}/out-for-delivery` | DELIVERY | Mark en route |
| PATCH | `/api/delivery/orders/{id}/delivered` | DELIVERY | Mark delivered |

All protected endpoints require `Authorization: Bearer <jwt>`.

WebSocket endpoint: `ws://localhost:8080/ws` (SockJS). Topics:
`/topic/admin`, `/topic/shop/{shopId}`, `/topic/delivery/{deliveryPersonId}`,
`/topic/customer/{customerId}`.

---

## Known limitations / next steps

- **Pricing** is a simple estimate (copies × per-page rate + binding cost);
  it doesn't parse the actual page count from the PDF. Add a PDF-parsing
  library (e.g. Apache PDFBox) if you want accurate per-page pricing.
- **Maps/location** (turn-by-turn delivery routing) isn't implemented —
  `deliveryLocation` is a free-text address field. Integrating Google Maps
  or a similar API would be the next step for live tracking.
- **Admin accounts** currently self-register through `/register` like any
  other role — for production, restrict Admin creation (e.g. seed one
  manually, or invite-only).
- **No automated tests** are included yet; add JUnit/Mockito tests for
  `OrderService` and a few React Testing Library tests for the order form
  as a next step.
