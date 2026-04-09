// Firebase config
const firebaseConfig = {
  apiKey: "VOTRE_API_KEY",
  authDomain: "VOTRE_AUTH_DOMAIN",
  projectId: "VOTRE_PROJECT_ID",
  storageBucket: "VOTRE_STORAGE_BUCKET",
  messagingSenderId: "VOTRE_MSG_ID",
  appId: "VOTRE_APP_ID"
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// Vehicles
const vehicles = [
  {id:1,name:"Toyota Corolla",price:200000000,img:"car1.jpg"},
  {id:2,name:"BMW X5",price:450000000,img:"car2.jpg"},
  {id:3,name:"Mercedes GLE",price:500000000,img:"car3.jpg"}
];
const catalogueDiv = document.getElementById("catalogue");
vehicles.forEach(v=>{
  const card=document.createElement("div");
  card.className="card";
  card.innerHTML=`<img src="${v.img}" alt="${v.name}"><h3>${v.name}</h3><p>${v.price} GNF</p><button onclick="addToCart(${v.id})">Ajouter au panier</button>`;
  catalogueDiv.appendChild(card);
});

// Cart
let cart=[];
function addToCart(id){ const vehicle=vehicles.find(v=>v.id===id); cart.push(vehicle); alert(vehicle.name+" ajouté au panier"); updateCart(); }
function updateCart(){ const cartItems=document.getElementById("cartItems"); const cartTotal=document.getElementById("cartTotal"); cartItems.innerHTML=""; let total=0; cart.forEach(v=>{cartItems.innerHTML+=`<p>${v.name} - ${v.price} GNF</p>`; total+=v.price;}); cartTotal.innerText=total; }

// Modal open/close
document.getElementById("openCart").onclick=()=>document.getElementById("cartModal").style.display="flex";
document.getElementById("closeCart").onclick=()=>document.getElementById("cartModal").style.display="none";
document.getElementById("openProfile").onclick=()=>document.getElementById("profileModal").style.display="flex";
document.getElementById("closeProfile").onclick=()=>document.getElementById("profileModal").style.display="none";
document.getElementById("closeAuth").onclick=()=>document.getElementById("authModal").style.display="none";

// Auth modal switch
const loginDiv=document.getElementById("loginFormDiv");
const signupDiv=document.getElementById("signupFormDiv");
document.getElementById("showSignup").onclick=()=>{loginDiv.style.display="none";signupDiv.style.display="block";}
document.getElementById("showLogin").onclick=()=>{loginDiv.style.display="block";signupDiv.style.display="none";}

// Signup
document.getElementById("signupForm").onsubmit=function(e){
  e.preventDefault();
  const email=document.getElementById("signupInput").value;
  const pass=document.getElementById("signupPass").value;
  const first=document.getElementById("signupFirst").value;
  const last=document.getElementById("signupLast").value;
  const dob=document.getElementById("signupDOB").value;
  const phone=document.getElementById("signupPhone").value;
  if(pass.length<7){ alert("Mot de passe 7 caractères minimum"); return; }

  if(phone){
    window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container');
    auth.signInWithPhoneNumber(phone, window.recaptchaVerifier)
      .then(confirmationResult=>{
        let code=prompt("Entrer le code reçu par SMS:");
        return confirmationResult.confirm(code);
      }).then(userCredential=>{
        db.collection("users").doc(userCredential.user.uid).set({first,last,email,dob,phone});
        alert("Compte créé et vérifié !");
      }).catch(err=>alert(err.message));
  } else {
    auth.createUserWithEmailAndPassword(email,pass)
      .then(userCredential=>{
        const user=userCredential.user;
        user.sendEmailVerification();
        db.collection("users").doc(user.uid).set({first,last,email,dob});
        alert("Compte créé ! Vérifiez votre email.");
      }).catch(err=>alert(err.message));
  }
};

// Login
document.getElementById("loginForm").onsubmit=function(e){
  e.preventDefault();
  const email=document.getElementById("loginUser").value;
  const pass=document.getElementById("loginPass").value;
  auth.signInWithEmailAndPassword(email,pass)
    .then(userCredential=>{
      alert("Bienvenue "+userCredential.user.email);
      document.getElementById("authModal").style.display="none";
      showProfile(userCredential.user);
    }).catch(err=>alert(err.message));
};

// Show profile
function showProfile(user){
  db.collection("users").doc(user.uid).get().then(doc=>{
    if(doc.exists){
      document.getElementById("profileName").innerText=doc.data().first+" "+doc.data().last;
      document.getElementById("profileEmail").innerText=doc.data().email;
    }
  });
}

// Logout
document.getElementById("logoutBtn").onclick=()=>{ auth.signOut().then(()=>alert("Déconnecté")); }

// Orange Money Payment
document.getElementById("payBtn").onclick=()=>{
  alert("Paiement Orange Money simulé. À intégrer API réelle.");
}