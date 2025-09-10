import { auth, db } from './firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { ref, get, update } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js";

document.addEventListener('DOMContentLoaded', () => {
    const adminContent = document.getElementById('admin-dashboard-content');
    const authStatusMessage = document.getElementById('auth-status-message');
    const studentsListContainer = document.getElementById('unapproved-students-list');
    const searchForm = document.getElementById('search-form');
    const searchResultsContainer = document.getElementById('search-results-container');

    const ADMIN_EMAIL = 'chipimizere@gmail.com';

    onAuthStateChanged(auth, (user) => {
        if (user && user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
            adminContent.style.display = 'block';
            authStatusMessage.style.display = 'none';
            loadUnapprovedStudents();
        } else if (user) {
            authStatusMessage.innerHTML = '<p>You are not authorized to view this page.</p>';
            adminContent.style.display = 'none';
        } else {
            authStatusMessage.innerHTML = '<p>Please log in as an administrator. Redirecting...</p>';
            adminContent.style.display = 'none';
            setTimeout(() => { window.location.href = 'portal.html'; }, 3000);
        }
    });

    function loadUnapprovedStudents() {
        const usersRef = ref(db, 'users');
        get(usersRef).then((snapshot) => {
            studentsListContainer.innerHTML = '';
            if (snapshot.exists()) {
                const users = snapshot.val();
                let hasUnapprovedUsers = false;
                for (const uid in users) {
                    const userData = users[uid];
                    // **FIX:** Only show users who are not approved AND not rejected.
                    if (userData.isApproved !== true && userData.applicationStatus !== 'rejected') {
                        hasUnapprovedUsers = true;
                        const studentElement = createStudentListItem(uid, userData);
                        studentsListContainer.appendChild(studentElement);
                    }
                }
                if (!hasUnapprovedUsers) {
                    studentsListContainer.innerHTML = '<li>No students are currently pending approval.</li>';
                }
            } else {
                studentsListContainer.innerHTML = '<li>No user data found.</li>';
            }
        }).catch((error) => {
            console.error("Error loading students:", error);
            studentsListContainer.innerHTML = `<li>Error: ${error.message}</li>`;
        });
    }

    function createStudentListItem(uid, userData) {
        const listItem = document.createElement('li');
        listItem.className = 'student-item';
        const profilePic = userData.profilePictureURL ? `<img src="${userData.profilePictureURL}" alt="Profile" style="width:50px;height:50px;border-radius:50%;">` : `<div style="width:50px;height:50px;background:#ccc;border-radius:50%;"></div>`;
        listItem.innerHTML = `
            <div class="student-info">
                ${profilePic}
                <div>
                    <strong>Name:</strong> ${userData.displayName || 'N/A'}<br>
                    <strong>Email:</strong> ${userData.email || 'N/A'}<br>
                    <strong>Program:</strong> ${userData.programOfInterest || 'N/A'}
                </div>
            </div>
            <div class="admin-actions">
                <button class="approve-btn" data-uid="${uid}">Approve</button>
                <button class="reject-btn" data-uid="${uid}">Reject</button>
            </div>`;
        
        if (listItem.querySelector('.approve-btn')) {
            listItem.querySelector('.approve-btn').addEventListener('click', () => approveStudent(uid));
        }
        if (listItem.querySelector('.reject-btn')) {
            listItem.querySelector('.reject-btn').addEventListener('click', () => rejectStudent(uid));
        }
        return listItem;
    }

    function approveStudent(uid) {
        const userRef = ref(db, `users/${uid}`);
        update(userRef, { isApproved: true, applicationStatus: 'approved' })
            .then(() => {
                alert('User approved successfully.');
                loadUnapprovedStudents();
                // Clear search results if any
                if(searchResultsContainer) searchResultsContainer.innerHTML = '';
                if(searchForm) searchForm.reset();
            }).catch((error) => alert(`Error approving student: ${error.message}`));
    }

    function rejectStudent(uid) {
        const reason = prompt("Please provide a reason for rejection:", "Application fee not detected. Please contact support.");
        if (reason) {
            const userRef = ref(db, `users/${uid}`);
            update(userRef, { isApproved: false, applicationStatus: 'rejected', rejectionReason: reason })
                .then(() => {
                    alert('User has been rejected.');
                    loadUnapprovedStudents();
                }).catch((error) => alert(`Error rejecting student: ${error.message}`));
        }
    }
    
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const searchEmail = document.getElementById('search-email').value.trim().toLowerCase();
        if (!searchEmail) return;
        
        searchResultsContainer.innerHTML = '<p>Searching...</p>';
        const usersRef = ref(db, 'users');
        get(usersRef).then((snapshot) => {
            let foundUser = null;
            let foundUid = null;
            if (snapshot.exists()) {
                const users = snapshot.val();
                for (const uid in users) {
                    const userData = users[uid];
                    // **FIX:** Broadened search to find any non-approved user by email.
                    if (userData.email && userData.email.toLowerCase() === searchEmail && userData.isApproved !== true) {
                        foundUser = userData;
                        foundUid = uid;
                        break;
                    }
                }
            }
            if (foundUser) {
                searchResultsContainer.innerHTML = '';
                const studentElement = createStudentListItem(foundUid, foundUser);
                // Only show the approve button for a rejected user, not another reject button.
                const rejectBtn = studentElement.querySelector('.reject-btn');
                if (rejectBtn) rejectBtn.remove();
                searchResultsContainer.appendChild(studentElement);
            } else {
                searchResultsContainer.innerHTML = '<p>No non-approved applicant found with that email.</p>';
            }
        }).catch(error => {
            searchResultsContainer.innerHTML = `<p style="color:red;">Error: ${error.message}</p>`;
        });
    });
});