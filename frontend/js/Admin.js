        // Admin Panel JavaScript
        document.addEventListener('DOMContentLoaded', function() {
            console.log('Admin panel loaded');
            
            // Initialize all functionality
            initializeNavigation();
            initializeTabs();
           // initializeForms();
            initializeImagePreviews();
            initializeAddButtons();
            initializeLogout();
            initializeEventAdmin();
            
            // Check admin login status
            checkAdminLogin();
        });

function checkAdminLogin() {
    const userType = sessionStorage.getItem('user_type');

    if (userType !== 'admin') {
        window.location.href = 'login.html';
        return;
    }

    // Show admin name (optional)
    const adminUserElement = document.getElementById('admin-username');
    const fullname = sessionStorage.getItem('fullname');
    if (adminUserElement) {
        adminUserElement.textContent = fullname || "Admin";
    }
}



function initializeNavigation() {
    const menuLinks = document.querySelectorAll('.admin-menu a');
    const tabContents = document.querySelectorAll('.tab-content');
    
    menuLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Allow external links
            if (href && href.includes('homepage.html')) {
                return;
            }
            
            e.preventDefault();

            const tabId = this.getAttribute('data-tab'); // <-- MUST BE HERE FIRST

            if (tabId === "users") loadUsers();
            if (tabId === "news") loadNewsSlides();

            // Remove active classes
            menuLinks.forEach(l => l.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            this.classList.add('active');
            
            if (tabId && document.getElementById(tabId)) {
                document.getElementById(tabId).classList.add('active');
            }
        });
    });
}



        function loadUsers() {
    fetch('../backend/api/users/getUsers.php')
        .then(res => res.json())
        .then(data => {
            const tbody = document.getElementById('users-table-body');
            tbody.innerHTML = '';

            data.forEach(user => {
                const row = document.createElement('tr');

                row.innerHTML = `
                    <td>${user.fullname}</td>
                    <td>${user.email}</td>
                    <td>${user.barangay || '-'}</td>
                    <td>${capitalize(user.user_type)}</td>
                    <td>
                        <span class="badge ${user.status === 'active' ? 'badge-success' : 'badge-warning'}">
                            ${capitalize(user.status)}
                        </span>
                    </td>
                    <td class="action-buttons">
                        <button class="action-btn btn-primary" data-id="${user.id}">Edit</button>
                        <button class="action-btn btn-warning" data-id="${user.id}">
                            ${user.status === 'active' ? 'Suspend' : 'Activate'}
                        </button>
                    </td>
                `;

                tbody.appendChild(row);
            });
        })
        .catch(err => console.error('Error loading users:', err));
}

 

function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}


        function initializeTabs() {
            // Sub-tab navigation
            const subTabs = document.querySelectorAll('.admin-tabs .tab');
            
            subTabs.forEach(tab => {
                tab.addEventListener('click', function() {
                    const parent = this.closest('.admin-content');
                    
                    if (!parent) return;
                    
                    // Remove active class from all sub-tabs and contents in this section
                    parent.querySelectorAll('.admin-tabs .tab').forEach(t => t.classList.remove('active'));
                    parent.querySelectorAll('.tab-content[id$="-form"]').forEach(c => c.classList.remove('active'));
                    
                    // Add active class to clicked sub-tab
                    this.classList.add('active');
                    
                    // Show corresponding content
                    const subTabId = this.getAttribute('data-subtab');
                    if (subTabId && document.getElementById(subTabId)) {
                        document.getElementById(subTabId).classList.add('active');
                    }
                });
            });
        }

        function initializeForms() {
            // Form submissions
            const forms = document.querySelectorAll('form');
            forms.forEach(form => {
                form.addEventListener('submit', function(e) {
                    e.preventDefault();
                    
                    // Show loading state
                    const submitBtn = this.querySelector('button[type="submit"]');
                    const originalText = submitBtn.innerHTML;
                    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
                    submitBtn.disabled = true;
                    
                    // Simulate API call
                    setTimeout(() => {
                        alert('Changes saved successfully!');
                        submitBtn.innerHTML = originalText;
                        submitBtn.disabled = false;
                    }, 1000);
                });
            });
        }

        function initializeImagePreviews() {
            // Image preview for file inputs
            const imageInputs = document.querySelectorAll('input[type="file"][accept="image/*"]');
            imageInputs.forEach(input => {
                input.addEventListener('change', function() {
                    const previewId = this.id + '-preview';
                    const preview = document.getElementById(previewId);
                    
                    if (this.files && this.files[0]) {
                        const reader = new FileReader();
                        
                        reader.onload = function(e) {
                            preview.src = e.target.result;
                            preview.style.display = 'block';
                        }
                        
                        reader.readAsDataURL(this.files[0]);
                    }
                });
            });
        }

