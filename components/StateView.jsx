// El component da bey3red loading, empty, aw error state badal screen fadya.

import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import SimpleButton from '@/components/SimpleButton';
import { colors, spacing } from '@/constants/theme';

export default function StateView({ loading = false, title, message, actionTitle, onAction, style }) {
  return (
    <View style={[styles.container, style]}>
      {loading ? <ActivityIndicator size="large" color={colors.primary} /> : null}
      {title ? <Text style={styles.title}>{title}</Text> : null}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      {actionTitle && onAction ? (
        <SimpleButton
          title={actionTitle}
          variant="primary"
          onPress={onAction}
          style={styles.button}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    paddingHorizontal: spacing.xl,
  },
  title: {
    marginTop: spacing.md,
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
  },
  message: {
    marginTop: spacing.sm,
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedText,
    textAlign: 'center',
  },
  button: {
    marginTop: spacing.lg,
    alignSelf: 'stretch',
  },
});
