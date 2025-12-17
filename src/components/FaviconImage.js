// D:\PocketVault\src\components\FaviconImage.js
import React, { useState, useEffect } from 'react';
import { Image, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { normalizeUrl } from '../utils/url';

const FaviconImage = ({ uri, size = 28, style }) => {
  const [faviconUrl, setFaviconUrl] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!uri) return;

    // Pastikan URL sudah normalized
    const normalizedUrl = normalizeUrl(uri);
    
    // Coba direct favicon
    setFaviconUrl(normalizedUrl);
  }, [uri]);

  if (!faviconUrl || error) {
    return (
      <View style={[{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }, style]}>
        <Ionicons name="globe-outline" size={size} color="#007AFF" />
      </View>
    );
  }

  return (
    <Image
      source={{ uri: faviconUrl }}
      style={[{ width: size, height: size, borderRadius: 4 }, style]}
      resizeMode="contain"
      onError={() => setError(true)}
    />
  );
};

export default FaviconImage;
