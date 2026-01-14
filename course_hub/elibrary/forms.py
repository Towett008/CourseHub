from django import forms
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.models import User
from .models import Resource, StudentProfile

class RegistrationForm(UserCreationForm):
    email = forms.EmailField(required=True)
    student_id = forms.CharField(max_length=20, required=True)
    department = forms.CharField(max_length=100, required=True)
    year = forms.IntegerField(min_value=1, max_value=5, required=True)
    
    class Meta:
        model = User
        fields = ['username', 'email', 'password1', 'password2', 'student_id', 'department', 'year']

class ResourceForm(forms.ModelForm):
    class Meta:
        model = Resource
        fields = ['title', 'course_title', 'course_code', 'year', 'description', 'resource_type', 'file']
        widgets = {
            'description': forms.Textarea(attrs={'rows': 4, 'placeholder': 'Describe the resource content, topics covered, etc.'}),
            'title': forms.TextInput(attrs={'placeholder': 'e.g., Introduction to Programming Notes'}),
            'course_title': forms.TextInput(attrs={'placeholder': 'e.g., Computer Science 101'}),
            'course_code': forms.TextInput(attrs={'placeholder': 'e.g., CS101 (optional)'}),
        }
        labels = {
            'year': 'Academic Year',
        }