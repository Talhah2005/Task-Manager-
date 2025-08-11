import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDTFBDajiMqCuvNmaPcUpHl-P8sFsDiEkU",
  authDomain: "firsttauthentication.firebaseapp.com",
  projectId: "firsttauthentication",
  storageBucket: "firsttauthentication.firebasestorage.app",
  messagingSenderId: "791585781184",
  appId: "1:791585781184:web:30c17570590cbc5e900425"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
export { auth, db };
