# API Examples (using curl)

## 1. Register Company & Admin
```bash
curl -X POST http://127.0.0.1:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "company_name": "Tech Corp",
    "company_domain": "techcorp",
    "username": "admin",
    "email": "admin@techcorp.com",
    "password": "password123"
  }'
```

## 2. Login
```bash
curl -X POST http://127.0.0.1:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "password123"}'
```
Response:
```json
{"access": "eyJ0...", "refresh": "eyJ0..."}
```

## 3. Upload Attendance (Multipart)
```bash
curl -X POST http://127.0.0.1:8000/api/attendance-files/ \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -F "image=@/path/to/sheet.jpg"
```

## 4. Run Payroll
```bash
curl -X POST http://127.0.0.1:8000/api/payslips/generate/ \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"month": 10, "year": 2023}'
```