function initializeAddButtons() {
    // =============== NEWS FORM SUBMIT ===============
    const newsForm = document.getElementById("news-slide-form");
    if (newsForm) {
        newsForm.addEventListener("submit", async (e) => {
            e.preventDefault();

            let fd = new FormData();
            fd.append("title", document.getElementById("news-title").value);
            fd.append("description", document.getElementById("news-description").value);
            fd.append("link", document.getElementById("news-link").value);

            const imgInput = document.getElementById("news-image");
            if (imgInput.files.length > 0) {
                fd.append("image", imgInput.files[0]);
            }

            fd.append("user_id", sessionStorage.getItem("user_id"));
            fd.append("auth_token", sessionStorage.getItem("auth_token"));

            let editId = newsForm.getAttribute("data-edit-id");
            let url = editId
                ? "/BARANGAY_MANAGEMENT_SYSTEM/backend/api/news/updateNews.php"
                : "/BARANGAY_MANAGEMENT_SYSTEM/backend/api/news/addNews.php";

            if (editId) fd.append("id", editId);

            const res = await fetch(url, { method: "POST", body: fd });
            const data = await res.json();

            if (data.status === "success") {
                alert(editId ? "News Updated!" : "News Added!");

                // Reset form
                newsForm.reset();
                newsForm.removeAttribute("data-edit-id");
                document.getElementById("news-image-preview").style.display = "none";

                loadNewsSlides();
            } else {
                alert(data.message);
            }
        });
    }

    // =============== ADD NEW NEWS BUTTON ===============
    const addNewsBtn = document.getElementById("add-news-slide");
    
    if (addNewsBtn) {
        addNewsBtn.addEventListener("click", () => {
            newsForm.reset();
            newsForm.removeAttribute("data-edit-id");
            document.getElementById("news-image-preview").style.display = "none";

            document.querySelector('[data-subtab="news-form"]').click();
        });
    }

    // =============== CANCEL NEWS BUTTON ===============
    const cancelNews = document.getElementById("cancel-news");
    if (cancelNews) {
        cancelNews.addEventListener("click", () => {
            newsForm.reset();
            document.getElementById("news-image-preview").style.display = "none";
        });
    }
}



        function initializeLogout() {
            const logoutBtn = document.getElementById('admin-logout');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', function(e) {
                    e.preventDefault();
                    if (confirm('Are you sure you want to log out?')) {
                        sessionStorage.clear();
                        window.location.href = 'login.html';
                    }
                });
            }
        }
  

async function loadNewsSlides() {
    const res = await fetch("/BARANGAY_MANAGEMENT_SYSTEM/backend/api/news/getNews.php");
    const data = await res.json();

    const tbody = document.getElementById("news-table-body");
    tbody.innerHTML = "";

    if (!data.news || data.news.length === 0) {
        tbody.innerHTML = "<tr><td colspan='5'>No slides found.</td></tr>";
        return;
    }

    data.news.forEach(n => {
        tbody.innerHTML += `
        <tr>
            <td><img src="${n.image_path}" style="width:80px; height:60px; object-fit:cover;"></td>
            <td>${n.title}</td>
            <td>${n.description}</td>
            <td>${n.link ?? ""}</td>
            <td class="action-buttons">
                <button class="action-btn btn-primary" onclick="editNews(${n.id})">Edit</button>
                <button class="action-btn btn-danger" onclick="deleteNews(${n.id})">Delete</button>
            </td>
        </tr>`;
    });
}


function editNews(id) {
    fetch("/BARANGAY_MANAGEMENT_SYSTEM/backend/api/news/getNews.php")
        .then(res => res.json())
        .then(data => {
            const slide = data.news.find(n => n.id == id);

            document.getElementById("news-title").value = slide.title;
            document.getElementById("news-description").value = slide.description;
            document.getElementById("news-link").value = slide.link;
            document.getElementById("news-image-preview").src = slide.image_path;
            document.getElementById("news-image-preview").style.display = "block";

            document.getElementById("news-slide-form").setAttribute("data-edit-id", id);

            document.querySelector('[data-subtab="news-form"]').click();
        });
}




function editNews(id) {
    fetch("/BARANGAY_MANAGEMENT_SYSTEM/backend/api/news/getNews.php")
        .then(res => res.json())
        .then(data => {
            const slide = data.news.find(n => n.id == id);

            document.getElementById("news-title").value = slide.title;
            document.getElementById("news-description").value = slide.description;
            document.getElementById("news-link").value = slide.link;
            document.getElementById("news-image-preview").src = slide.image_path;
            document.getElementById("news-image-preview").style.display = "block";

            document.getElementById("news-slide-form").setAttribute("data-edit-id", id);

            document.querySelector('[data-subtab="news-form"]').click();
        });
}


