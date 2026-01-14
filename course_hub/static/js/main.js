// Main JavaScript for Course Hub

document.addEventListener('DOMContentLoaded', function() {
    // File upload preview
    const fileInput = document.querySelector('input[type="file"]');
    if (fileInput) {
        fileInput.addEventListener('change', function(e) {
            const fileName = e.target.files[0]?.name;
            if (fileName) {
                const fileLabel = document.createElement('div');
                fileLabel.className = 'file-label';
                fileLabel.innerHTML = `<i class="fas fa-file"></i> Selected: ${fileName}`;
                
                const existingLabel = fileInput.parentNode.querySelector('.file-label');
                if (existingLabel) {
                    existingLabel.remove();
                }
                
                fileInput.parentNode.appendChild(fileLabel);
            }
        });
    }

    // Auto-hide messages after 5 seconds
    setTimeout(() => {
        const messages = document.querySelectorAll('.alert');
        messages.forEach(message => {
            message.style.opacity = '0';
            setTimeout(() => message.remove(), 300);
        });
    }, 5000);

    // Search input focus
    const searchInput = document.querySelector('.search-input');
    if (searchInput) {
        searchInput.focus();
    }

    // Resource type selection enhancement
    const resourceTypeSelect = document.querySelector('select[name="resource_type"]');
    if (resourceTypeSelect) {
        resourceTypeSelect.addEventListener('change', function() {
            const selectedOption = this.options[this.selectedIndex];
            const icon = document.querySelector('.upload-icon');
            if (icon) {
                const icons = {
                    'notes': 'fa-file-alt',
                    'book': 'fa-book',
                    'assignment': 'fa-tasks',
                    'project': 'fa-project-diagram',
                    'past_paper': 'fa-file-archive',
                    'other': 'fa-file'
                };
                icon.className = `fas ${icons[this.value] || 'fa-file'} upload-icon`;
            }
        });
    }

    // Form validation
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(e) {
            const requiredFields = this.querySelectorAll('[required]');
            let isValid = true;
            
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    isValid = false;
                    field.style.borderColor = '#dc3545';
                    
                    const errorMsg = document.createElement('div');
                    errorMsg.className = 'error-text';
                    errorMsg.textContent = 'This field is required';
                    errorMsg.style.color = '#dc3545';
                    errorMsg.style.fontSize = '0.9rem';
                    errorMsg.style.marginTop = '0.25rem';
                    
                    const existingError = field.parentNode.querySelector('.error-text');
                    if (existingError) existingError.remove();
                    
                    field.parentNode.appendChild(errorMsg);
                } else {
                    field.style.borderColor = '#28a745';
                }
            });
            
            if (!isValid) {
                e.preventDefault();
                showNotification('Please fill in all required fields', 'error');
            }
        });
    });

    // Download button confirmation
    const downloadButtons = document.querySelectorAll('a[href*="download"]');
    downloadButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            if (!confirm('Are you sure you want to download this resource?')) {
                e.preventDefault();
            }
        });
    });

    // Admin delete confirmation
    const deleteButtons = document.querySelectorAll('button[name="delete_resource"]');
    deleteButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            if (!confirm('Are you sure you want to delete this resource? This action cannot be undone.')) {
                e.preventDefault();
            }
        });
    });
});

// Notification system
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : '#dc3545'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        display: flex;
        align-items: center;
        gap: 0.5rem;
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .resource-card {
        transition: all 0.3s ease;
    }
    
    .resource-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 10px 20px rgba(0,0,0,0.1);
    }
    
    .btn {
        transition: all 0.3s ease;
    }
    
    .btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    }
