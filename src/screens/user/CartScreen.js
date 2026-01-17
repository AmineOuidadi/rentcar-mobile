import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Modal,
  ScrollView,
} from 'react-native';
import CustomButton from '../../components/CustomButton';
import CarCard from '../../components/CarCard';
import InputField from '../../components/InputField';
import { useCart } from '../../context/CartContext';
import { createReservation } from '../../services/reservationService';
import { useAuth } from '../../context/AuthContext';

const CartScreen = ({ navigation }) => {
  const { cartItems, removeFromCart, clearCart } = useCart();
  const { user } = useAuth();
  const [selectedCar, setSelectedCar] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestRental = (car) => {
    setSelectedCar(car);
    setModalVisible(true);
  };

  const handleSubmitReservation = async () => {
    if (!startDate || !endDate) {
      Alert.alert('Error', 'Please select both start and end dates');
      return;
    }

    if (new Date(startDate) >= new Date(endDate)) {
      Alert.alert('Error', 'End date must be after start date');
      return;
    }

    setLoading(true);
    const result = await createReservation({
      userId: user.uid,
      carId: selectedCar.id,
      startDate: startDate,
      endDate: endDate,
    });

    if (result.success) {
      Alert.alert('Success', 'Reservation request submitted successfully!', [
        {
          text: 'OK',
          onPress: () => {
            removeFromCart(selectedCar.id);
            setModalVisible(false);
            setStartDate('');
            setEndDate('');
            setSelectedCar(null);
          },
        },
      ]);
    } else {
      Alert.alert('Error', result.error || 'Failed to create reservation');
    }
    setLoading(false);
  };

  if (cartItems.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Your cart is empty</Text>
        <CustomButton
          title="Browse Cars"
          onPress={() => navigation.navigate('Home')}
          style={styles.browseButton}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Cart ({cartItems.length})</Text>
        {cartItems.length > 0 && (
          <TouchableOpacity onPress={clearCart}>
            <Text style={styles.clearText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={cartItems}
        renderItem={({ item }) => (
          <View style={styles.cartItem}>
            <CarCard car={item} onPress={() => navigation.navigate('CarDetails', { car: item })} />
            <View style={styles.actions}>
              <CustomButton
                title="Request Rental"
                onPress={() => handleRequestRental(item)}
                style={styles.requestButton}
              />
              <TouchableOpacity
                onPress={() => removeFromCart(item.id)}
                style={styles.removeButton}
              >
                <Text style={styles.removeText}>Remove</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>Request Rental</Text>
              <Text style={styles.carInfo}>
                {selectedCar?.brand} {selectedCar?.model}
              </Text>
              <Text style={styles.priceInfo}>${selectedCar?.pricePerDay}/day</Text>

              <InputField
                label="Start Date"
                value={startDate}
                onChangeText={setStartDate}
                placeholder="YYYY-MM-DD"
                keyboardType="default"
              />

              <InputField
                label="End Date"
                value={endDate}
                onChangeText={setEndDate}
                placeholder="YYYY-MM-DD"
                keyboardType="default"
              />

              <View style={styles.modalActions}>
                <CustomButton
                  title="Cancel"
                  onPress={() => {
                    setModalVisible(false);
                    setStartDate('');
                    setEndDate('');
                  }}
                  style={[styles.modalButton, styles.cancelButton]}
                  textStyle={styles.cancelButtonText}
                />
                <CustomButton
                  title="Submit"
                  onPress={handleSubmitReservation}
                  loading={loading}
                  style={styles.modalButton}
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F5F5F5',
  },
  emptyText: {
    fontSize: 18,
    color: '#757575',
    marginBottom: 24,
  },
  browseButton: {
    width: 200,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
  },
  clearText: {
    fontSize: 16,
    color: '#F44336',
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
  },
  cartItem: {
    marginBottom: 16,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 12,
  },
  requestButton: {
    flex: 1,
  },
  removeButton: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F44336',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeText: {
    color: '#F44336',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 24,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
  },
  carInfo: {
    fontSize: 18,
    color: '#424242',
    marginBottom: 4,
  },
  priceInfo: {
    fontSize: 16,
    color: '#2196F3',
    fontWeight: '600',
    marginBottom: 24,
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: 24,
    gap: 12,
  },
  modalButton: {
    flex: 1,
  },
  cancelButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  cancelButtonText: {
    color: '#424242',
  },
});

export default CartScreen;