async function deleteNews(id) {
    if (!confirm("Delete this slide?")) return;

    let fd = new FormData();
    fd.append("id", id);
    fd.append("user_id", sessionStorage.getItem("user_id"));
    fd.append("auth_token", sessionStorage.getItem("auth_token"));

    const res = await fetch("/BARANGAY_MANAGEMENT_SYSTEM/backend/api/news/deleteNews.php", {
        method: "POST",
        body: fd
    });

    const data = await res.json();

    if (data.status === "success") {
        loadNewsSlides();
    } else {
        alert(data.message);
    }
}



function initializeEventAdmin() {
    loadEventsAdmin();

    const form = document.getElementById("eventForm");
    const cancelBtn = document.getElementById("cancelEventBtn");

    form.addEventListener("submit", saveEvent);
    cancelBtn.addEventListener("click", () => {
        form.reset();
        form.style.display = "none";
    });

    document.getElementById("add-event").addEventListener("click", () => {
        form.reset();
        form.style.display = "block";
        document.getElementById("event_id").value = "";
    });
}

function saveEvent(e) {
    e.preventDefault();

    const fd = new FormData();

    fd.append("user_id", sessionStorage.getItem("user_id"));
    fd.append("auth_token", sessionStorage.getItem("auth_token"));

    fd.append("id", document.getElementById("event_id").value);
    fd.append("event_date", document.getElementById("event_date").value);
    fd.append("event_time", document.getElementById("event_time").value);
    fd.append("is_all_day", document.getElementById("is_all_day").value);
    fd.append("title", document.getElementById("title").value);
    fd.append("description", document.getElementById("description").value);
    fd.append("location", document.getElementById("location").value);
    fd.append("status", document.getElementById("status").value);

    const isEdit = fd.get("id") !== "";
    const url = isEdit
        ? "/BARANGAY_MANAGEMENT_SYSTEM/backend/api/events/updateEvent.php"
        : "/BARANGAY_MANAGEMENT_SYSTEM/backend/api/events/addEvent.php";

    fetch(url, { method: "POST", body: fd })
        .then(res => res.json())
        .then(resp => {
            alert(resp.message);
            loadEventsAdmin();
            document.getElementById("eventForm").style.display = "none";
        });
}

function loadEventsAdmin() {
    fetch("/BARANGAY_MANAGEMENT_SYSTEM/backend/api/events/getEvents.php")
        .then(res => res.json())
        .then(data => {
            const tbody = document.getElementById("events-table-body");
            tbody.innerHTML = "";

            if (!data.events || data.events.length === 0) {
                tbody.innerHTML = "<tr><td colspan='4'>No events found</td></tr>";
                return;
            }

            data.events.forEach(ev => {
                tbody.innerHTML += `
                    <tr>
                        <td>${ev.event_date} ${ev.event_time ?? ''}</td>
                        <td>${ev.title}</td>
                        <td>${ev.description}</td>
                        <td class="action-buttons">
                            <button class="action-btn btn-primary" onclick="editEvent(${ev.id})">Edit</button>
                            <button class="action-btn btn-danger" onclick="deleteEvent(${ev.id})">Delete</button>
                        </td>
                    </tr>
                `;
            });
        });
}

function editEvent(id) {
    fetch("/BARANGAY_MANAGEMENT_SYSTEM/backend/api/events/getEvents.php?show=all")
        .then(res => res.json())
        .then(data => {
            const ev = data.events.find(e => e.id == id);

            document.getElementById("eventForm").style.display = "block";

            document.getElementById("event_id").value = ev.id;
            document.getElementById("event_date").value = ev.event_date;
            document.getElementById("event_time").value = ev.event_time;
            document.getElementById("is_all_day").value = ev.is_all_day;
            document.getElementById("title").value = ev.title;
            document.getElementById("description").value = ev.description;
            document.getElementById("location").value = ev.location;
            document.getElementById("status").value = ev.status;
        });
}

function deleteEvent(id) {
    if (!confirm("Delete event?")) return;

    const fd = new FormData();
    fd.append("id", id);
    fd.append("user_id", sessionStorage.getItem("user_id"));
    fd.append("auth_token", sessionStorage.getItem("auth_token"));

    fetch("/BARANGAY_MANAGEMENT_SYSTEM/backend/api/events/deleteEvent.php", {
        method: "POST",
        body: fd
    })
        .then(res => res.json())
        .then(resp => {
            alert("Event deleted!");
            loadEventsAdmin();
        });
}
