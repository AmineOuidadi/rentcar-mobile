import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';

const CarCard = ({ car, onPress }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <Image
        source={{ uri: car.imageUrl || 'https://via.placeholder.com/300x200' }}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.content}>
        <Text style={styles.brand}>{car.brand}</Text>
        <Text style={styles.model}>{car.model}</Text>
        <View style={styles.footer}>
          <Text style={styles.price}>${car.pricePerDay}/day</Text>
          <View style={[styles.statusBadge, styles[`status${car.status?.charAt(0).toUpperCase() + car.status?.slice(1)}`]]}>
            <Text style={styles.statusText}>{car.status || 'available'}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  image: {
    width: '100%',
    height: 180,
    backgroundColor: '#F5F5F5',
  },
  content: {
    padding: 16,
  },
  brand: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 4,
  },
  model: {
    fontSize: 16,
    color: '#757575',
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2196F3',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusAvailable: {
    backgroundColor: '#E8F5E9',
  },
  statusRented: {
    backgroundColor: '#FFE0B2',
  },
  statusMaintenance: {
    backgroundColor: '#FFCDD2',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#424242',
    textTransform: 'capitalize',
  },
});

export default CarCard;
