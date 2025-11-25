// home.js - Clean and working version

document.addEventListener("DOMContentLoaded", loadNewsSlides);

function loadNewsSlides() {
    fetch("/BARANGAY_MANAGEMENT_SYSTEM/backend/api/news/getNews.php")
        .then(res => res.json())
        .then(data => {
            if (data.status !== "success") return;

            const container = document.querySelector(".slides-container");
            const dots = document.querySelector(".slide-nav"); // <-- FIXED

            container.innerHTML = "";
            dots.innerHTML = "";

            data.news.forEach((item, index) => {
                const slide = document.createElement("div");
                slide.classList.add("slide");
                if (index === 0) slide.classList.add("active");
                slide.dataset.link = item.link ?? "#";

                slide.innerHTML = `
                    <img src="${item.image_path}" alt="">
                    <div class="slide-content">
                        <div class="slide-title">${item.title}</div>
                        <div class="slide-description">${item.description}</div>
                    </div>
                `;

                const dot = document.createElement("div");
                dot.classList.add("slide-dot");
                if (index === 0) dot.classList.add("active");
                dot.onclick = () => currentSlide(index);

                container.appendChild(slide);
                dots.appendChild(dot);
            });

            initializeSlideshow();
        });
}




document.addEventListener('DOMContentLoaded', function() {
    console.log('Website loaded successfully!');

    loadEventsOnHome();
    initializeTime();
    initializeNavigation();
    initializeTabs();
    initializeProfileModal();
    initializeIcons();
    initializeSlideshow();
    initializeCalendar();
    initializeLogoutModal();
    checkLoginStatus();

    // NEW — Load profile from backend
    loadUserProfile();
});


function initializeTime() {
    function updateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit', 
            second: '2-digit',
            hour12: true 
        });
        const timeElement = document.getElementById('current-time');
        if (timeElement) {
            timeElement.textContent = timeString;
        }
    }
    
    updateTime();
    setInterval(updateTime, 1000);
}

function initializeNavigation() {
    const homeLink = document.getElementById('home-link');
    const welcomeLink = document.getElementById('welcome-link');
    
    if (homeLink && welcomeLink) {
        homeLink.addEventListener('click', function(e) {
            e.preventDefault();
            showHomeContent();
        });
        
        welcomeLink.addEventListener('click', function(e) {
            e.preventDefault();
            showWelcomeContent();
        });
    }
}

function showHomeContent() {
    // Update navigation
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
    });
    document.getElementById('home-link').classList.add('active');
    
    // Show home content
    document.getElementById('welcome-page').style.display = 'none';
    document.getElementById('home-content').style.display = 'block';
    document.getElementById('events-announcements-section').style.display = 'block';
    document.getElementById('calendar-section').style.display = 'block';
}

function showWelcomeContent() {
    // Update navigation
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.classList.remove('active');
    });
    document.getElementById('welcome-link').classList.add('active');
    
    // Show welcome content
    document.getElementById('welcome-page').style.display = 'block';
    document.getElementById('home-content').style.display = 'none';
    document.getElementById('events-announcements-section').style.display = 'none';
    document.getElementById('calendar-section').style.display = 'none';
}

function initializeTabs() {
    const tabs = document.querySelectorAll('.tab');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Update active tab
            tabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            
            // Show corresponding content
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
                if (content.id === `${tabId}-tab`) {
                    content.classList.add('active');
                }
            });
        });
    });
}

function initializeProfileModal() {
    const profileModal = document.getElementById('profile-modal');
    const profileIcon = document.getElementById('profile-icon');
    const closeProfile = document.getElementById('close-profile');
    
    if (profileIcon && profileModal && closeProfile) {
        // Make sure modal is hidden initially
        profileModal.style.display = 'none';
        
        profileIcon.addEventListener('click', function() {
            profileModal.style.display = 'block';
        });
        
        closeProfile.addEventListener('click', function() {
            profileModal.style.display = 'none';
        });
        
        window.addEventListener('click', function(event) {
            if (event.target === profileModal) {
                profileModal.style.display = 'none';
            }
        });
    }
    
    // Initialize profile editing
    initializeProfileEditing();
}