`;
document.head.appendChild(style);
// Add to existing main.js

// File preview for upload form
const fileInput = document.querySelector('input[type="file"]');
if (fileInput) {
    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        const preview = document.getElementById('filePreview');
        
        if (file) {
            preview.innerHTML = '';
            
            // Show file info
            const fileInfo = document.createElement('div');
            fileInfo.innerHTML = `
                <i class="fas fa-file fa-2x" style="color: #667eea;"></i>
                <div style="margin-top: 10px;">
                    <strong>${file.name}</strong><br>
                    <small>${(file.size / 1024 / 1024).toFixed(2)} MB • ${file.type || 'Unknown type'}</small>
                </div>
            `;
            preview.appendChild(fileInfo);
            
            // Preview images
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const img = document.createElement('img');
                    img.src = e.target.result;
                    img.style.maxWidth = '200px';
                    img.style.maxHeight = '200px';
                    img.style.marginTop = '10px';
                    img.style.borderRadius = '5px';
                    preview.appendChild(img);
                };
                reader.readAsDataURL(file);
            }
            
            // Preview PDF
            if (file.type === 'application/pdf') {
                const pdfInfo = document.createElement('div');
                pdfInfo.innerHTML = '<br><span class="resource-type-badge">PDF Document - Can be previewed</span>';
                preview.appendChild(pdfInfo);
            }
            
            // Preview text
            if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    const text = e.target.result.substring(0, 200);
                    const textPreview = document.createElement('div');
                    textPreview.innerHTML = `
                        <br>
                        <strong>Text Preview:</strong>
                        <pre style="background: #f8f9fa; padding: 10px; border-radius: 5px; margin-top: 5px; 
                              max-height: 100px; overflow-y: auto; font-size: 0.9em;">${text}</pre>
                    `;
                    preview.appendChild(textPreview);
                };
                reader.readAsText(file);
            }
        }
    });
}

// Auto-submit filter forms on change
const yearFilter = document.querySelector('.year-filter');
if (yearFilter) {
    yearFilter.addEventListener('change', function() {
        this.form.submit();
    });
}

// Resource preview modal
function showResourcePreview(resourceId) {
    fetch(`/resource/${resourceId}/preview/`)
        .then(response => response.json())
        .then(data => {
            if (data.preview_url) {
                // Open preview in modal or new tab
                window.open(data.preview_url, '_blank');
            } else {
                showNotification('Preview not available for this file type', 'info');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showNotification('Error loading preview', 'error');
        });
}

// Download progress indicator
function downloadWithProgress(url, filename) {
    showNotification('Starting download...', 'info');
    
    fetch(url)
        .then(response => {
            const contentLength = response.headers.get('content-length');
            const total = parseInt(contentLength, 10);
            let loaded = 0;
            
            const reader = response.body.getReader();
            const stream = new ReadableStream({
                start(controller) {
                    function push() {
                        reader.read().then(({done, value}) => {
                            if (done) {
                                controller.close();
                                showNotification('Download complete!', 'success');
                                return;
                            }
                            
                            loaded += value.byteLength;
                            const progress = (loaded / total * 100).toFixed(1);
                            
                            // Update progress (optional)
                            if (total) {
                                console.log(`Download progress: ${progress}%`);
                            }
                            
                            controller.enqueue(value);
                            push();
                        });
                    }
                    push();
                }
            });
            
            return new Response(stream);
        })
        .then(response => response.blob())
        .then(blob => {
            const downloadUrl = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = downloadUrl;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(downloadUrl);
            document.body.removeChild(a);
        })
        .catch(error => {
            console.error('Download error:', error);
            showNotification('Download failed. Please try again.', 'error');
        });
}

// Enhanced file type detection
function getFileIcon(extension) {
    const icons = {
        '.pdf': 'fa-file-pdf',
        '.doc': 'fa-file-word',
        '.docx': 'fa-file-word',
        '.txt': 'fa-file-alt',
        '.jpg': 'fa-file-image',
        '.jpeg': 'fa-file-image',
        '.png': 'fa-file-image',
        '.gif': 'fa-file-image',
        '.zip': 'fa-file-archive',
        '.ppt': 'fa-file-powerpoint',
        '.pptx': 'fa-file-powerpoint',
        '.xls': 'fa-file-excel',
        '.xlsx': 'fa-file-excel'
    };
    
    return icons[extension.toLowerCase()] || 'fa-file';
}

// Initialize file icons on page load
document.addEventListener('DOMContentLoaded', function() {
    // Add file icons to resource listings
    document.querySelectorAll('.resource-title i').forEach(icon => {
        const title = icon.parentNode.textContent || '';
        if (title.includes('.pdf')) icon.className = 'fas fa-file-pdf';
        else if (title.includes('.doc')) icon.className = 'fas fa-file-word';
        else if (title.includes('.txt')) icon.className = 'fas fa-file-alt';
        else if (title.includes('.jpg') || title.includes('.png') || title.includes('.gif')) 
            icon.className = 'fas fa-file-image';
        else if (title.includes('.zip')) icon.className = 'fas fa-file-archive';
    });
});