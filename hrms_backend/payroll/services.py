from decimal import Decimal
from django.utils import timezone
import calendar
from .models import SalaryStructure, Payslip
from attendance.models import Attendance

def calculate_payroll(employee_id, month, year):
    try:
        structure = SalaryStructure.objects.get(employee_id=employee_id)
    except SalaryStructure.DoesNotExist:
        return None, "Salary Structure not found"

    _, num_days = calendar.monthrange(year, month)

    attendance_records = Attendance.objects.filter(
        employee_id=employee_id,
        date__month=month,
        date__year=year
    )

    present_days = attendance_records.filter(status='PRESENT').count()
    half_days = attendance_records.filter(status='HALF_DAY').count()
    worked_days = present_days + (0.5 * half_days)
    prorata_factor = Decimal(worked_days) / Decimal(num_days)
    basic_earned = structure.basic_salary * prorata_factor
    hra_earned = structure.hra * prorata_factor
    allowances_earned = structure.other_allowances * prorata_factor
    
    params = structure
    pf_amount = (basic_earned * params.pf_deduction_rate) / 100

    gross = basic_earned + hra_earned + allowances_earned
    esi_amount = Decimal(0)
    if params.esi_enabled:
        esi_amount = (gross * Decimal('0.75')) / 100

    tds_amount = Decimal(0)
    if basic_earned * 12 > 500000:
        tds_amount = (basic_earned * Decimal('10')) / 100

    pt_amount = Decimal(0)
    if gross >= 15000:
        pt_amount = Decimal(200)

    total_deductions = pf_amount + esi_amount + tds_amount + pt_amount
    net = (basic_earned + hra_earned + allowances_earned) - total_deductions

    payslip, created = Payslip.objects.update_or_create(
        employee_id=employee_id,
        month=month,
        year=year,
        defaults={
            'basic_earned': round(basic_earned, 2),
            'hra_earned': round(hra_earned, 2),
            'allowances_earned': round(allowances_earned, 2),
            'pf_amount': round(pf_amount, 2),
            'esi_amount': round(esi_amount, 2),
            'tds_amount': round(tds_amount, 2),
            'pt_amount': round(pt_amount, 2),
            'total_deductions': round(total_deductions, 2),
            'net_salary': round(net, 2)
        }
    )
    
    return payslip, "Success"
