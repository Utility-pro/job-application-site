// Import Firebase SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";


//  web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAyE_55VG32A_8YTPeoYI59vR6jTDNmI40",
    authDomain: "job-portal-9dace.firebaseapp.com",
    projectId: "job-portal-9dace",
    storageBucket: "job-portal-9dace.firebasestorage.app",
    messagingSenderId: "283575506740",
    appId: "1:283575506740:web:d3d4cc3133b3f3d3faf761"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Export Firebase services for use in other scripts
export { auth, db };