// El component da bey3red food item wa7ed gowwa el list.

import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, cardShadow } from '@/constants/theme';

export default function FoodItemCard({ item, onPress, badge, subtitle, badgeTone = 'default' }) {
  const isDanger = badgeTone === 'danger';

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={subtitle ? `${item.name}, ${subtitle}` : item.name}
    >
      <View style={styles.contentContainer}>
        <Text style={styles.title} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>

      {badge ? (
        <View style={[styles.badgeContainer, isDanger && styles.badgeDanger]}>
          <Text style={[styles.badgeText, isDanger && styles.badgeTextDanger]}>{badge}</Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginVertical: 7,
    ...cardShadow,
  },
  contentContainer: {
    flex: 1,
    paddingRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: colors.mutedText,
  },
  badgeContainer: {
    backgroundColor: colors.accentSoft,
    borderWidth: 0,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  badgeDanger: {
    backgroundColor: colors.dangerSoft,
  },
  badgeTextDanger: {
    color: colors.danger,
  },
});
