# Simple HRMS

A simplified Multi-Tenant HRMS built with Django and React.

## Features
- **Multi-Tenancy**: Company-specific data isolation.
- **Roles**: Admin, HR, Employee.
- **Employee Management**: CRUD operations.
- **Attendance**: OCR-based attendance sheet processing (Google Vision API).
- **Payroll**: Automated salary calculation and PDF payslip generation.

## Backend Setup
1. Navigate to `hrms_backend`:
   ```bash
   cd hrms_backend
   python -m venv venv
   source venv/bin/activate  # or venv\Scripts\activate on Windows
   pip install -r requirements.txt
   ```
2. Setup Environment Variables:
   - Create `.env` file (optional, or rely on defaults in settings.py).
   - `GOOGLE_APPLICATION_CREDENTIALS`: Path to your Service Account JSON (for OCR).
3. Run Migrations:
   ```bash
   python manage.py migrate
   ```
4. Start Server:
   ```bash
   python manage.py runserver
   ```

## Frontend Setup
1. Navigate to `hrms_frontend`:
   ```bash
   cd hrms_frontend
   npm install
   ```
2. Start Dev Server:
   ```bash
   npm run dev
   ```

## Usage Guide
1. **Register a Company**: Go to `/register` and create a Company + Admin account.
2. **Login**: Use the Admin credentials.
3. **Dashboard**:
   - **Employees**: Add employees to your company.
   - **Attendance**: Upload an image (text format "Name | Date | Status") to mark attendance.
   - **Payroll**: generated payslips based on attendance.

## API Endpoints
- `POST /api/auth/register/`: Register Company
- `POST /api/auth/login/`: Get JWT Token
- `GET /api/employees/`: List Employees
- `POST /api/attendance-files/`: Upload Attendance Sheet
- `POST /api/payslips/generate/`: Run Payroll

## Notes
- If Google Vision credentials are missing, the system uses a MOCK OCR service that returns dummy data for testing.