// GLOBAL profile storage
let currentProfileData = {};


function initializeProfileEditing() {
    const profilePictureInput = document.getElementById('profile-picture-input');
    const profilePicture = document.getElementById('profile-picture');
    const previewImage = document.getElementById('preview-image');
    const profilePicturePreview = document.getElementById('profile-picture-preview');
    const editProfileBtn = document.getElementById('edit-profile');
    const saveProfileBtn = document.getElementById('save-profile');
    const cancelEditBtn = document.getElementById('cancel-edit');
    const removePictureBtn = document.getElementById('remove-picture-btn');
    

    
    let isEditing = false;
    let newProfilePicture = null;
    
    // Handle file selection
    if (profilePictureInput) {
        profilePictureInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                if (!file.type.match('image.*')) {
                    alert('Please select an image file (JPEG, PNG, GIF, etc.)');
                    return;
                }
                
                if (file.size > 5 * 1024 * 1024) {
                    alert('Please select an image smaller than 5MB');
                    return;
                }
                
                const reader = new FileReader();
                reader.onload = function(e) {
                    previewImage.src = e.target.result;
                    profilePicturePreview.style.display = 'block';
                    newProfilePicture = e.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
    }
    
    // Remove picture functionality
    if (removePictureBtn) {
        removePictureBtn.addEventListener('click', function() {
            const defaultAvatar = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=880&q=80';
            profilePicture.src = defaultAvatar;
            profilePicturePreview.style.display = 'none';
            newProfilePicture = null; // user wants to remove, let backend handle default
        });
    }
    
    // Edit profile functionality
    if (editProfileBtn) {
        editProfileBtn.addEventListener('click', function() {
            isEditing = true;
            
            document.querySelectorAll('.value').forEach(el => {
                el.style.display = 'none';
            });
            
            document.querySelectorAll('.edit-input').forEach(el => {
                el.style.display = 'block';
            });
            
            document.querySelector('.profile-picture-actions').style.display = 'flex';
            
            editProfileBtn.style.display = 'none';
            saveProfileBtn.style.display = 'block';
            cancelEditBtn.style.display = 'block';
        });
    }
    
    // Cancel edit functionality
    if (cancelEditBtn) {
        cancelEditBtn.addEventListener('click', function() {
            cancelEdit();
        });
    }
    
function cancelEdit() {
    isEditing = false;

    document.querySelectorAll('.value').forEach(el => el.style.display = 'block');
    document.querySelectorAll('.edit-input').forEach(el => el.style.display = 'none');

    document.querySelector('.profile-picture-actions').style.display = 'none';
    profilePicturePreview.style.display = 'none';

    // Reset with correct fields
    document.getElementById('edit-firstname').value = currentProfileData.firstname;
    document.getElementById('edit-lastname').value = currentProfileData.lastname;
    document.getElementById('edit-phone').value = currentProfileData.phone;
    document.getElementById('edit-dob').value = currentProfileData.dob_raw || "";
    document.getElementById('edit-address').value = currentProfileData.address;
    document.getElementById('edit-barangay').value = currentProfileData.barangay;
    document.getElementById('edit-occupation').value = currentProfileData.occupation;

    profilePicture.src = currentProfileData.picture;
    newProfilePicture = null;

    editProfileBtn.style.display = 'block';
    saveProfileBtn.style.display = 'none';
    cancelEditBtn.style.display = 'none';
}

    
// Save profile changes
if (saveProfileBtn) {
    saveProfileBtn.addEventListener('click', function () {

        saveProfileBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
        saveProfileBtn.disabled = true;

        setTimeout(async function () {

const updatedData = {
    firstname: document.getElementById('edit-firstname').value,
    lastname: document.getElementById('edit-lastname').value,
    phone: document.getElementById('edit-phone').value,
    dob: document.getElementById('edit-dob').value,
    address: document.getElementById('edit-address').value,
    barangay: document.getElementById('edit-barangay').value,
    occupation: document.getElementById('edit-occupation').value
};


            const result = await saveProfileToServer(updatedData, newProfilePicture);

            if (result.status === "success") {
                alert("Profile updated successfully!");
                cancelEdit();
            } else {
                alert("Error: " + result.message);
            }

            saveProfileBtn.innerHTML = 'Save Changes';
            saveProfileBtn.disabled = false;

        }, 1500);

    });
}

}

function initializeIcons() {
    document.querySelectorAll('.icon-item').forEach(icon => {
        icon.addEventListener('click', function() {
            const label = this.querySelector('.icon-label').textContent;
            
            switch(label) {
                case 'Events':
                    scrollToSection('events-announcements-section');
                    switchToTab('events');
                    break;
                case 'Announcements':
                    scrollToSection('events-announcements-section');
                    switchToTab('announcements');
                    break;
                case 'Calendar':
                case 'Gov\'t Hours':
                    scrollToSection('calendar-section');
                    break;
                case 'Profile':
                case 'Logout':
                    // Handled separately
                    break;
                default:
                    console.log(`Clicked: ${label}`);
            }
        });
    });
}

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

function switchToTab(tabName) {
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
        if (tab.getAttribute('data-tab') === tabName) {
            tab.classList.add('active');
        }
    });
    
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
        if (content.id === `${tabName}-tab`) {
            content.classList.add('active');
        }
    });
}

