from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Attendance, AttendanceFile
from .serializers import AttendanceSerializer, AttendanceFileSerializer
from .services import process_attendance_image, parse_date_flexible
from employees.models import Employee
from datetime import datetime

class AttendanceFileViewSet(viewsets.ModelViewSet):
    queryset = AttendanceFile.objects.all()
    serializer_class = AttendanceFileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return self.queryset.filter(company=self.request.user.company).order_by('-uploaded_at')

    def perform_create(self, serializer):
        instance = serializer.save(company=self.request.user.company)
        try:
            self.process_file(instance)
        except Exception as e:
            instance.status = 'FAILED'
            instance.save(update_fields=['status'])
            raise

    def process_file(self, file_instance):
        if not file_instance.image:
            return
        image_path = getattr(file_instance.image, 'path', None)
        if not image_path:
            return
        results = process_attendance_image(image_path)
        company = file_instance.company

        for record in results:
            name = record.get('name')
            date_str = record.get('date')
            status_val = record.get('status', 'PRESENT')

            employee = Employee.objects.filter(
                user__company=company,
                user__username__iexact=name
            ).first()

            if employee and date_str:
                date_obj = parse_date_flexible(date_str)
                if date_obj:
                    Attendance.objects.update_or_create(
                        employee=employee,
                        date=date_obj,
                        defaults={
                            'status': status_val,
                            'source_file': file_instance,
                            'check_in': record.get('check_in'),
                            'check_out': record.get('check_out')
                        }
                    )

        file_instance.status = 'PROCESSED'
        file_instance.save(update_fields=['status'])

class AttendanceViewSet(viewsets.ModelViewSet):
    queryset = Attendance.objects.all()
    serializer_class = AttendanceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return self.queryset.filter(employee__user__company=self.request.user.company)
