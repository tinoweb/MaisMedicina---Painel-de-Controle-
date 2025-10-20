const admin = require("firebase-admin");

// Configuração do Firebase Admin SDK
const firebaseConfig = {
  apiKey: "AIzaSyC-rbGbbckRLOavCjg9t-cQK8oUk-K9338",
  authDomain: "maisbrasiltelemedicina-69285.firebaseapp.com",
  projectId: "maisbrasiltelemedicina-69285",
  storageBucket: "maisbrasiltelemedicina-69285.firebasestorage.app",
  messagingSenderId: "425942173209",
  appId: "1:425942173209:web:14bcc35573513539698c88",
  measurementId: "G-G4K7LG5PKD",
};

// Inicializar Firebase Admin
admin.initializeApp({
  credential: admin.credential.cert({
    projectId: firebaseConfig.projectId,
    clientEmail: "firebase-adminsdk-2qn3f@maisbrasiltelemedicina-69285.iam.gserviceaccount.com",
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  }),
  databaseURL: `https://${firebaseConfig.projectId}.firebaseio.com`,
});

const auth = admin.auth();
const db = admin.firestore();

async function createAdminUser(email, password) {
  try {
    console.log(`Criando usuário admin: ${email}`);

    // Criar usuário no Firebase Authentication
    const userRecord = await auth.createUser({
      email: email,
      password: password,
      emailVerified: false,
      disabled: false,
    });

    console.log(`✓ Usuário criado no Firebase Auth: ${userRecord.uid}`);

    // Adicionar usuário à coleção 'usuarios' no Firestore
    await db.collection("usuarios").doc(userRecord.uid).set({
      uid: userRecord.uid,
      email: email,
      tipo: "admin",
      nome: "Administrador",
      dataCriacao: new Date(),
      ativo: true,
    });

    console.log(`✓ Usuário adicionado ao Firestore com tipo 'admin'`);
    console.log(`\n✅ Admin criado com sucesso!`);
    console.log(`Email: ${email}`);
    console.log(`Senha: ${password}`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Erro ao criar usuário admin:", error.message);
    process.exit(1);
  }
}

// Executar
const email = process.argv[2] || "governocv@gmail.com";
const password = process.argv[3] || "governocv102";

createAdminUser(email, password);
