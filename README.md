# NusaPerpus REST API — Prisma Middleware Assignment

**Course:** Pemrograman Berbasis Platform (TI251)  
**Assignment:** Implement middleware on the project with Prisma  
**Name:** Machar Wuor Machar
**Student ID:** 20250040207  

This project extends the existing Express + Prisma + SQLite API with maintenance-mode middleware, JWT authentication, book borrowing and returning, a three-active-loan limit, and automated Supertest tests.

## 1. Setup (Windows / VS Code)

1. Extract this ZIP file.
2. In VS Code choose **File → Open Folder** and select the extracted project folder.
3. Open **Terminal → New Terminal**.
4. Run:

```bash
npm install
```

5. Create `.env` from `.env.example` (PowerShell):

```powershell
Copy-Item .env.example .env
```

If `.env` already exists, keep it and check that it contains `DATABASE_URL`, `PORT`, `JWT_SECRET`, and `MAINTENANCE`.

6. Create/update the SQLite tables and seed demonstration accounts:

```bash
npm run db:setup
```

7. Start the server:

```bash
npm run dev
```

The API runs at `http://localhost:3000`. Health check: `GET http://localhost:3000/health`.

## 2. Demonstration accounts

All three accounts use password `Password123!`:

| Role | Email |
|---|---|
| MEMBER | `member1@nusaperpus.test` |
| MEMBER | `member2@nusaperpus.test` |
| LIBRARIAN | `librarian@nusaperpus.test` |

Login using `POST /api/auth/login` with JSON body `{"email":"member1@nusaperpus.test","password":"Password123!"}`. Copy the returned token and use `Authorization: Bearer <token>` for protected endpoints.

## 3. Endpoints

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| GET | `/health` | Health check; exempt from maintenance mode | No |
| POST | `/api/auth/login` | Get JWT token | No |
| GET | `/api/books` | List books | No |
| POST | `/api/books/:id/borrow` | Borrow a book | MEMBER or LIBRARIAN |
| POST | `/api/books/:id/return` | Return a loan (the `:id` is the loan ID) | MEMBER or LIBRARIAN |

The existing Books, Categories and Users CRUD endpoints remain available.

## 4. Assignment requirements implemented

### Maintenance mode
`maintenanceMode()` is mounted before application routes. When `MAINTENANCE=true`, every request except `GET /health` receives HTTP `503` and a `Retry-After: 3600` header. Set `MAINTENANCE=false` to resume normal service.

### Borrowing and return
Borrowing requires a valid bearer token. A MEMBER borrows for themself; a LIBRARIAN may optionally provide `memberId`. The identity and role come from the verified JWT, not from client-supplied role data. Returning is `POST /api/books/:id/return`, where `:id` is the loan ID. Only the borrowing member or a LIBRARIAN can return it. The service sets `returnedAt` and increments book stock inside the same Prisma `$transaction`.

### Loan limit decision
The limit belongs in the **service layer**, not middleware. It is a business rule that depends on a database count of the member's unreturned loans. Keeping it in `loan.service.js` ensures it is enforced for every caller and can be checked in the same transaction as the stock update and loan creation. A member with three active loans receives `409 Conflict`.

### Automated tests
Run:

```bash
npm test
```

Supertest tests cover borrow responses `201`, `401`, `403`, `404`, and `409`, plus the maintenance-mode exception and `Retry-After` header.

## 5. Maintenance mode manual check

1. Set `MAINTENANCE=true` in `.env` and restart the server.
2. `GET /health` should return `200`.
3. `GET /api/books` should return `503` and include `Retry-After`.
4. Set `MAINTENANCE=false` and restart the server.

## 6. Project structure

```text
prisma/
  schema.prisma
  seed.js
src/
  controllers/       existing controllers + auth and loan controllers
  lib/prisma.js
  middlewares/       validation, errors, auth, maintenance mode
  routes/            books, categories, users, auth
  services/          Prisma business logic including loan service
  validators/
test/
  borrow.test.js
  maintenance.test.js
postman/
.env.example
README.md
package.json
```

## 7. Security and submission notes

- Do not commit `.env`, real secrets, or `node_modules`.
- `.env.example` contains placeholder values only.
- Test accounts are for local coursework demonstration only; change their passwords before any real deployment.
- Middleware handles HTTP concerns; services contain business rules and Prisma transactions.

## 8. Test evidence

The `screenshots/` folder contains the terminal evidence captured after running `npm test`:
- `01-npm-test-all-8-passed.webp` — individual automated test results.
- `02-npm-test-summary-8-passed.png` — final test summary showing 8 passed and 0 failed.

The automated tests cover the required borrow status codes (201, 401, 403, 404, and 409), return authorization, librarian return access, and maintenance mode including the `Retry-After` header.
