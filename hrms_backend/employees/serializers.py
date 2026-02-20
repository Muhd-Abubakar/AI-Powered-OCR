from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Employee, Department, Designation
from accounts.serializers import UserSerializer

User = get_user_model()

class DepartmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = '__all__'
        read_only_fields = ('company',)

    def create(self, validated_data):
        validated_data['company'] = self.context['request'].user.company
        return super().create(validated_data)

class DesignationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Designation
        fields = '__all__'
        read_only_fields = ('company',)

    def create(self, validated_data):
        validated_data['company'] = self.context['request'].user.company
        return super().create(validated_data)

class EmployeeSerializer(serializers.ModelSerializer):
    username = serializers.CharField(write_only=True)
    email = serializers.EmailField(write_only=True)
    password = serializers.CharField(write_only=True)
    user = UserSerializer(read_only=True)

    department = serializers.PrimaryKeyRelatedField(
        queryset=Department.objects.all(), 
        required=False, 
        allow_null=True
    )
    designation = serializers.PrimaryKeyRelatedField(
        queryset=Designation.objects.all(), 
        required=False, 
        allow_null=True
    )
    department_details = DepartmentSerializer(source='department', read_only=True)
    designation_details = DesignationSerializer(source='designation', read_only=True)

    class Meta:
        model = Employee
        fields = [
            'id', 'user', 'department', 'department_details', 
            'designation', 'designation_details',
            'joining_date', 'basic_salary', 'address', 'phone',
            'username', 'email', 'password'
        ]

    def create(self, validated_data):
        username = validated_data.pop('username')
        email = validated_data.pop('email')
        password = validated_data.pop('password')
        request = self.context.get('request')
        company = request.user.company

        user = User.objects.create_user(
            username=username,
            email=email,
            password=password,
            company=company,
            role='EMPLOYEE'
        )
        
        employee = Employee.objects.create(user=user, **validated_data)
        return employee