function initializeSlideshow() {
    let slideIndex = 0;
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.slide-dot');
    
    function showSlide(n) {
        slides.forEach(slide => slide.classList.remove('active'));
        dots.forEach(dot => dot.classList.remove('active'));
        
        if (slides[n]) slides[n].classList.add('active');
        if (dots[n]) dots[n].classList.add('active');
        
        slideIndex = n;
    }
    
    function changeSlide(n) {
        let newIndex = slideIndex + n;
        if (newIndex >= slides.length) newIndex = 0;
        if (newIndex < 0) newIndex = slides.length - 1;
        showSlide(newIndex);
    }
    
    // Make functions globally available for HTML onclick attributes
    window.changeSlide = changeSlide;
    window.currentSlide = showSlide;
    
    // Auto-advance slides
    setInterval(() => {
        changeSlide(1);
    }, 5000);
    
    // Add click functionality to slides
    document.querySelectorAll('.slide').forEach(slide => {
        slide.addEventListener('click', function() {
            const link = this.getAttribute('data-link');
            if (link) {
                window.open(link, '_blank');
            }
        });
    });
}

function initializeCalendar() {
    let currentDate = new Date();
    let currentMonth = currentDate.getMonth();
    let currentYear = currentDate.getFullYear();
    
    const monthYearElement = document.getElementById('calendar-month-year');
    const calendarDaysElement = document.getElementById('calendar-days');
    const prevMonthButton = document.getElementById('prev-month');
    const nextMonthButton = document.getElementById('next-month');
    
    const events = {
        '2023-6-25': ['Community Clean-up Drive'],
        '2023-7-1': ['Alabang Summer Festival'],
        '2023-7-2': ['Alabang Summer Festival'],
        '2023-7-15': ['Free Health Check-up']
    };
    
    function renderCalendar() {
        if (!calendarDaysElement || !monthYearElement) return;
        
        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        monthYearElement.textContent = `${monthNames[currentMonth]} ${currentYear}`;
        
        calendarDaysElement.innerHTML = '';
        
        const firstDay = new Date(currentYear, currentMonth, 1).getDay();
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        const daysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();
        
        // Previous month days
        for (let i = firstDay - 1; i >= 0; i--) {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day other-month';
            dayElement.innerHTML = `<div class="day-number">${daysInPrevMonth - i}</div>`;
            calendarDaysElement.appendChild(dayElement);
        }
        
        // Current month days
        const today = new Date();
        for (let i = 1; i <= daysInMonth; i++) {
            const dayElement = document.createElement('div');
            const dateKey = `${currentYear}-${currentMonth + 1}-${i}`;
            const hasEvent = events[dateKey];
            const isToday = today.getDate() === i && 
                           today.getMonth() === currentMonth && 
                           today.getFullYear() === currentYear;
            
            dayElement.className = `calendar-day ${isToday ? 'today' : ''}`;
            dayElement.innerHTML = `
                <div class="day-number">${i}</div>
                ${hasEvent ? '<div class="event-dot"><div class="event-indicator"></div></div>' : ''}
            `;
            calendarDaysElement.appendChild(dayElement);
        }
        
        // Next month days
        const totalCells = 42;
        const daysSoFar = firstDay + daysInMonth;
        const daysNextMonth = totalCells - daysSoFar;
        
        for (let i = 1; i <= daysNextMonth; i++) {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day other-month';
            dayElement.innerHTML = `<div class="day-number">${i}</div>`;
            calendarDaysElement.appendChild(dayElement);
        }
    }
    
    if (prevMonthButton && nextMonthButton) {
        prevMonthButton.addEventListener('click', () => {
            currentMonth--;
            if (currentMonth < 0) {
                currentMonth = 11;
                currentYear--;
            }
            renderCalendar();
        });
        
        nextMonthButton.addEventListener('click', () => {
            currentMonth++;
            if (currentMonth > 11) {
                currentMonth = 0;
                currentYear++;
            }
            renderCalendar();
        });
    }
    
    renderCalendar();
}

