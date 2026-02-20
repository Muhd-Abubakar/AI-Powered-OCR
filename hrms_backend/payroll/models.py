from django.db import models
from employees.models import Employee
import uuid

class SalaryStructure(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    employee = models.OneToOneField(Employee, on_delete=models.CASCADE, related_name='salary_structure')
    basic_salary = models.DecimalField(max_digits=10, decimal_places=2)
    hra = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    other_allowances = models.DecimalField(max_digits=10, decimal_places=2, default=0.0)
    pf_deduction_rate = models.DecimalField(max_digits=5, decimal_places=2, default=12.0) # Percentage
    esi_enabled = models.BooleanField(default=True)
    
    def __str__(self):
        return f"Structure - {self.employee.user.username}"

class Payslip(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name='payslips')
    month = models.IntegerField()
    year = models.IntegerField()
    generated_at = models.DateTimeField(auto_now_add=True)
    
    # Earnings
    basic_earned = models.DecimalField(max_digits=10, decimal_places=2)
    hra_earned = models.DecimalField(max_digits=10, decimal_places=2)
    allowances_earned = models.DecimalField(max_digits=10, decimal_places=2)
    
    # Deductions (Indian statutory: PF, ESI, TDS, PT)
    pf_amount = models.DecimalField(max_digits=10, decimal_places=2)
    esi_amount = models.DecimalField(max_digits=10, decimal_places=2)
    tds_amount = models.DecimalField(max_digits=10, decimal_places=2)
    pt_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)  # Professional Tax
    total_deductions = models.DecimalField(max_digits=10, decimal_places=2)
    
    net_salary = models.DecimalField(max_digits=10, decimal_places=2)
    
    class Meta:
        unique_together = ('employee', 'month', 'year')

    def __str__(self):
        return f"Payslip - {self.employee.user.username} - {self.month}/{self.year}"
