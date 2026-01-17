import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
} from 'react-native';
import CustomButton from '../../components/CustomButton';
import { useCart } from '../../context/CartContext';

const CarDetailsScreen = ({ route, navigation }) => {
  const { car } = route.params;
  const { addToCart, cartItems } = useCart();
  const isInCart = cartItems.some(item => item.id === car.id);

  const handleAddToCart = () => {
    if (!isInCart) {
      addToCart(car);
    }
    navigation.navigate('Cart');
  };

  return (
    <ScrollView style={styles.container}>
      <Image
        source={{ uri: car.imageUrl || 'https://via.placeholder.com/400x300' }}
        style={styles.image}
        resizeMode="cover"
      />

      <View style={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>{car.brand}</Text>
            <Text style={styles.model}>{car.model}</Text>
          </View>
          <View style={[styles.statusBadge, styles[`status${car.status?.charAt(0).toUpperCase() + car.status?.slice(1)}`]]}>
            <Text style={styles.statusText}>{car.status || 'available'}</Text>
          </View>
        </View>

        <View style={styles.priceContainer}>
          <Text style={styles.priceLabel}>Price per day</Text>
          <Text style={styles.price}>${car.pricePerDay}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>
            {car.description || 'No description available for this car.'}
          </Text>
        </View>

        <CustomButton
          title={isInCart ? 'Go to Cart' : 'Add to Cart'}
          onPress={handleAddToCart}
          style={styles.button}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  image: {
    width: '100%',
    height: 300,
    backgroundColor: '#F5F5F5',
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  brand: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 4,
  },
  model: {
    fontSize: 20,
    color: '#757575',
  },
  statusBadge: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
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
    fontSize: 14,
    fontWeight: '600',
    color: '#424242',
    textTransform: 'capitalize',
  },
  priceContainer: {
    backgroundColor: '#F5F5F5',
    padding: 20,
    borderRadius: 12,
    marginBottom: 24,
  },
  priceLabel: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 4,
  },
  price: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#424242',
    lineHeight: 24,
  },
  button: {
    marginTop: 8,
  },
});

export default CarDetailsScreen;
