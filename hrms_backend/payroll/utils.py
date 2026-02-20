from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
import io

def generate_payslip_pdf(payslip):
    buffer = io.BytesIO()
    p = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    
    y = height - 50
    
    # Header
    p.setFont("Helvetica-Bold", 16)
    company_name = payslip.employee.user.company.name
    p.drawString(50, y, f"Payslip for {company_name}")
    y -= 30
    
    p.setFont("Helvetica", 12)
    p.drawString(50, y, f"Employee: {payslip.employee.user.username}")
    p.drawString(300, y, f"Period: {payslip.month}/{payslip.year}")
    y -= 40
    
    # Table logic (simple lines)
    p.line(50, y, 500, y)
    y -= 20
    p.drawString(50, y, "Earnings")
    p.drawString(300, y, "Amount")
    y -= 20
    p.line(50, y, 500, y)
    y -= 20
    
    earnings = [
        ("Basic Salary", payslip.basic_earned),
        ("HRA", payslip.hra_earned),
        ("Allowances", payslip.allowances_earned)
    ]
    
    for label, amount in earnings:
        p.drawString(50, y, label)
        p.drawString(300, y, str(amount))
        y -= 20
        
    y -= 20
    p.drawString(50, y, "Deductions")
    y -= 20
    p.line(50, y, 500, y)
    y -= 20
    
    deductions = [
        ("PF", payslip.pf_amount),
        ("ESI", payslip.esi_amount),
        ("TDS", payslip.tds_amount),
        ("PT (Professional Tax)", getattr(payslip, 'pt_amount', 0))
    ]
    
    for label, amount in deductions:
        p.drawString(50, y, label)
        p.drawString(300, y, str(amount))
        y -= 20
        
    y -= 20
    p.line(50, y, 500, y)
    y -= 30
    p.setFont("Helvetica-Bold", 14)
    p.drawString(50, y, f"Net Salary: {payslip.net_salary}")
    
    p.showPage()
    p.save()
    
    buffer.seek(0)
    return buffer
