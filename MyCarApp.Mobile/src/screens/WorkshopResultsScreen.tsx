import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { MainStackParamList } from '../types/navigation';
import { FindWorkshopFormData, WorkshopSearchResult } from '../types';
import HeaderBar from '../components/HeaderBar';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import LeafletMap from '../components/LeafletMap';
import WorkshopService from '../services/WorkshopService';

type WorkshopResultsScreenNavigationProp = StackNavigationProp<MainStackParamList, 'WorkshopResults'>;
type WorkshopResultsScreenRouteProp = RouteProp<MainStackParamList, 'WorkshopResults'>;

interface WorkshopResultsScreenProps {
  navigation: WorkshopResultsScreenNavigationProp;
  route: WorkshopResultsScreenRouteProp;
}

const WorkshopResultsScreen: React.FC<WorkshopResultsScreenProps> = ({ 
  navigation, 
  route 
}) => {
  const { formData, location } = route.params;
  const [searchResults, setSearchResults] = useState<WorkshopSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    performSearch();
  }, []);

  const performSearch = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const results = await WorkshopService.searchWorkshops(formData, location);
      setSearchResults(results);
      
      if (results.length === 0) {
        Alert.alert(
          'No Workshops Found',
          'No workshops found for the selected service type in your area. Try selecting a different service or expanding your search area.',
          [{ text: 'OK' }]
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search workshops. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleMarkerPress = (marker: { id: string }) => {
    const workshop = searchResults.find(w => w.id === marker.id);
    if (workshop) {
      navigation.navigate('WorkshopDetail', {
        workshop,
        vehicleId: formData.selectedCarId,
        serviceType: formData.serviceType,
      });
    }
  };

  const renderMap = () => {
    if (searchResults.length === 0) {
      return (
        <View style={styles.mapContainer}>
          <View style={styles.mapPlaceholder}>
            <Text style={styles.mapPlaceholderText}>No Workshops Found</Text>
            <Text style={styles.mapPlaceholderSubtext}>
              Try adjusting your search criteria
            </Text>
          </View>
        </View>
      );
    }

    const markers = searchResults.map(workshop => ({
      id: workshop.id,
      lat: workshop.latitude,
      lng: workshop.longitude,
      title: workshop.name,
      description: workshop.address,
    }));

    // Calculate center point (average of all workshop coordinates)
    const centerLat = searchResults.reduce((sum, w) => sum + w.latitude, 0) / searchResults.length;
    const centerLng = searchResults.reduce((sum, w) => sum + w.longitude, 0) / searchResults.length;

    return (
      <View style={styles.mapContainer}>
        <LeafletMap
          markers={markers}
          center={{ lat: centerLat, lng: centerLng }}
          zoom={12}
          onMarkerPress={handleMarkerPress}
        />
      </View>
    );
  };

  const renderWorkshopList = () => (
    <View style={styles.listContainer}>
      <Text style={styles.listTitle}>
        Found {searchResults.length} workshop{searchResults.length !== 1 ? 's' : ''}
      </Text>
      
      {searchResults.map((workshop) => (
        <TouchableOpacity
          key={workshop.id}
          style={styles.workshopCard}
          onPress={() => navigation.navigate('WorkshopDetail', {
            workshop,
            vehicleId: formData.selectedCarId,
            serviceType: formData.serviceType,
          })}
        >
          <View style={styles.workshopHeader}>
            <Text style={styles.workshopName}>{workshop.name}</Text>
            <View style={styles.workshopStatus}>
              <Text style={[
                styles.statusText,
                { color: workshop.isOpen ? '#4CAF50' : '#F44336' }
              ]}>
                {workshop.isOpen ? 'Open' : 'Closed'}
              </Text>
            </View>
          </View>
          
          <Text style={styles.workshopAddress}>{workshop.address}</Text>
          <Text style={styles.workshopPhone}>{workshop.phone}</Text>
          
          <View style={styles.workshopDetails}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Rating:</Text>
              <Text style={styles.detailValue}>⭐ {workshop.rating}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Distance:</Text>
              <Text style={styles.detailValue}>{workshop.distance} km</Text>
            </View>
            {workshop.estimatedWaitTime && (
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Wait Time:</Text>
                <Text style={styles.detailValue}>{workshop.estimatedWaitTime}</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <HeaderBar
          title="Workshop Results"
          onBackPress={handleBackPress}
        />
        <View style={styles.loadingContainer}>
          <LoadingSpinner />
          <Text style={styles.loadingText}>Searching for workshops...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <HeaderBar
        title="Workshop Results"
        onBackPress={handleBackPress}
      />

      {error && (
        <ErrorMessage 
          message={error} 
          onDismiss={() => setError(null)}
        />
      )}

      <View style={styles.content}>
        {renderMap()}
        <ScrollView 
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {renderWorkshopList()}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  content: {
    flex: 1,
  },
  mapContainer: {
    height: 300,
    backgroundColor: '#e0e0e0',
  },
  mapPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  mapPlaceholderText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  mapPlaceholderSubtext: {
    fontSize: 14,
    color: '#999',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  listContainer: {
    marginTop: 16,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 16,
  },
  workshopCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  workshopHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  workshopName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    flex: 1,
  },
  workshopStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#f0f0f0',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  workshopAddress: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  workshopPhone: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  workshopDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    color: '#666',
    marginRight: 4,
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1a1a1a',
  },
});

export default WorkshopResultsScreen; 