function initializeLogoutModal() {
    const logoutModal = document.getElementById('logout-modal');
    const logoutIcon = document.getElementById('logout-icon');
    const logoutCancel = document.getElementById('logout-cancel');
    const logoutConfirm = document.getElementById('logout-confirm');
    
    if (logoutIcon && logoutModal && logoutCancel && logoutConfirm) {
        logoutModal.style.display = 'none';
        
        logoutIcon.addEventListener('click', function(e) {
            e.preventDefault();
            logoutModal.style.display = 'block';
        });
        
        logoutCancel.addEventListener('click', function(e) {
            e.preventDefault();
            logoutModal.style.display = 'none';
        });
        
        logoutConfirm.addEventListener('click', function(e) {
            e.preventDefault();
            performLogout();
        });
        
        window.addEventListener('click', function(event) {
            if (event.target === logoutModal) {
                logoutModal.style.display = 'none';
            }
        });
    }
}

function performLogout() {
    sessionStorage.clear();
    window.location.href = 'login.html';
}


function checkLoginStatus() {
    const userId = sessionStorage.getItem('user_id');

    if (!userId) {
        window.location.href = '/BARANGAY_MANAGEMENT_SYSTEM/frontend/html/login.html';
    }
}

async function saveProfileToServer(updatedData, pictureBase64 = null) {
    const user_id = sessionStorage.getItem("user_id");
    const auth_token = sessionStorage.getItem("auth_token");

    if (!user_id || !auth_token) {
        alert("Session expired. Please login again.");
        window.location.href = "login.html";
        return;
    }

    const payload = {
        user_id,
        auth_token,
        firstname: updatedData.firstname,
        lastname: updatedData.lastname,
        phone: updatedData.phone,
        dob: updatedData.dob,
        address: updatedData.address,
        barangay: updatedData.barangay,
        occupation: updatedData.occupation
    };

    if (pictureBase64) {
        payload.picture_base64 = pictureBase64;
    }

    const response = await fetch(
        "http://localhost/BARANGAY_MANAGEMENT_SYSTEM/backend/api/users/update_profile.php",
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        }
    );

    return response.json();
}

