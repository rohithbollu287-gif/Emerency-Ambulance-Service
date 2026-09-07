import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  collection,
  onSnapshot,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { EmergencyRequest, AuthUser, AmbulanceStatus } from './types';

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// CRITICAL: The app requires firebaseConfig.firestoreDatabaseId
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Error handling conforming strictly to the Firebase Integration Skill
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Health Check validation required by skill
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log('Firebase Firestore connection verified.');
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    // Offline / unseeded is expected for fresh test doc
    return false;
  }
}

// Initial connection test
testConnection();

// Google Sign-In with Popup
export async function signInWithGoogle(): Promise<AuthUser> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const fbUser = result.user;

    const isAdmin =
      fbUser.email === 'rohithbollu287@gmail.com' ||
      fbUser.email?.toLowerCase().includes('admin');

    const authUser: AuthUser = {
      id: fbUser.uid,
      name: fbUser.displayName || 'EMS Operator',
      emailOrPhone: fbUser.email || fbUser.phoneNumber || 'google-auth@user.com',
      role: isAdmin ? 'admin' : 'user',
      gender: 'Male',
      age: 34,
      bloodGroup: 'O+',
      diseases: ['Blood Sugar (Type 2 Diabetes)', 'Hypertension'],
      allergies: ['Penicillin'],
      emergencyContact: {
        name: 'Priya Bollu',
        relation: 'Spouse',
        phone: '+91 98244 11000',
      },
      avatar:
        fbUser.photoURL ||
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      lastLogin: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      badgeId: isAdmin ? 'DISPATCH-CAD-911' : undefined,
      hospitalAffiliation: isAdmin
        ? 'Metro Central Triage Control - Sector 4'
        : undefined,
    };

    // Attempt to persist profile to Firestore
    try {
      await saveUserProfileToFirestore(authUser);
    } catch (saveErr) {
      console.warn('Could not save user profile to Firestore:', saveErr);
    }

    return authUser;
  } catch (error) {
    console.error('Google Sign-in failed:', error);
    throw error;
  }
}

export async function logOutFirebase(): Promise<void> {
  await firebaseSignOut(auth);
}

// Firestore User Profiles
export async function saveUserProfileToFirestore(user: AuthUser): Promise<void> {
  const path = `users/${user.id}`;
  try {
    await setDoc(
      doc(db, 'users', user.id),
      {
        name: user.name,
        email: user.emailOrPhone,
        role: user.role,
        gender: user.gender || 'Male',
        age: user.age || 30,
        bloodGroup: user.bloodGroup || 'O+',
        diseases: user.diseases || [],
        allergies: user.allergies || [],
        emergencyContact: user.emergencyContact || null,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getUserProfileFromFirestore(
  userId: string
): Promise<Partial<AuthUser> | null> {
  const path = `users/${userId}`;
  try {
    const snap = await getDoc(doc(db, 'users', userId));
    if (snap.exists()) {
      return snap.data() as Partial<AuthUser>;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

// Emergency Requests Real-Time Firestore Sync
export function subscribeToEmergencyRequests(
  onUpdate: (requests: EmergencyRequest[]) => void,
  fallbackRequests: EmergencyRequest[]
): () => void {
  const path = 'emergency_requests';
  try {
    const q = query(collection(db, path), limit(50));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          onUpdate(fallbackRequests);
          return;
        }
        const list: EmergencyRequest[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          list.push({
            id: docSnap.id,
            title: data.title || 'Medical Emergency',
            patientName: data.patientName || 'Unknown Patient',
            callbackNumber: data.callbackNumber || data.callerPhone || '+91 98765 43210',
            emergencyType: data.emergencyType || 'other',
            age: data.age || '30',
            gender: data.gender || 'Male',
            bloodGroup: data.bloodGroup || 'O+',
            location: data.location || 'Location Pending',
            coordinates: data.coordinates,
            waitTime: data.waitTime || '05:00',
            status: data.status || 'critical',
            ambulanceStatus: data.ambulanceStatus || 'requested',
            priorityLevel: data.priorityLevel || 1,
            timestamp: data.timestamp || 'Just now',
            assignedUnit: data.assignedUnit,
            callerPhone: data.callerPhone,
            callerName: data.callerName,
            userId: data.userId,
          });
        });
        onUpdate(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsubscribe;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return () => {};
  }
}

// Create new emergency incident in Firestore
export async function createEmergencyRequestInFirestore(
  req: EmergencyRequest
): Promise<void> {
  const path = `emergency_requests/${req.id}`;
  try {
    await setDoc(doc(db, 'emergency_requests', req.id), {
      title: req.title,
      patientName: req.patientName,
      callbackNumber: req.callbackNumber || '+91 98765 43210',
      emergencyType: req.emergencyType || 'other',
      age: req.age?.toString() || '30',
      gender: req.gender || 'Male',
      bloodGroup: req.bloodGroup || 'O+',
      location: req.location,
      coordinates: req.coordinates || null,
      waitTime: req.waitTime,
      status: req.status,
      ambulanceStatus: req.ambulanceStatus || 'requested',
      priorityLevel: req.priorityLevel,
      timestamp: req.timestamp,
      assignedUnit: req.assignedUnit || null,
      callerPhone: req.callerPhone || null,
      callerName: req.callerName || null,
      userId: req.userId || auth.currentUser?.uid || 'guest-user',
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// Update Ambulance Status in Firestore
export async function updateAmbulanceStatusInFirestore(
  requestId: string,
  newStatus: AmbulanceStatus,
  assignedUnit?: string
): Promise<void> {
  const path = `emergency_requests/${requestId}`;
  try {
    const updatePayload: Record<string, any> = {
      ambulanceStatus: newStatus,
    };
    if (assignedUnit) {
      updatePayload.assignedUnit = assignedUnit;
    }
    await updateDoc(doc(db, 'emergency_requests', requestId), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Update Location and GPS Coordinates in Firestore
export async function updateEmergencyRequestLocationInFirestore(
  requestId: string,
  location: string,
  coordinates?: any
): Promise<void> {
  const path = `emergency_requests/${requestId}`;
  try {
    const updatePayload: Record<string, any> = {
      location,
      coordinates: coordinates || null,
      updatedAt: new Date().toISOString(),
    };
    await updateDoc(doc(db, 'emergency_requests', requestId), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
