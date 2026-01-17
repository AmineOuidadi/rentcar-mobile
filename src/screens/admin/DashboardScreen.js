import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { getAllCars } from '../../services/carService';
import { getAllReservations } from '../../services/reservationService';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../services/firebaseConfig';

const DashboardScreen = () => {
  const [stats, setStats] = useState({
    totalCars: 0,
    availableCars: 0,
    totalReservations: 0,
    pendingReservations: 0,
    totalUsers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async () => {
    try {
      // Get cars
      const carsResult = await getAllCars();
      const cars = carsResult.success ? carsResult.data : [];
      const availableCars = cars.filter(car => car.status === 'available').length;

      // Get reservations
      const reservationsResult = await getAllReservations();
      const reservations = reservationsResult.success ? reservationsResult.data : [];
      const pendingReservations = reservations.filter(r => r.status === 'pending').length;

      // Get users
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const totalUsers = usersSnapshot.size;

      setStats({
        totalCars: cars.length,
        availableCars: availableCars,
        totalReservations: reservations.length,
        pendingReservations: pendingReservations,
        totalUsers: totalUsers,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    }
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => {
    loadStats();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadStats();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  const StatCard = ({ title, value, color }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>Overview of your system</Text>
      </View>

      <View style={styles.statsGrid}>
        <StatCard title="Total Cars" value={stats.totalCars} color="#2196F3" />
        <StatCard title="Available Cars" value={stats.availableCars} color="#4CAF50" />
        <StatCard title="Total Reservations" value={stats.totalReservations} color="#FF9800" />
        <StatCard title="Pending Reservations" value={stats.pendingReservations} color="#F44336" />
        <StatCard title="Total Users" value={stats.totalUsers} color="#9C27B0" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <Text style={styles.sectionText}>
          Use the tabs below to manage cars, users, and reservations.
        </Text>
      </View>
    </ScrollView>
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
    fontSize: 28,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#757575',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 16,
    gap: 16,
  },
  statCard: {
    width: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
  },
  statTitle: {
    fontSize: 14,
    color: '#757575',
    fontWeight: '600',
  },
  section: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    margin: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
  },
  sectionText: {
    fontSize: 14,
    color: '#757575',
    lineHeight: 20,
  },
});

export default DashboardScreen;
