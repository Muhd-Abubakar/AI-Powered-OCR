from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.http import HttpResponse
from .models import SalaryStructure, Payslip
from .serializers import SalaryStructureSerializer, PayslipSerializer
from .services import calculate_payroll
from .utils import generate_payslip_pdf
from employees.models import Employee

class SalaryStructureViewSet(viewsets.ModelViewSet):
    queryset = SalaryStructure.objects.all()
    serializer_class = SalaryStructureSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return self.queryset.filter(employee__user__company=self.request.user.company)
    
    def perform_create(self, serializer):
        employee_id = self.request.data.get('employee')
        if not employee_id:
            from rest_framework.exceptions import ValidationError
            raise ValidationError({"employee": "Employee ID is required."})
        try:
            employee = Employee.objects.get(id=employee_id, user__company=self.request.user.company)
        except (Employee.DoesNotExist, ValueError):
            from rest_framework.exceptions import ValidationError
            raise ValidationError({"employee": "Invalid or non-existent employee for this company."})
        serializer.save(employee=employee)

class PayslipViewSet(viewsets.ModelViewSet):
    queryset = Payslip.objects.all()
    serializer_class = PayslipSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Payslip.objects.filter(
            employee__user__company=self.request.user.company
        ).order_by('-year', '-month', '-generated_at')

    @action(detail=False, methods=['post'])
    def generate(self, request):
        month = request.data.get('month')
        year = request.data.get('year')
        employee_id = request.data.get('employee_id')
        
        if not (month and year):
            return Response({"error": "Month and Year required"}, status=status.HTTP_400_BAD_REQUEST)
        try:
            month_int = int(month)
            year_int = int(year)
        except (TypeError, ValueError):
            return Response({"error": "Month and Year must be numbers"}, status=status.HTTP_400_BAD_REQUEST)
        if not (1 <= month_int <= 12):
            return Response({"error": "Month must be between 1 and 12"}, status=status.HTTP_400_BAD_REQUEST)
        if not (2000 <= year_int <= 2100):
            return Response({"error": "Year must be between 2000 and 2100"}, status=status.HTTP_400_BAD_REQUEST)

        employees = []
        if employee_id:
            employees = Employee.objects.filter(id=employee_id, user__company=request.user.company)
        else:
            employees = Employee.objects.filter(user__company=request.user.company)
            
        generated_count = 0
        errors = []
        
        for emp in employees:
            try:
                payslip, msg = calculate_payroll(emp.id, month_int, year_int)
                if payslip:
                    generated_count += 1
                else:
                    errors.append(f"{emp.user.username}: {msg}")
            except Exception as e:
                errors.append(f"{emp.user.username}: {str(e)}")

        return Response({
            "message": f"Generated {generated_count} payslips",
            "errors": errors
        })

    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        payslip = self.get_object()
        buffer = generate_payslip_pdf(payslip)
        pdf_bytes = buffer.getvalue() if hasattr(buffer, 'getvalue') else buffer.read()
        response = HttpResponse(pdf_bytes, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="payslip_{payslip.employee.user.username}_{payslip.month}_{payslip.year}.pdf"'
        return response
