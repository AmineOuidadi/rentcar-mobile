import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import CustomButton from '../../components/CustomButton';
import InputField from '../../components/InputField';
import CarCard from '../../components/CarCard';
import { getAllCars, addCar, updateCar, deleteCar } from '../../services/carService';

const ManageCarsScreen = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    pricePerDay: '',
    imageUrl: '',
    description: '',
    status: 'available',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadCars();
  }, []);

  const loadCars = async () => {
    const result = await getAllCars();
    if (result.success) {
      setCars(result.data);
    }
    setLoading(false);
    setRefreshing(false);
  };

  const handleAddCar = () => {
    setEditingCar(null);
    setFormData({
      brand: '',
      model: '',
      pricePerDay: '',
      imageUrl: '',
      description: '',
      status: 'available',
    });
    setModalVisible(true);
  };

  const handleEditCar = (car) => {
    setEditingCar(car);
    setFormData({
      brand: car.brand || '',
      model: car.model || '',
      pricePerDay: car.pricePerDay?.toString() || '',
      imageUrl: car.imageUrl || '',
      description: car.description || '',
      status: car.status || 'available',
    });
    setModalVisible(true);
  };

  const handleDeleteCar = (carId) => {
    Alert.alert('Delete Car', 'Are you sure you want to delete this car?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const result = await deleteCar(carId);
          if (result.success) {
            Alert.alert('Success', 'Car deleted successfully');
            loadCars();
          } else {
            Alert.alert('Error', result.error || 'Failed to delete car');
          }
        },
      },
    ]);
  };

  const handleSubmit = async () => {
    if (!formData.brand || !formData.model || !formData.pricePerDay) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setSubmitting(true);
    const carData = {
      brand: formData.brand.trim(),
      model: formData.model.trim(),
      pricePerDay: parseFloat(formData.pricePerDay),
      imageUrl: formData.imageUrl.trim() || 'https://via.placeholder.com/400x300',
      description: formData.description.trim(),
      status: formData.status,
    };

    if (editingCar) {
      const result = await updateCar(editingCar.id, carData);
      if (result.success) {
        Alert.alert('Success', 'Car updated successfully');
        setModalVisible(false);
        loadCars();
      } else {
        Alert.alert('Error', result.error || 'Failed to update car');
      }
    } else {
      const result = await addCar(carData);
      if (result.success) {
        Alert.alert('Success', 'Car added successfully');
        setModalVisible(false);
        loadCars();
      } else {
        Alert.alert('Error', result.error || 'Failed to add car');
      }
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Manage Cars</Text>
        <TouchableOpacity onPress={handleAddCar} style={styles.addButton}>
          <Text style={styles.addButtonText}>+ Add Car</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={cars}
        renderItem={({ item }) => (
          <View style={styles.carItem}>
            <CarCard car={item} onPress={() => {}} />
            <View style={styles.actions}>
              <CustomButton
                title="Edit"
                onPress={() => handleEditCar(item)}
                style={styles.editButton}
              />
              <CustomButton
                title="Delete"
                onPress={() => handleDeleteCar(item.id)}
                style={styles.deleteButton}
                textStyle={styles.deleteButtonText}
              />
            </View>
          </View>
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadCars} />}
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
              <Text style={styles.modalTitle}>
                {editingCar ? 'Edit Car' : 'Add New Car'}
              </Text>

              <InputField
                label="Brand *"
                value={formData.brand}
                onChangeText={(text) => setFormData({ ...formData, brand: text })}
                placeholder="e.g., Toyota"
              />

              <InputField
                label="Model *"
                value={formData.model}
                onChangeText={(text) => setFormData({ ...formData, model: text })}
                placeholder="e.g., Camry"
              />

              <InputField
                label="Price per Day *"
                value={formData.pricePerDay}
                onChangeText={(text) => setFormData({ ...formData, pricePerDay: text })}
                placeholder="e.g., 50"
                keyboardType="numeric"
              />

              <InputField
                label="Image URL"
                value={formData.imageUrl}
                onChangeText={(text) => setFormData({ ...formData, imageUrl: text })}
                placeholder="https://example.com/image.jpg"
              />

              <InputField
                label="Description"
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
                placeholder="Car description"
              />

              <View style={styles.statusContainer}>
                <Text style={styles.label}>Status *</Text>
                <View style={styles.statusOptions}>
                  {['available', 'rented', 'maintenance'].map((status) => (
                    <TouchableOpacity
                      key={status}
                      style={[
                        styles.statusOption,
                        formData.status === status && styles.statusOptionSelected,
                      ]}
                      onPress={() => setFormData({ ...formData, status })}
                    >
                      <Text
                        style={[
                          styles.statusOptionText,
                          formData.status === status && styles.statusOptionTextSelected,
                        ]}
                      >
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.modalActions}>
                <CustomButton
                  title="Cancel"
                  onPress={() => setModalVisible(false)}
                  style={[styles.modalButton, styles.cancelButton]}
                  textStyle={styles.cancelButtonText}
                />
                <CustomButton
                  title={editingCar ? 'Update' : 'Add'}
                  onPress={handleSubmit}
                  loading={submitting}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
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
  addButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
  },
  carItem: {
    marginBottom: 16,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 12,
  },
  editButton: {
    flex: 1,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F44336',
  },
  deleteButtonText: {
    color: '#F44336',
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
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 24,
  },
  statusContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#424242',
    marginBottom: 8,
  },
  statusOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  statusOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  statusOptionSelected: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  statusOptionText: {
    fontSize: 14,
    color: '#424242',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  statusOptionTextSelected: {
    color: '#FFFFFF',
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

export default ManageCarsScreen;
