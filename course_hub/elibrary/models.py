from django.db import models
from django.contrib.auth.models import User
import os
from datetime import datetime

class StudentProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    student_id = models.CharField(max_length=20, unique=True)
    department = models.CharField(max_length=100)
    year = models.IntegerField(default=1)
    
    def __str__(self):
        return f"{self.user.username} - {self.student_id}"

class Resource(models.Model):
    RESOURCE_TYPES = [
        ('notes', 'Lecture Notes'),
        ('book', 'Textbook'),
        ('assignment', 'Assignment'),
        ('project', 'Project'),
        ('past_paper', 'Past Exam Paper'),
        ('other', 'Other'),
    ]
    
    YEAR_CHOICES = [
        ('1', 'Year 1'),
        ('2', 'Year 2'),
        ('3', 'Year 3'),
        ('4', 'Year 4'),
        ('5', 'Year 5'),
        ('all', 'All Years'),
    ]
    
    # Required fields
    title = models.CharField(max_length=200)
    description = models.TextField()
    resource_type = models.CharField(max_length=50, choices=RESOURCE_TYPES)
    file = models.FileField(upload_to='resources/')
    uploaded_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='uploaded_resources')
    
    # Optional fields
    course_title = models.CharField(max_length=200, blank=True, null=True, default='')
    course_code = models.CharField(max_length=50, blank=True, default='')
    year = models.CharField(max_length=20, choices=YEAR_CHOICES, default='all')
    
    # Auto fields
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    # Other fields
    downloads = models.IntegerField(default=0)
    is_approved = models.BooleanField(default=True)
    
    class Meta:
        ordering = ['-uploaded_at']
    
    def __str__(self):
        course_display = self.course_title or self.course_code or "No Course"
        return f"{self.title} - {course_display}"
    
    def get_file_extension(self):
        name, extension = os.path.splitext(self.file.name)
        return extension.lower()
    
    def is_previewable(self):
        extension = self.get_file_extension()
        previewable_extensions = ['.pdf', '.txt', '.jpg', '.jpeg', '.png', '.gif', '.doc', '.docx', '.ppt', '.pptx']
        return extension in previewable_extensions
    
    def get_preview_url(self):
        if self.is_previewable():
            return self.file.url
        return None
    
    def increment_downloads(self):
        self.downloads += 1
        self.save()

class DownloadHistory(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='download_history')
    resource = models.ForeignKey(Resource, on_delete=models.CASCADE, related_name='download_history')
    downloaded_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['user', 'resource']
        ordering = ['-downloaded_at']
        verbose_name_plural = 'Download Histories'
    
    def __str__(self):
        return f"{self.user.username} downloaded {self.resource.title} at {self.downloaded_at}"