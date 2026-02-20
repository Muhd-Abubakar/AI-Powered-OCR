from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AttendanceViewSet, AttendanceFileViewSet

router = DefaultRouter()
router.register(r'attendance-files', AttendanceFileViewSet, basename='attendance-file')
router.register(r'attendance', AttendanceViewSet, basename='attendance')

urlpatterns = [
    path('', include(router.urls)),
]
