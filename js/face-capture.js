// ===== FACE-CAPTURE.JS - Face Registration =====

document.addEventListener('DOMContentLoaded', function() {
    initMultiStepForm();
    initFaceCapture();
    initPhotoUpload();
});

// ===== MULTI-STEP FORM =====
function initMultiStepForm() {
    const form = document.getElementById('addEmployeeForm');
    if (!form) return;
    
    const steps = document.querySelectorAll('.form-step');
    const progressSteps = document.querySelectorAll('.progress-steps .step');
    let currentStep = 1;
    
    // Next buttons
    document.querySelectorAll('.next-step').forEach(btn => {
        btn.addEventListener('click', function() {
            if (validateStep(currentStep)) {
                goToStep(currentStep + 1);
            }
        });
    });
    
    // Previous buttons
    document.querySelectorAll('.prev-step').forEach(btn => {
        btn.addEventListener('click', function() {
            goToStep(currentStep - 1);
        });
    });
    
    function goToStep(step) {
        // Hide current step
        steps[currentStep - 1].classList.remove('active');
        progressSteps[currentStep - 1].classList.remove('active');
        
        if (step > currentStep) {
            progressSteps[currentStep - 1].classList.add('completed');
        } else {
            progressSteps[currentStep - 1].classList.remove('completed');
        }
        
        // Show new step
        currentStep = step;
        steps[currentStep - 1].classList.add('active');
        progressSteps[currentStep - 1].classList.add('active');
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    
    function validateStep(step) {
        const currentStepEl = steps[step - 1];
        const requiredFields = currentStepEl.querySelectorAll('[required]');
        let isValid = true;
        
        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                isValid = false;
                field.classList.add('error');
                field.addEventListener('input', function() {
                    this.classList.remove('error');
                }, { once: true });
            }
        });
        
        if (!isValid) {
            showFormError('Please fill in all required fields');
        }
        
        return isValid;
    }
    
    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (capturedPhotos.length < 3) {
            showFormError('Please capture all 3 photos');
            return;
        }
        
        submitForm();
    });
}

function showFormError(message) {
    const existingError = document.querySelector('.form-step.active .form-error-message');
    if (existingError) existingError.remove();
    
    const error = document.createElement('div');
    error.className = 'form-error-message';
    error.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    error.style.cssText = `
        background: #fee2e2;
        color: #dc2626;
        padding: 0.75rem 1rem;
        border-radius: 8px;
        margin-bottom: 1rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.875rem;
    `;
    
    const formBody = document.querySelector('.form-step.active .form-card-body');
    formBody.insertBefore(error, formBody.firstChild);
    
    setTimeout(() => error.remove(), 5000);
}

// ===== FACE CAPTURE =====
let stream = null;
let capturedPhotos = [];
const maxPhotos = 3;

function initFaceCapture() {
    const startCameraBtn = document.getElementById('startCamera');
    const captureBtn = document.getElementById('captureBtn');
    const resetBtn = document.getElementById('resetPhotos');
    const video = document.getElementById('cameraPreview');
    const canvas = document.getElementById('captureCanvas');
    
    if (!startCameraBtn || !video) return;
    
    // Start Camera
    startCameraBtn.addEventListener('click', async function() {
        try {
            stream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: 'user'
                } 
            });
            
            video.srcObject = stream;
            this.innerHTML = '<i class="fas fa-video-slash"></i> Stop Camera';
            this.classList.add('active');
            captureBtn.disabled = false;
            
            // Toggle camera on second click
            this.dataset.active = 'true';
        } catch (err) {
            console.error('Camera error:', err);
            showFormError('Unable to access camera. Please check permissions.');
        }
    });
    
    // Capture Photo
    captureBtn?.addEventListener('click', function() {
        if (capturedPhotos.length >= maxPhotos) return;
        
        // Draw video frame to canvas
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0);
        
        // Get image data
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        capturedPhotos.push(imageData);
        
        // Update UI
        updatePhotoSlots();
        updateCaptureProgress();
        
        // Check if all photos captured
        if (capturedPhotos.length >= maxPhotos) {
            captureBtn.disabled = true;
            document.getElementById('submitBtn').disabled = false;
            showCaptureComplete();
        }
    });
    
    // Reset Photos
    resetBtn?.addEventListener('click', function() {
        capturedPhotos = [];
        updatePhotoSlots();
        updateCaptureProgress();
        captureBtn.disabled = false;
        document.getElementById('submitBtn').disabled = true;
    });
}

