import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import CustomButton from '../../components/CustomButton';
import { getAllReservations, updateReservationStatus } from '../../services/reservationService';
import { getCarById } from '../../services/carService';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../services/firebaseConfig';

const ManageReservationsScreen = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadReservations();
  }, []);

  const loadReservations = async () => {
    try {
      const result = await getAllReservations();
      if (result.success) {
        // Fetch car and user details for each reservation
        const reservationsWithDetails = await Promise.all(
          result.data.map(async (reservation) => {
            const carResult = await getCarById(reservation.carId);
            let userData = null;
            try {
              const userDoc = await getDoc(doc(db, 'users', reservation.userId));
              if (userDoc.exists()) {
                userData = userDoc.data();
              }
            } catch (error) {
              console.error('Error fetching user:', error);
            }
            return {
              ...reservation,
              car: carResult.success ? carResult.data : null,
              user: userData,
            };
          })
        );
        setReservations(reservationsWithDetails);
      }
    } catch (error) {
      console.error('Error loading reservations:', error);
    }
    setLoading(false);
    setRefreshing(false);
  };

  const handleStatusChange = async (reservationId, newStatus) => {
    Alert.alert(
      'Update Status',
      `Are you sure you want to ${newStatus} this reservation?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            const result = await updateReservationStatus(reservationId, newStatus);
            if (result.success) {
              Alert.alert('Success', `Reservation ${newStatus} successfully`);
              loadReservations();
            } else {
              Alert.alert('Error', result.error || 'Failed to update reservation');
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return '#4CAF50';
      case 'rejected':
        return '#F44336';
      default:
        return '#FF9800';
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  const ReservationCard = ({ reservation }) => (
    <View style={styles.reservationCard}>
      <View style={styles.reservationHeader}>
        <View style={styles.reservationInfo}>
          <Text style={styles.carName}>
            {reservation.car
              ? `${reservation.car.brand} ${reservation.car.model}`
              : 'Car not found'}
          </Text>
          <Text style={styles.userName}>
            User: {reservation.user?.name || reservation.userId}
          </Text>
          <Text style={styles.dateText}>
            {new Date(reservation.startDate).toLocaleDateString()} -{' '}
            {new Date(reservation.endDate).toLocaleDateString()}
          </Text>
          {reservation.car && (
            <Text style={styles.priceText}>
              ${reservation.car.pricePerDay}/day
            </Text>
          )}
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(reservation.status) + '20' },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: getStatusColor(reservation.status) },
            ]}
          >
            {reservation.status}
          </Text>
        </View>
      </View>

      {reservation.status === 'pending' && (
        <View style={styles.actions}>
          <CustomButton
            title="Approve"
            onPress={() => handleStatusChange(reservation.id, 'approved')}
            style={[styles.actionButton, styles.approveButton]}
          />
          <CustomButton
            title="Reject"
            onPress={() => handleStatusChange(reservation.id, 'rejected')}
            style={[styles.actionButton, styles.rejectButton]}
            textStyle={styles.rejectButtonText}
          />
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Manage Reservations</Text>
        <Text style={styles.subtitle}>{reservations.length} total reservations</Text>
      </View>

      <FlatList
        data={reservations}
        renderItem={({ item }) => <ReservationCard reservation={item} />}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadReservations} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  header: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#757575',
  },
  listContent: {
    padding: 16,
  },
  reservationCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  reservationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  reservationInfo: {
    flex: 1,
    marginRight: 12,
  },
  carName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 8,
  },
  userName: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 4,
  },
  priceText: {
    fontSize: 16,
    color: '#2196F3',
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  actionButton: {
    flex: 1,
  },
  approveButton: {
    backgroundColor: '#4CAF50',
  },
  rejectButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F44336',
  },
  rejectButtonText: {
    color: '#F44336',
  },
});

export default ManageReservationsScreen;
