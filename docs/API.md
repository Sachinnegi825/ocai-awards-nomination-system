# OCAI Awards 2026 — REST API Documentation

Base URL: `http://localhost:5000/api`

All responses follow a consistent JSON envelope:

```json
{
  "success": true,
  "message": "Success description",
  "data": {},
  "meta": {
    "total": 10,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```

Error responses return `success: false` with an HTTP status code (`400`, `401`, `403`, `404`, `409`, `422`, or `500`) and optional `details` array for validation errors.

---

## Authentication

Protected endpoints require an `Authorization: Bearer <jwt_token>` header.

### 1. Register User
- **Method & Path**: `POST /api/auth/register`
- **Access**: Public
- **Body**:
  ```json
  {
    "name": "Priya Nair",
    "email": "priya@example.com",
    "password": "Password123",
    "mobile": "+91-9876543210"
  }
  ```
- **Response (`201`)**: Returns `user` and JWT `token`.

### 2. Login User
- **Method & Path**: `POST /api/auth/login`
- **Access**: Public
- **Body**:
  ```json
  {
    "email": "aarav.sharma@example.com",
    "password": "User@2026"
  }
  ```
- **Response (`200`)**: Returns `user` and JWT `token`.

### 3. Get Current User
- **Method & Path**: `GET /api/auth/me`
- **Access**: Authenticated (`user` or `admin`)

---

## Awards (Public)

### 4. Fetch Active Award Categories
- **Method & Path**: `GET /api/awards`
- **Query Params**: `search`, `categoryGroup`, `ageGroup` (`8-17` | `18-25` | `26-40` | `41+`), `page`, `limit`
- **Response (`200`)**: Returns `awards`, `categoryGroups`, and pagination `meta`.

---

## Nominations (Customer)

### 5. Submit Nomination
- **Method & Path**: `POST /api/nominations`
- **Access**: Authenticated
- **Business Rules Enforced**:
  1. Maximum **2 distinct award categories** per registered user.
  2. Duplicate nominations prevented (same user + award, or same nominee email + award).
  3. `guardian` object (`name`, `relationship`, `mobile`, `email`) is **required** when `ageGroup === "8-17"`.
  4. Unique `nominationId` (`OCAI-2026-XXXXXX`) generated automatically.
- **Body**:
  ```json
  {
    "awardId": "<awardObjectId>",
    "nominationType": "someone",
    "nomineeName": "Kavya Nair",
    "ageGroup": "8-17",
    "mobile": "+91-9845011223",
    "email": "kavya@example.com",
    "socialMediaUrl": "https://linkedin.com/in/kavya-nair",
    "biography": "Designed a low-cost solar water quality sensor for her school science club.",
    "guardian": {
      "name": "Suresh Nair",
      "relationship": "Father",
      "mobile": "+91-9845099887",
      "email": "suresh@example.com"
    }
  }
  ```
- **Response (`201`)**: Returns created `nomination` with `nominationId`.

### 6. Fetch My Nominations
- **Method & Path**: `GET /api/nominations/me`
- **Access**: Authenticated
- **Query Params**: `status` (`Pending` | `Accepted` | `Rejected`), `page`, `limit`
- **Response (`200`)**: Returns `nominations`, `quota` (`{ used, max, remaining }`), and pagination `meta`.

---

## Admin Endpoints

All `/api/admin/*` endpoints require `Authorization: Bearer <admin_token>` (`role === "admin"`).

### 7. Dashboard Statistics
- **Method & Path**: `GET /api/admin/dashboard`
- **Response (`200`)**: Returns `stats` (`totalUsers`, `totalNominations`, `pendingNominations`, `acceptedNominations`, `rejectedNominations`, `totalAwards`, `activeAwards`), `categoryBreakdown`, and `recentNominations`.

### 8. Fetch All Nominations
- **Method & Path**: `GET /api/admin/nominations`
- **Query Params**: `search`, `status`, `awardId`, `ageGroup`, `page`, `limit`

### 9. Update Nomination Status
- **Method & Path**: `PATCH /api/admin/nominations/:id/status`
- **Body**:
  ```json
  {
    "status": "Accepted",
    "adminRemarks": "Strong portfolio and verified impact."
  }
  ```

### 10. List All Awards (Admin)
- **Method & Path**: `GET /api/admin/awards`
- **Query Params**: `search`, `isActive` (`true` | `false`), `page`, `limit`

### 11. Create Award Category
- **Method & Path**: `POST /api/admin/awards`
- **Body**:
  ```json
  {
    "title": "AI for Good Distinction",
    "categoryGroup": "Technology & Innovation",
    "description": "Recognizing ethical AI projects serving public good.",
    "eligibilityCriteria": ["Open-source preferred", "Ages 18+"],
    "eligibleAgeGroups": ["18-25", "26-40", "41+"],
    "isActive": true,
    "displayOrder": 7
  }
  ```

### 12. Update Award Category
- **Method & Path**: `PATCH /api/admin/awards/:id`
- **Body**: Partial update of any award fields (including `isActive: false` to deactivate).

### 13. List Registered Users
- **Method & Path**: `GET /api/admin/users`
- **Query Params**: `search`, `role`, `page`, `limit`

### 14. Get User Details & Associated Nominations
- **Method & Path**: `GET /api/admin/users/:id`
