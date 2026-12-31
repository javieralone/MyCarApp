import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
} from 'react-native';

interface FormFieldProps {
  label: string;
  value: string | undefined;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
  isOptional?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  optionalLabel?: string;
  darkMode?: boolean;
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  isOptional = false,
  autoCapitalize = 'words',
  keyboardType = 'default',
  optionalLabel = '(Optional)',
  darkMode = false,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.labelContainer}>
        <Text style={[styles.label, darkMode && styles.darkPrimaryText]}>{label}</Text>
        {isOptional && (
          <Text style={[styles.optionalText, darkMode && styles.darkSecondaryText]}>
            {optionalLabel}
          </Text>
        )}
      </View>
      <TextInput
        style={[styles.input, darkMode && styles.darkInput, error && styles.inputError]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        placeholderTextColor={darkMode ? '#9ca3af' : '#999'}
        autoCorrect={false}
        autoComplete="off"
        spellCheck={false}
      />
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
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
  optionalText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
    fontStyle: 'italic',
  },
  darkSecondaryText: {
    color: '#9ca3af',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#1a1a1a',
  },
  darkInput: {
    backgroundColor: '#1f2937',
    borderColor: '#4b5563',
    color: '#f3f4f6',
  },
  inputError: {
    borderColor: '#ff3b30',
  },
  errorText: {
    color: '#ff3b30',
    fontSize: 12,
    marginTop: 4,
  },
});

export default FormField; 