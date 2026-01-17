import React, { createContext, useState, useContext } from 'react';

const CartContext = createContext({});

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (car) => {
    setCartItems(prevItems => {
      // Check if car is already in cart
      const exists = prevItems.find(item => item.id === car.id);
      if (exists) {
        return prevItems; // Don't add duplicates
      }
      return [...prevItems, car];
    });
  };

  const removeFromCart = (carId) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== carId));
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    clearCart,
    cartCount: cartItems.length
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
