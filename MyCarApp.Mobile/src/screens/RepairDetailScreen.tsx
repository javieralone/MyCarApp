import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainStackNavigationProp } from '../types/navigation';
import { RouteProp } from '@react-navigation/native';
import { RepairHistory } from '../types';
import HeaderBar from '../components/HeaderBar';
import CarService from '../services/CarService';

interface RepairDetailScreenProps {
  navigation: MainStackNavigationProp;
  route: RouteProp<{ RepairDetail: { repair: RepairHistory; vehicleId: string } }, 'RepairDetail'>;
}

const RepairDetailScreen: React.FC<RepairDetailScreenProps> = ({ navigation, route }) => {
  const { repair: summary, vehicleId } = route.params;
  const [repair, setRepair] = useState(summary);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadRepair = async () => {
      try {
        setRepair(await CarService.getRepair(vehicleId, summary.id));
      } catch (error) {
        Alert.alert('Error', error instanceof Error ? error.message : 'Failed to load repair details');
      } finally {
        setIsLoading(false);
      }
    };
    loadRepair();
  }, [summary.id, vehicleId]);

  const handleBackPress = () => {
    navigation.goBack();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      currencyDisplay: 'symbol',
    }).format(amount);
  };

  return (
    <SafeAreaView style={styles.container}>
      <HeaderBar
        title="Repair Details"
        onBackPress={handleBackPress}
        showBackButton={true}
      />
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <Text style={styles.title}>Repair Details</Text>
          <Text style={styles.subtitle}>
            Detailed information about this service.
          </Text>

          <View style={styles.detailsCard}>
            <View style={styles.detailSection}>
              <Text style={styles.sectionTitle}>Workshop Information</Text>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Workshop Name</Text>
                <Text style={styles.detailValue}>{repair.workshopName}</Text>
              </View>
            </View>

            <View style={styles.detailSection}>
              <Text style={styles.sectionTitle}>Service Information</Text>
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Service Date</Text>
                <Text style={styles.detailValue}>{formatDate(repair.date)}</Text>
              </View>
              
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Service Summary</Text>
                <Text style={styles.detailValue}>{repair.summary}</Text>
              </View>
              
              <View style={styles.detailItem}>
                <Text style={styles.detailLabel}>Service Cost</Text>
                <Text style={styles.detailValue}>{formatCurrency(repair.cost || 0)}</Text>
              </View>
            </View>

            {repair.notes && (
              <View style={styles.detailSection}>
                <Text style={styles.sectionTitle}>Additional Notes</Text>
                <View style={styles.detailItem}>
                  <Text style={styles.detailValue}>{repair.notes}</Text>
                </View>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    marginBottom: 32,
    lineHeight: 24,
  },
  detailsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  detailSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  detailItem: {
    marginBottom: 20,
  },
  detailLabel: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
    letterSpacing: -0.2,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  detailValue: {
    fontSize: 16,
    color: '#1e293b',
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 24,
  },
});

export default RepairDetailScreen; 