// El component da howa el header elli benesta5demo fo2 fel screens.
// Momken ye3red title, back button, aw button tani 3al yemeen.

import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, cardShadow } from '@/constants/theme';

export default function ScreenHeader({
  title,
  showBack = false,
  onBack,
  rightElement = null,
}) {
  // Law fe custom back function nesta5demha, gheir keda nerga3 be Expo Router.
  function handleBackPress() {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        {/* El makan da lel back button aw space fady. */}
        <View style={styles.sideSlot}>
          {showBack ? (
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBackPress}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Text style={styles.backArrow}>{'<'}</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Hena ben3red esm el screen fel nos. */}
        <View style={styles.centerSlot}>
          <Text style={styles.title} numberOfLines={1}>
            {title}
          </Text>
        </View>

        {/* El makan da le ay action 3al yemeen aw space fady. */}
        <View style={[styles.sideSlot, styles.rightSlot]}>
          {rightElement}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
  },
  header: {
    height: 68,
    backgroundColor: colors.background,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  sideSlot: {
    width: 84,
    justifyContent: 'center',
  },
  rightSlot: {
    alignItems: 'flex-end',
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    ...cardShadow,
  },
  backArrow: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.primaryDark,
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
  },
});