function updatePhotoSlots() {
    const photoLabels = ['Front View', 'Left View', 'Right View'];
    
    for (let i = 1; i <= maxPhotos; i++) {
        const slot = document.getElementById(`photo${i}`);
        if (!slot) continue;
        
        if (capturedPhotos[i - 1]) {
            slot.innerHTML = `
                <img src="${capturedPhotos[i - 1]}" alt="Captured photo ${i}">
                <button class="remove-photo" data-index="${i - 1}">
                    <i class="fas fa-times"></i>
                </button>
            `;
            slot.classList.add('filled');
        } else {
            slot.innerHTML = `
                <div class="photo-placeholder">
                    <i class="fas fa-user ${i === 2 ? 'rotate-left' : i === 3 ? 'rotate-right' : ''}"></i>
                    <span>${photoLabels[i - 1]}</span>
                </div>
            `;
            slot.classList.remove('filled');
        }
    }
    
    // Add remove photo functionality
    document.querySelectorAll('.remove-photo').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const index = parseInt(this.dataset.index);
            capturedPhotos.splice(index, 1);
            updatePhotoSlots();
            updateCaptureProgress();
            document.getElementById('captureBtn').disabled = false;
            document.getElementById('submitBtn').disabled = true;
        });
    });
}

function updateCaptureProgress() {
    const countEl = document.getElementById('captureCount');
    if (countEl) {
        countEl.textContent = `(${capturedPhotos.length}/${maxPhotos})`;
    }
    
    // Update instructions
    for (let i = 1; i <= maxPhotos; i++) {
        const instruction = document.getElementById(`instruction${i}`);
        if (!instruction) continue;
        
        instruction.classList.remove('active', 'completed');
        
        if (i < capturedPhotos.length + 1) {
            instruction.classList.add('completed');
        } else if (i === capturedPhotos.length + 1) {
            instruction.classList.add('active');
        }
    }
}

function showCaptureComplete() {
    const captureBtn = document.getElementById('captureBtn');
    captureBtn.innerHTML = '<i class="fas fa-check"></i> All Photos Captured';
    captureBtn.style.background = 'linear-gradient(135deg, #10b981, #34d399)';
}

// ===== PHOTO UPLOAD =====
function initPhotoUpload() {
    const uploadZone = document.getElementById('uploadZone');
    const fileInput = document.getElementById('photoUpload');
    
    if (!uploadZone || !fileInput) return;
    
    // Click to upload
    uploadZone.addEventListener('click', () => fileInput.click());
    
    // Drag and drop
    uploadZone.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.classList.add('dragover');
    });
    
    uploadZone.addEventListener('dragleave', function() {
        this.classList.remove('dragover');
    });
    
    uploadZone.addEventListener('drop', function(e) {
        e.preventDefault();
        this.classList.remove('dragover');
        
        const files = Array.from(e.dataTransfer.files);
        handleFiles(files);
    });
    
    // File input change
    fileInput.addEventListener('change', function() {
        const files = Array.from(this.files);
        handleFiles(files);
    });
}

function handleFiles(files) {
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    const remaining = maxPhotos - capturedPhotos.length;
    const filesToProcess = imageFiles.slice(0, remaining);
    
    filesToProcess.forEach(file => {
        const reader = new FileReader();
        reader.onload = function(e) {
            capturedPhotos.push(e.target.result);
            updatePhotoSlots();
            updateCaptureProgress();
            
            if (capturedPhotos.length >= maxPhotos) {
                document.getElementById('submitBtn').disabled = false;
                showCaptureComplete();
            }
        };
        reader.readAsDataURL(file);
    });
}

// ===== FORM SUBMISSION =====
function submitForm() {
    const submitBtn = document.getElementById('submitBtn');
    const originalText = submitBtn.innerHTML;
    
    // Show loading
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Registering...';
    submitBtn.disabled = true;
    
    // Collect form data
    const formData = {
        firstName: document.getElementById('firstName')?.value,
        lastName: document.getElementById('lastName')?.value,
        email: document.getElementById('email')?.value,
        phone: document.getElementById('phone')?.value,
        employeeId: document.getElementById('employeeId')?.value,
        department: document.getElementById('department')?.value,
        designation: document.getElementById('designation')?.value,
        joiningDate: document.getElementById('joiningDate')?.value,
        photos: capturedPhotos
    };
    
    console.log('Form Data:', formData);
    
    // Simulate API call
    setTimeout(() => {
        // Stop camera
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
        }
        
        // Show success modal
        document.getElementById('successModal')?.classList.add('show');
    }, 2000);
}

// Close modal on overlay click
document.querySelector('.modal-overlay')?.addEventListener('click', function() {
    this.closest('.modal').classList.remove('show');
});