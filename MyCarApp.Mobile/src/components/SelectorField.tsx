import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  FlatList,
  TextInput,
  TouchableWithoutFeedback,
} from 'react-native';

interface SelectorOption {
  id: string;
  name: string;
}

interface SelectorFieldProps {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: SelectorOption[];
  placeholder?: string;
  error?: string;
  searchable?: boolean;
  disabled?: boolean;
  maxHeight?: number;
  searchPlaceholder?: string;
  noResultsLabel?: string;
  darkMode?: boolean;
}

const SelectorField: React.FC<SelectorFieldProps> = ({
  label,
  value,
  onValueChange,
  options,
  placeholder = 'Select an option',
  error,
  searchable = false,
  disabled = false,
  maxHeight,
  searchPlaceholder = 'Search...',
  noResultsLabel = 'No results found',
  darkMode = false,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [searchText, setSearchText] = useState('');

  const selectedOption = options.find(option => option.id === value);
  const filteredOptions = searchable 
    ? options.filter(option => 
        option.name.toLowerCase().includes(searchText.toLowerCase())
      )
    : options;

  const handleSelect = (option: SelectorOption) => {
    onValueChange(option.id);
    setIsVisible(false);
    setSearchText('');
  };

  const handleCancel = () => {
    setIsVisible(false);
    setSearchText('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.labelContainer}>
        <Text style={[styles.label, darkMode && styles.darkPrimaryText]}>{label}</Text>
      </View>
      
      <TouchableOpacity
        style={[
          styles.selector, 
          darkMode && styles.darkSelector,
          error && styles.selectorError,
          disabled && styles.selectorDisabled,
          darkMode && disabled && styles.darkSelectorDisabled,
        ]}
        onPress={() => !disabled && setIsVisible(true)}
        disabled={disabled}
      >
        <Text style={[
          styles.selectorText,
          darkMode && styles.darkPrimaryText,
          !selectedOption && styles.placeholderText,
          !selectedOption && darkMode && styles.darkPlaceholderText,
          disabled && styles.selectorTextDisabled
        ]}>
          {selectedOption ? selectedOption.name : placeholder}
        </Text>
        <Text style={[
          styles.arrow,
          darkMode && styles.darkArrow,
          disabled && styles.arrowDisabled,
        ]}>▼</Text>
      </TouchableOpacity>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <Modal
        visible={isVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCancel}
      >
        <TouchableWithoutFeedback onPress={handleCancel}>
          <View style={styles.modalOverlay}>
                         <View
                           style={[
                             styles.dropdownContent,
                             darkMode && styles.darkDropdownContent,
                             maxHeight ? { maxHeight } : undefined,
                           ]}
                         >
                {searchable && (
                  <View style={[styles.searchContainer, darkMode && styles.darkSearchContainer]}>
                    <TextInput
                      style={[styles.searchInput, darkMode && styles.darkSearchInput]}
                      placeholder={searchPlaceholder}
                      placeholderTextColor={darkMode ? '#9ca3af' : '#999'}
                      value={searchText}
                      onChangeText={setSearchText}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>
                )}

                <FlatList
                  data={filteredOptions}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[
                        styles.optionItem,
                        darkMode && styles.darkOptionItem,
                        item.id === value && styles.selectedOption,
                        item.id === value && darkMode && styles.darkSelectedOption,
                      ]}
                      onPress={() => handleSelect(item)}
                    >
                      <Text style={[
                        styles.optionText,
                        darkMode && styles.darkPrimaryText,
                        item.id === value && styles.selectedOptionText
                      ]}>
                        {item.name}
                      </Text>
                      {item.id === value && (
                        <Text style={styles.checkmark}>✓</Text>
                      )}
                    </TouchableOpacity>
                  )}
                  showsVerticalScrollIndicator={false}
                  style={styles.optionsList}
                  ListEmptyComponent={
                    <Text style={[styles.noResultsText, darkMode && styles.darkSecondaryText]}>
                      {noResultsLabel}
                    </Text>
                  }
                />
              </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  labelContainer: {
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  darkPrimaryText: {
    color: '#f3f4f6',
  },
  selector: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  darkSelector: {
    backgroundColor: '#1f2937',
    borderColor: '#4b5563',
  },
  selectorError: {
    borderColor: '#ff3b30',
  },
  selectorDisabled: {
    backgroundColor: '#f5f5f5',
    borderColor: '#ddd',
    opacity: 0.6,
  },
  darkSelectorDisabled: {
    backgroundColor: '#273244',
    borderColor: '#4b5563',
  },
  selectorText: {
    fontSize: 16,
    color: '#1a1a1a',
    flex: 1,
  },
  selectorTextDisabled: {
    color: '#999',
  },
  darkPlaceholderText: {
    color: '#9ca3af',
  },
  placeholderText: {
    color: '#999',
  },
  arrow: {
    fontSize: 12,
    color: '#666',
  },
  darkArrow: {
    color: '#cbd5e1',
  },
  arrowDisabled: {
    color: '#ccc',
  },
  errorText: {
    color: '#ff3b30',
    fontSize: 12,
    marginTop: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dropdownContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    maxHeight: 400,
    minWidth: 280,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
    overflow: 'hidden',
  },
  darkDropdownContent: {
    backgroundColor: '#111827',
  },
  searchContainer: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  darkSearchContainer: {
    borderBottomColor: '#374151',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: '#f8f9fa',
  },
  darkSearchInput: {
    backgroundColor: '#1f2937',
    borderColor: '#4b5563',
    color: '#f3f4f6',
  },
  optionsList: {
    maxHeight: 400,
    minWidth: 300,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  darkOptionItem: {
    borderBottomColor: '#374151',
  },
  selectedOption: {
    backgroundColor: '#f0f8ff',
  },
  darkSelectedOption: {
    backgroundColor: '#1d3b60',
  },
  optionText: {
    fontSize: 16,
    color: '#1a1a1a',
    flex: 1,
  },
  selectedOptionText: {
    color: '#007AFF',
    fontWeight: '600',
  },
  noResultsText: {
    padding: 20,
    textAlign: 'center',
    color: '#666',
  },
  darkSecondaryText: {
    color: '#cbd5e1',
  },
  checkmark: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: 'bold',
  },
});

export default SelectorField; 