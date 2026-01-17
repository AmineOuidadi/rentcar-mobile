import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import CustomButton from '../../components/CustomButton';
import { useAuth } from '../../context/AuthContext';
import { logoutUser } from '../../services/authService';

const ProfilScreen = ({ navigation }) => {
  const { user, userData } = useAuth();

  const handleLogout = async () => {
    Alert.alert('Logout', 'Voulez-vous vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Se déconnecter',
        style: 'destructive',
        onPress: async () => {
          await logoutUser();
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{userData?.name?.charAt(0)?.toUpperCase() || 'A'}</Text>
        </View>
        <Text style={styles.name}>{userData?.name || 'Admin'}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <Text style={styles.role}>{userData?.role?.toUpperCase()}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Admin Quick Links</Text>
        <CustomButton title="Dashboard" onPress={() => navigation.navigate('Dashboard')} />
        <CustomButton title="Manage Cars" onPress={() => navigation.navigate('Cars')} style={styles.buttonMargin} />
        <CustomButton title="Manage Users" onPress={() => navigation.navigate('Users')} style={styles.buttonMargin} />
        <CustomButton title="Manage Reservations" onPress={() => navigation.navigate('Reservations')} style={styles.buttonMargin} />
      </View>

      <View style={styles.logoutSection}>
        <CustomButton
          title="Logout"
          onPress={handleLogout}
          style={styles.logoutButton}
          textStyle={styles.logoutButtonText}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F5' },
  header: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    padding: 32,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: { fontSize: 32, fontWeight: 'bold', color: '#FFFFFF' },
  name: { fontSize: 24, fontWeight: 'bold', color: '#212121', marginBottom: 4 },
  email: { fontSize: 14, color: '#757575', marginBottom: 8 },
  role: {
    fontSize: 12,
    color: '#2196F3',
    fontWeight: '600',
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
  },
  section: { padding: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#212121', marginBottom: 16 },
  buttonMargin: { marginTop: 12 },
  logoutSection: { padding: 20, paddingTop: 12 },
  logoutButton: { backgroundColor: '#F44336' },
  logoutButtonText: { color: '#FFFFFF' },
});

export default ProfilScreen;
