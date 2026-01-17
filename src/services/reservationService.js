import { 
  collection, 
  getDocs, 
  getDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc,
  query,
  where 
} from 'firebase/firestore';
import { db } from './firebaseConfig';

/**
 * Create a new reservation
 */
export const createReservation = async (reservationData) => {
  try {
    const docRef = await addDoc(collection(db, 'reservations'), {
      ...reservationData,
      status: 'pending',
      createdAt: new Date().toISOString()
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Get all reservations for a user
 */
export const getUserReservations = async (userId) => {
  try {
    const reservationsQuery = query(
      collection(db, 'reservations'),
      where('userId', '==', userId)
    );
    const reservationsSnapshot = await getDocs(reservationsQuery);
    const reservations = reservationsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    return { success: true, data: reservations };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Get all reservations (Admin only)
 */
export const getAllReservations = async () => {
  try {
    const reservationsCollection = collection(db, 'reservations');
    const reservationsSnapshot = await getDocs(reservationsCollection);
    const reservations = reservationsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    return { success: true, data: reservations };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Get reservation by ID
 */
export const getReservationById = async (reservationId) => {
  try {
    const reservationDoc = await getDoc(doc(db, 'reservations', reservationId));
    if (reservationDoc.exists()) {
      return { success: true, data: { id: reservationDoc.id, ...reservationDoc.data() } };
    }
    return { success: false, error: 'Reservation not found' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Update reservation status (Admin only)
 */
export const updateReservationStatus = async (reservationId, status) => {
  try {
    await updateDoc(doc(db, 'reservations', reservationId), {
      status: status
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Delete reservation
 */
export const deleteReservation = async (reservationId) => {
  try {
    await deleteDoc(doc(db, 'reservations', reservationId));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
