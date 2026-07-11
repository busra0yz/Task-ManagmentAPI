import React, { useState } from 'react';
import { View, StyleSheet, Text, Platform, KeyboardAvoidingView } from 'react-native';
import { useRouter } from 'expo-router';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { useTheme } from '../../hooks/use-theme';
import { Spacing, Typography, Radius, Colors } from '../../constants/theme';
import { t } from '../../services/i18n';
import { useAuthStore } from '../../services/store/authStore';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const theme = useTheme();
  const { login } = useAuthStore();

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Lütfen e-posta ve şifrenizi girin.');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      // Dummy logic for now until backend is connected
      // In reality, you'd call apiClient.post('/auth/login')
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      await login('dummy-token', 'dummy-refresh', {
        id: '1',
        email,
        firstName: 'Admin',
        lastName: 'User',
        role: 'ADMIN',
        orgId: '1'
      });
      
      router.replace('/(main)' as any);
    } catch (err) {
      setError('Giriş başarısız. Lütfen bilgilerinizi kontrol edin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={[styles.container, { backgroundColor: theme.background }]} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[styles.card, { backgroundColor: theme.surface }]}>
        <View style={styles.header}>
          <Text style={[styles.title, Typography.h1, { color: theme.primary }]}>Task Management</Text>
          <Text style={[styles.subtitle, Typography.body, { color: theme.textSecondary }]}>{t('welcome', { name: '!' })}</Text>
        </View>

        <Input
          label={t('email')}
          value={email}
          onChangeText={setEmail}
          placeholder="isim@sirket.com"
        />

        <Input
          label={t('password')}
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          secureTextEntry
        />

        {error ? <Text style={[styles.error, Typography.micro, { color: theme.danger }]}>{error}</Text> : null}

        <View style={styles.forgotPassword}>
          <Text style={[Typography.caption, { color: theme.primary }]}>{t('forgotPassword')}</Text>
        </View>

        <Button 
          title={t('login')} 
          onPress={handleLogin} 
          loading={loading} 
          fullWidth 
          style={{ marginTop: Spacing.md }} 
        />

        <View style={styles.footer}>
          <Text style={[Typography.body, { color: theme.textSecondary }]}>
            {t('noAccount')}
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    padding: Spacing.xxl,
    borderRadius: Radius.lg,
    ...Platform.select({
      web: {
        boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
      },
      default: {
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
      }
    })
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  title: {
    marginBottom: Spacing.xs,
  },
  subtitle: {
    textAlign: 'center',
  },
  forgotPassword: {
    alignItems: 'flex-end',
    marginBottom: Spacing.md,
  },
  error: {
    marginBottom: Spacing.md,
    textAlign: 'center',
  },
  footer: {
    marginTop: Spacing.xl,
    alignItems: 'center',
  }
});
