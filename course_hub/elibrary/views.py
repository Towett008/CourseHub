from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import login, authenticate, logout
from django.contrib.auth.decorators import login_required, user_passes_test
from django.contrib import messages
from django.db.models import Q
from django.http import FileResponse, Http404
from django.conf import settings
import os
from .models import Resource, StudentProfile, DownloadHistory
from .forms import RegistrationForm, ResourceForm

def home(request):
    resources = Resource.objects.filter(is_approved=True).order_by('-uploaded_at')[:8]
    return render(request, 'home.html', {'resources': resources})

def register(request):
    if request.method == 'POST':
        form = RegistrationForm(request.POST)
        if form.is_valid():
            user = form.save()
            student_profile = StudentProfile.objects.create(
                user=user,
                student_id=form.cleaned_data['student_id'],
                department=form.cleaned_data['department'],
                year=form.cleaned_data['year']
            )
            login(request, user)
            messages.success(request, 'Registration successful!')
            return redirect('dashboard')
    else:
        form = RegistrationForm()
    return render(request, 'register.html', {'form': form})

def user_login(request):
    if request.method == 'POST':
        username = request.POST['username']
        password = request.POST['password']
        user = authenticate(request, username=username, password=password)
        if user is not None:
            login(request, user)
            return redirect('dashboard')
        else:
            messages.error(request, 'Invalid username or password.')
    return render(request, 'login.html')

def user_logout(request):
    logout(request)
    return redirect('home')

@login_required
def dashboard(request):
    resources = Resource.objects.filter(is_approved=True).order_by('-uploaded_at')
    
    # Filter by year if selected
    selected_year = request.GET.get('year')
    if selected_year:
        resources = resources.filter(year=selected_year)
    
    # Search functionality
    query = request.GET.get('q')
    if query:
        resources = resources.filter(
            Q(title__icontains=query) |
            Q(course_title__icontains=query) |
            Q(course_code__icontains=query) |
            Q(description__icontains=query) |
            Q(uploaded_by__username__icontains=query)
        )
    
    return render(request, 'dashboard.html', {
        'resources': resources,
        'query': query,
        'selected_year': selected_year,
    })

@login_required
def upload_resource(request):
    if request.method == 'POST':
        form = ResourceForm(request.POST, request.FILES)
        if form.is_valid():
            resource = form.save(commit=False)
            resource.uploaded_by = request.user
            resource.save()
            messages.success(request, 'Resource uploaded successfully!')
            return redirect('dashboard')
    else:
        form = ResourceForm()
    return render(request, 'upload.html', {'form': form})

@login_required
def resource_detail(request, resource_id):
    resource = get_object_or_404(Resource, id=resource_id, is_approved=True)
    
    # Check if user has downloaded this resource
    has_downloaded = DownloadHistory.objects.filter(user=request.user, resource=resource).exists()
    
    return render(request, 'resource_detail.html', {
        'resource': resource,
        'has_downloaded': has_downloaded,
    })

@login_required
def download_resource(request, resource_id):
    resource = get_object_or_404(Resource, id=resource_id, is_approved=True)
    
    # Record download history
    DownloadHistory.objects.get_or_create(user=request.user, resource=resource)
    resource.downloads += 1
    resource.save()
    
    # Serve file for download
    file_path = resource.file.path
    if os.path.exists(file_path):
        response = FileResponse(open(file_path, 'rb'))
        response['Content-Disposition'] = f'attachment; filename="{os.path.basename(file_path)}"'
        return response
    else:
        raise Http404("File not found")

@login_required
def preview_resource(request, resource_id):
    resource = get_object_or_404(Resource, id=resource_id, is_approved=True)
    
    # Check if file can be previewed
    if resource.is_previewable():
        file_path = resource.file.path
        if os.path.exists(file_path):
            if resource.get_file_extension() == '.pdf':
                response = FileResponse(open(file_path, 'rb'))
                response['Content-Type'] = 'application/pdf'
                response['Content-Disposition'] = f'inline; filename="{os.path.basename(file_path)}"'
                return response
            elif resource.get_file_extension() in ['.jpg', '.jpeg', '.png', '.gif']:
                response = FileResponse(open(file_path, 'rb'))
                response['Content-Type'] = f'image/{resource.get_file_extension()[1:]}'
                response['Content-Disposition'] = f'inline; filename="{os.path.basename(file_path)}"'
                return response
            elif resource.get_file_extension() == '.txt':
                with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                    content = f.read(5000)  # Read first 5000 chars for preview
                return render(request, 'text_preview.html', {
                    'resource': resource,
                    'content': content,
                    'full_content': content if len(content) < 5000 else None
                })
    
    # If file cannot be previewed, show download option
    messages.info(request, 'This file type cannot be previewed. Please download to view.')
    return redirect('resource_detail', resource_id=resource_id)

@login_required
def profile(request):
    student_profile = get_object_or_404(StudentProfile, user=request.user)
    uploaded_resources = Resource.objects.filter(uploaded_by=request.user).count()
    downloaded_resources = DownloadHistory.objects.filter(user=request.user).count()
    
    return render(request, 'profile.html', {
        'profile': student_profile,
        'uploaded_count': uploaded_resources,
        'downloaded_count': downloaded_resources,
    })

def is_admin(user):
    return user.is_staff

@login_required
@user_passes_test(is_admin)
def admin_dashboard(request):
    resources = Resource.objects.all().order_by('-uploaded_at')
    
    if request.method == 'POST' and 'delete_resource' in request.POST:
        resource_id = request.POST.get('resource_id')
        resource = get_object_or_404(Resource, id=resource_id)
        resource.delete()
        messages.success(request, 'Resource deleted successfully.')
        return redirect('admin_dashboard')
    
    return render(request, 'admin_dashboard.html', {'resources': resources})