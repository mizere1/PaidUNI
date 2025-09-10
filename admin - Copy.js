import { auth, db } from './firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { ref, get, update, query, orderByChild, equalTo } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js";

document.addEventListener('DOMContentLoaded', () => {
    const adminContent = document.getElementById('admin-dashboard-content');
    const authStatusMessage = document.getElementById('auth-status-message');
    const studentsListContainer = document.getElementById('unapproved-students-list');

    const ADMIN_EMAIL = 'chipimizere@gmail.com';

    onAuthStateChanged(auth, (user) => {
        if (user) {
            if (user.email === ADMIN_EMAIL) {
                // User is the admin, show the dashboard
                authStatusMessage.style.display = 'none';
                adminContent.style.display = 'block';
                loadUnapprovedStudents();
            } else {
                // User is logged in but not the admin
                authStatusMessage.innerHTML = '<p>You are not authorized to view this page.</p>';
                authStatusMessage.style.display = 'block';
                adminContent.style.display = 'none';
            }
        } else {
            // No user is signed in
            authStatusMessage.innerHTML = '<p>Please log in as an administrator. Redirecting to login...</p>';
            authStatusMessage.style.display = 'block';
            adminContent.style.display = 'none';
            
            setTimeout(() => {
                window.location.href = 'portal.html';
            }, 3000);
        }
    });

    function loadUnapprovedStudents() {
        const usersRef = ref(db, 'users');
        
        get(usersRef).then((snapshot) => {
            if (snapshot.exists()) {
                studentsListContainer.innerHTML = ''; // Clear current list
                const users = snapshot.val();
                let hasUnapprovedUsers = false;

                for (const uid in users) {
                    const userData = users[uid];
                    if (!userData.isApproved) {
                        hasUnapprovedUsers = true;
                        const studentElement = createStudentListItem(uid, userData);
                        studentsListContainer.appendChild(studentElement);
                    }
                }

                if (!hasUnapprovedUsers) {
                    studentsListContainer.innerHTML = '<li>No students are currently pending approval.</li>';
                }

            } else {
                studentsListContainer.innerHTML = '<li>No user data found in the database.</li>';
            }
        }).catch((error) => {
            console.error("Admin: CRITICAL ERROR loading users:", error);
            studentsListContainer.innerHTML = `<li style="color: red; font-weight: bold;">Error loading students: ${error.message}</li>`;
        });
    }

    function createStudentListItem(uid, userData) {
        const listItem = document.createElement('li');
        listItem.className = 'student-item';
        
        const profilePic = userData.profilePictureURL ? `<img src="${userData.profilePictureURL}" alt="Profile Picture" style="width: 50px; height: 50px; border-radius: 50%;">` : '<div style="width: 50px; height: 50px; background: #ccc; border-radius: 50%;"></div>';

        listItem.innerHTML = `
            <div class="student-info">
                ${profilePic}
                <div>
                    <strong>Name:</strong> ${userData.displayName || 'N/A'}<br>
                    <strong>Email:</strong> ${userData.email || 'N/A'}<br>
                    <strong>Program:</strong> ${userData.programOfInterest || 'N/A'}
                </div>
            </div>
            <button class="approve-btn" data-uid="${uid}">Approve</button>
        `;

        listItem.querySelector('.approve-btn').addEventListener('click', () => {
            approveStudent(uid);
        });

        return listItem;
    }

    function approveStudent(uid) {
        const userRef = ref(db, `users/${uid}`);
        update(userRef, { isApproved: true })
            .then(() => {
                alert(`User ${uid} has been approved.`);
                // Refresh the list to remove the now-approved student
                loadUnapprovedStudents();
            })
            .catch((error) => {
                console.error("Error approving student:", error);
                alert('Failed to approve student.');
            });
    }
});
