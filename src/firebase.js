import { initializeApp } from 'firebase/app'
import { getFirestore, doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore'
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth'

// 在 Firebase 控制台 → 项目设置 → 你的 Web 应用 → SDK 配置 里复制 firebaseConfig 粘贴到这里。
// 未填时站点仍可用，但无法读写云端数据（管理员也无法登录）。
export const firebaseConfig = {
  apiKey: "AIzaSyAwVihULQz1NYKgwUBEJg8YPri4Q0LlsVA",
  authDomain: "router-46f57.firebaseapp.com",
  projectId: "router-46f57",
  storageBucket: "router-46f57.firebasestorage.app",
  messagingSenderId: "23869383151",
  appId: "1:23869383151:web:c738e4cfcff4a29805161a"
}

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey)

export const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null
export const db = isFirebaseConfigured ? getFirestore(app) : null
export const auth = isFirebaseConfigured ? getAuth(app) : null

const CONFIG_COLLECTION = 'config'
const CONFIG_DOC = 'main'

function configRef() {
  return doc(db, CONFIG_COLLECTION, CONFIG_DOC)
}

export async function fetchConfig() {
  const snap = await getDoc(configRef())
  return snap.exists() ? snap.data() : { ip: '', items: [] }
}

export function subscribeConfig(callback) {
  return onSnapshot(configRef(), (snap) => {
    callback(snap.exists() ? snap.data() : { ip: '', items: [] })
  })
}

export async function saveConfig(data) {
  await setDoc(configRef(), data)
}

export async function googleLogin() {
  const provider = new GoogleAuthProvider()
  await signInWithPopup(auth, provider)
}

export function watchAuth(callback) {
  if (!auth) return () => {}
  return onAuthStateChanged(auth, callback)
}

export function logout() {
  return signOut(auth)
}
