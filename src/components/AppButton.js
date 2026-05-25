import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';

export default function AppButton({
  title, onPress, variant = 'primary', loading = false, disabled = false, style,
}) {
  const isDisabled = disabled || loading;
  return (
    <TouchableOpacity
      style={[styles.button, styles[variant], isDisabled && styles.disabled, style]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color="#fff" size="small" />
      ) : (
        <Text style={[styles.text, styles[`${variant}Text`]]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center', minHeight: 46 },
  text: { fontSize: 15, fontWeight: '600' },
  primary: { backgroundColor: '#003478' },
  primaryText: { color: '#fff' },
  secondary: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: '#003478' },
  secondaryText: { color: '#003478' },
  danger: { backgroundColor: '#DC2626' },
  dangerText: { color: '#fff' },
  success: { backgroundColor: '#059669' },
  successText: { color: '#fff' },
  disabled: { opacity: 0.5 },
});
