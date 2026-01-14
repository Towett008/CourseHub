from django.contrib import admin
from .models import StudentProfile, Resource, DownloadHistory

@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'student_id', 'department', 'year']

@admin.register(Resource)
class ResourceAdmin(admin.ModelAdmin):
    list_display = ['title', 'resource_type', 'uploaded_by', 'uploaded_at', 'downloads', 'is_approved']
    list_filter = ['resource_type', 'is_approved']
    search_fields = ['title', 'description', 'uploaded_by__username']

@admin.register(DownloadHistory)
class DownloadHistoryAdmin(admin.ModelAdmin):
    list_display = ['user', 'resource', 'downloaded_at']