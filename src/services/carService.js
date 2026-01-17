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
 * Get all cars
 */
export const getAllCars = async () => {
  try {
    const carsCollection = collection(db, 'cars');
    const carsSnapshot = await getDocs(carsCollection);
    const cars = carsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    return { success: true, data: cars };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Get available cars only
 */
export const getAvailableCars = async () => {
  try {
    const carsQuery = query(
      collection(db, 'cars'),
      where('status', '==', 'available')
    );
    const carsSnapshot = await getDocs(carsQuery);
    const cars = carsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    return { success: true, data: cars };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Get car by ID
 */
export const getCarById = async (carId) => {
  try {
    const carDoc = await getDoc(doc(db, 'cars', carId));
    if (carDoc.exists()) {
      return { success: true, data: { id: carDoc.id, ...carDoc.data() } };
    }
    return { success: false, error: 'Car not found' };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Add a new car (Admin only)
 */
export const addCar = async (carData) => {
  try {
    const docRef = await addDoc(collection(db, 'cars'), {
      ...carData,
      status: carData.status || 'available'
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Update car (Admin only)
 */
export const updateCar = async (carId, carData) => {
  try {
    await updateDoc(doc(db, 'cars', carId), carData);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Delete car (Admin only)
 */
export const deleteCar = async (carId) => {
  try {
    await deleteDoc(doc(db, 'cars', carId));
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};