async function loadUserProfile() {
    const user_id = sessionStorage.getItem("user_id");

    if (!user_id) {
        console.warn("NO USER ID FOUND—redirecting.");
        window.location.href = "/BARANGAY_MANAGEMENT_SYSTEM/frontend/html/login.html";
        return;
    }

    try {
        const response = await fetch(
            "http://localhost/BARANGAY_MANAGEMENT_SYSTEM/backend/api/users/get_profile.php",
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ user_id })
            }
        );

        const result = await response.json();

        if (result.status !== "success") {
            console.error("Error loading profile:", result.message);
            return;
        }

        const data = result.data;

        // Save to your existing variable so edit mode works
        currentProfileData = {
            firstname: data.firstname,
            lastname: data.lastname,
            email: data.email,
            phone: data.phone || "",
            dob: data.dob ? formatDateForDisplay(data.dob) : "",
            dob_raw: data.dob || "",
            address: data.address || "",
            barangay: data.barangay || "",
            occupation: data.occupation || "",
            accountType: data.user_type || "Resident",
            picture: data.picture_url 
                ? "http://localhost" + data.picture_url
                : "https://cdn-icons-png.flaticon.com/512/149/149071.png"
        };

        // Fill UI
        document.getElementById("profile-firstname").textContent = data.firstname;
        document.getElementById("profile-lastname").textContent = data.lastname;
        document.getElementById("profile-email").textContent = currentProfileData.email;
        document.getElementById("profile-phone").textContent = currentProfileData.phone;
        document.getElementById("profile-dob").textContent = currentProfileData.dob;
        document.getElementById("profile-address").textContent = currentProfileData.address;
        document.getElementById("profile-barangay").textContent = currentProfileData.barangay;
        document.getElementById("profile-occupation").textContent = currentProfileData.occupation;

        // Picture
        document.getElementById("profile-picture").src = currentProfileData.picture;

        // Fill edit fields
        document.getElementById("edit-firstname").value = currentProfileData.firstname;
        document.getElementById("edit-lastname").value = currentProfileData.lastname;
        document.getElementById("edit-phone").value = currentProfileData.phone;
        document.getElementById("edit-dob").value = data.dob || "";
        document.getElementById("edit-address").value = currentProfileData.address;
        document.getElementById("edit-barangay").value = currentProfileData.barangay;
        document.getElementById("edit-occupation").value = currentProfileData.occupation;

        console.log("PROFILE LOADED:", currentProfileData);

    } catch (err) {
        console.error("Profile load failed:", err);
    }
}




// =====================
// GLOBAL HELPER FUNCTIONS
// =====================

function formatDateForInput(dateString) {
    const months = {
        'January': '01', 'February': '02', 'March': '03', 'April': '04',
        'May': '05', 'June': '06', 'July': '07', 'August': '08',
        'September': '09', 'October': '10', 'November': '11', 'December': '12'
    };
    
    const parts = dateString.split(' ');
    if (parts.length === 3) {
        const month = months[parts[0]];
        const day = parts[1].replace(',', '');
        const year = parts[2];
        return `${year}-${month}-${day.padStart(2, '0')}`;
    }
    return '';
}

function formatDateForDisplay(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}


function loadEventsOnHome() {
    fetch("/BARANGAY_MANAGEMENT_SYSTEM/backend/api/events/getEvents.php")
        .then(res => res.json())
        .then(data => {
            if (data.status !== "success") return;
            const grid = document.querySelector(".events-grid");
            if (!grid) return;
            grid.innerHTML = "";

            if (!data.events || data.events.length === 0) {
                grid.innerHTML = '<div class="events-placeholder"><h4>No upcoming events</h4></div>';
                return;
            }

            data.events.forEach(ev => {
                const dateOptions = { year:"numeric", month:"long", day:"numeric" };
                const dateStr = new Date(ev.event_date).toLocaleDateString("en-US", dateOptions);
                const timeStr = ev.is_all_day == 1 ? "All Day" : (ev.event_time || "");

                const card = document.createElement("div");
                card.classList.add("event-card");
                card.innerHTML = `
                    <div class="event-date">${dateStr}${timeStr ? " | " + timeStr : ""}</div>
                    <div class="event-title">${ev.title}</div>
                    <div class="event-description">${ev.description}</div>
                `;
                grid.appendChild(card);
            });
        });
}
