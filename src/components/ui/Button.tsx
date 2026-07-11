import React from 'react';
import { 
  TouchableOpacity, 
  Text, 
  StyleSheet, 
  ActivityIndicator, 
  ViewStyle, 
  TextStyle,
  Platform
} from 'react-native';
import { useTheme } from '../../hooks/use-theme';
import { Spacing, Typography, Radius, Shadows } from '../../constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  textStyle
}: ButtonProps) => {
  const theme = useTheme();

  const getBackgroundColor = () => {
    if (disabled) return theme.backgroundSelected;
    switch (variant) {
      case 'primary': return theme.primary;
      case 'secondary': return theme.surface;
      case 'danger': return theme.danger;
      case 'success': return theme.success;
      case 'outline': 
      case 'ghost': return 'transparent';
      default: return theme.primary;
    }
  };

  const getTextColor = () => {
    if (disabled) return theme.textTertiary;
    switch (variant) {
      case 'primary':
      case 'danger':
      case 'success': return '#FFFFFF';
      case 'secondary': return theme.text;
      case 'outline':
      case 'ghost': return theme.primary;
      default: return '#FFFFFF';
    }
  };

  const getBorderColor = () => {
    if (disabled) return 'transparent';
    switch (variant) {
      case 'secondary': return theme.border;
      case 'outline': return theme.primary;
      default: return 'transparent';
    }
  };

  const getPadding = () => {
    switch (size) {
      case 'sm': return { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md };
      case 'lg': return { paddingVertical: Spacing.lg, paddingHorizontal: Spacing.xxl };
      case 'md':
      default: return { paddingVertical: Spacing.md, paddingHorizontal: Spacing.xl };
    }
  };

  const containerStyle: ViewStyle = {
    backgroundColor: getBackgroundColor(),
    borderColor: getBorderColor(),
    borderWidth: variant === 'outline' || variant === 'secondary' ? 1 : 0,
    borderRadius: Radius.md,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: fullWidth ? '100%' : 'auto',
    opacity: loading ? 0.7 : 1,
    ...getPadding(),
    ...(variant === 'secondary' || variant === 'primary' ? Shadows.sm : {}),
  };

  const combinedStyle = StyleSheet.flatten([styles.base, containerStyle, style]);

  return (
    <TouchableOpacity
      style={combinedStyle}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      {...(Platform.OS === 'web' ? { style: [combinedStyle, { cursor: disabled ? 'not-allowed' : 'pointer' } as any] } : {})}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} size="small" style={styles.iconContainer} />
      ) : icon ? (
        <React.Fragment>
          <React.Fragment>{icon}</React.Fragment>
          <React.Fragment>{title && <React.Fragment>&nbsp;</React.Fragment>}</React.Fragment>
        </React.Fragment>
      ) : null}
      
      {!loading && title && (
        <Text style={[styles.text, Typography.bodyBold, { color: getTextColor() }, textStyle]}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    overflow: 'hidden',
  },
  text: {
    textAlign: 'center',
  },
  iconContainer: {
    marginRight: Spacing.sm,
  }
});
