from rest_framework import serializers
from .models import SalaryStructure, Payslip

class SalaryStructureSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.user.username', read_only=True)
    
    class Meta:
        model = SalaryStructure
        fields = '__all__'
        read_only_fields = ('employee',)

class PayslipSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.user.username', read_only=True)
    
    class Meta:
        model = Payslip
        fields = '__all__'
