import { auth, db, storage } from './firebase-config.js';
import { onAuthStateChanged, signOut, signInWithEmailAndPassword, createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { ref as dbRef, set, onValue } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-database.js";
import { ref as storageRef, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-storage.js";

document.addEventListener('DOMContentLoaded', () => {
    const authSection = document.getElementById('auth-section');
    const portalContainer = document.querySelector('.portal-container');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const logoutButton = document.getElementById('logout-button');

    onAuthStateChanged(auth, (user) => {
        if (user) {
            authSection.style.display = 'none';
            portalContainer.style.display = 'flex';

            const adminNavLink = document.getElementById('admin-nav-link');
            if (adminNavLink) {
                if (user.email.toLowerCase() === 'chipimizere@gmail.com') {
                    adminNavLink.style.display = 'list-item';
                } else {
                    adminNavLink.style.display = 'none';
                }
            }

            const userDbRef = dbRef(db, 'users/' + user.uid);
            onValue(userDbRef, (snapshot) => {
                const userData = snapshot.val();
                if (userData) {
                    // Update common UI elements
                    const userNameEl = document.getElementById('user-name');
                    const userEmailEl = document.getElementById('user-email');
                    const profilePictureEl = document.getElementById('profile-picture');
                    if(userNameEl) userNameEl.textContent = userData.displayName || 'N/A';
                    if(userEmailEl) userEmailEl.textContent = userData.email || 'N/A';
                    if(profilePictureEl) profilePictureEl.src = userData.profilePictureURL || '#';
                    
                    const requestAccessSection = document.getElementById('request-access-section');
                    const featureGrid = document.querySelector('.feature-grid');
                    const smartLearningCard = document.getElementById('smart-learning-card');
                    
                    // **FIX:** Changed to a more flexible check (== instead of ===) to handle data type issues
                    // and ensure the smart learning card is explicitly shown.
                    if (userData.isApproved == true) { 
                        if(featureGrid) featureGrid.style.display = 'grid';
                        if(smartLearningCard) smartLearningCard.style.display = 'flex';
                        if(requestAccessSection) requestAccessSection.style.display = 'none';
                    } else if (userData.applicationStatus === 'rejected') {
                        if(featureGrid) featureGrid.style.display = 'none';
                        if(requestAccessSection) {
                            requestAccessSection.style.display = 'block';
                            requestAccessSection.innerHTML = `
                                <div class="rejection-notice" style="padding: 20px; background-color: #fff3cd; border-left: 5px solid #ffc107; color: #664d03; border-radius: 8px;">
                                    <h3 style="margin-top:0;">Application Status: Action Required</h3>
                                    <p>We regret to inform you that there was an issue with your application. Please see the reason below:</p>
                                    <p><strong>Reason:</strong> ${userData.rejectionReason || 'No reason provided.'}</p>
                                    <p>After resolving the issue, you may need to re-apply. Please contact support for assistance.</p>
                                </div>`;
                        }
                    } else {
                        // User is pending approval
                        if(featureGrid) featureGrid.style.display = 'none';
                        if(requestAccessSection) requestAccessSection.style.display = 'block';
                    }
                }
            });

            if(logoutButton) logoutButton.addEventListener('click', () => {
                signOut(auth).catch((error) => console.error('Logout error:', error));
            });
        } else {
            authSection.style.display = 'block';
            portalContainer.style.display = 'none';
        }
    });

    if(loginForm) loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = loginForm['login-email'].value;
        const password = loginForm['login-password'].value;
        signInWithEmailAndPassword(auth, email, password)
            .catch((error) => alert(error.message));
    });

    if(signupForm) signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = signupForm['signup-name'].value;
        const email = signupForm['signup-email'].value;
        const password = signupForm['signup-password'].value;
        const age = signupForm['signup-age'].value;
        const program = signupForm['signup-program'].value;
        const profilePictureFile = signupForm['signup-profile-picture'].files[0];

        createUserWithEmailAndPassword(auth, email, password)
            .then(userCredential => {
                const user = userCredential.user;
                if (profilePictureFile) {
                    const pictureRef = storageRef(storage, `profile_pictures/${user.uid}`);
                    uploadBytes(pictureRef, profilePictureFile)
                        .then(snapshot => getDownloadURL(snapshot.ref))
                        .then(url => saveUserData(user, name, email, age, program, url))
                        .catch(err => {
                            console.error("Error uploading picture:", err);
                            saveUserData(user, name, email, age, program, '');
                        });
                } else {
                    saveUserData(user, name, email, age, program, '');
                }
            }).catch(err => alert(err.message));
    });

    function saveUserData(user, name, email, age, programOfInterest, profilePictureURL) {
        set(dbRef(db, 'users/' + user.uid), {
            displayName: name,
            email: email,
            role: 'student',
            age: age,
            programOfInterest: programOfInterest,
            profilePictureURL: profilePictureURL,
            isApproved: false,
            applicationStatus: 'pending'
        }).catch((error) => console.error("Error saving user data:", error));
    }
});