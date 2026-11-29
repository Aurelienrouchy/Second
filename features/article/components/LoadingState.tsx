/**
 * Article detail screen — loading & error states.
 */

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Skeleton } from '@/components/ui/Skeleton';
import { colors, fonts, radius, spacing, typography } from '@/constants/theme';

import { articleStyles as styles } from '../styles';

const { width: SCREEN_W } = Dimensions.get('window');

function LoadingStateComponent() {
  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      {/* Hero image placeholder */}
      <Skeleton width="100%" height={SCREEN_W * 1.2} borderRadius={radius.none} />

      <View style={skeletonStyles.infoBlock}>
        {/* Brand */}
        <Skeleton width="25%" height={13} style={skeletonStyles.gap8} />
        {/* Title */}
        <Skeleton width="75%" height={28} style={skeletonStyles.gap8} />
        <Skeleton width="50%" height={28} style={skeletonStyles.gap8} />
        {/* Price */}
        <Skeleton width="30%" height={34} style={skeletonStyles.gap8} />
        {/* Size and condition */}
        <View style={skeletonStyles.tagsRow}>
          <Skeleton width={70} height={28} borderRadius={radius.none} />
          <Skeleton width={90} height={28} borderRadius={radius.none} />
        </View>
        {/* Engagement row */}
        <View style={skeletonStyles.row}>
          <Skeleton width={60} height={12} />
          <Skeleton width={60} height={12} />
          <Skeleton width={80} height={12} />
        </View>
        {/* Details */}
        <View style={skeletonStyles.section}>
          <Skeleton width="30%" height={28} style={skeletonStyles.gap16} />
          <Skeleton width="85%" height={19} style={skeletonStyles.gap8} />
          <Skeleton width="70%" height={19} style={skeletonStyles.gap8} />
          <Skeleton width="70%" height={19} />
        </View>
        {/* Description */}
        <View style={skeletonStyles.section}>
          <Skeleton width="45%" height={28} style={skeletonStyles.gap16} />
          <Skeleton width="100%" height={14} style={skeletonStyles.gap8} />
          <Skeleton width="100%" height={14} style={skeletonStyles.gap8} />
          <Skeleton width="60%" height={14} />
        </View>
        {/* Seller section, with the same unboxed row as the loaded content. */}
        <View style={skeletonStyles.section}>
          <View style={skeletonStyles.sellerRow}>
            <Skeleton width={40} height={40} borderRadius={radius.full} />
            <View style={skeletonStyles.sellerInfo}>
              <Skeleton width="60%" height={typography.label.lineHeight} style={skeletonStyles.gap4} />
              <Skeleton width="40%" height={typography.bodySmall.lineHeight} />
            </View>
            <Skeleton width={spacing.md} height={spacing.md} borderRadius={radius.none} />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const skeletonStyles = StyleSheet.create({
  infoBlock: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  section: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
    marginTop: spacing.lg,
  },
  sellerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  sellerInfo: {
    flex: 1,
  },
  gap4: { marginBottom: spacing.xs },
  gap8: { marginBottom: spacing.sm },
  gap16: { marginBottom: spacing.md },
});

export const LoadingState = React.memo(LoadingStateComponent);

interface ErrorStateProps {
  onBack: () => void;
  /** true when useQuery caught a network/fetch error (vs article simply not found) */
  isNetworkError?: boolean;
  /** Retries the failed query. Provided only for the network error case. */
  onRetry?: () => void;
}

function ErrorStateComponent({ onBack, isNetworkError = false, onRetry }: ErrorStateProps) {
  const icon = isNetworkError ? 'cloud-offline-outline' : 'bag-remove-outline';
  const title = isNetworkError
    ? 'Erreur de connexion'
    : 'Cet article n’est plus disponible';
  const subtitle = isNetworkError
    ? 'Impossible de charger cet article. Vérifiez votre connexion et réessayez.'
    : 'Il a peut-être été vendu ou supprimé par le vendeur.';

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View entering={FadeIn.duration(300)} style={styles.errorContainer}>
        <View style={styles.errorIconCircle}>
          <Ionicons name={icon} size={40} color={colors.muted} />
        </View>
        <Text style={styles.errorTitle}>{title}</Text>
        <Text style={styles.errorText}>{subtitle}</Text>
        {isNetworkError && onRetry ? (
          <>
            <Pressable style={styles.errorButton} onPress={onRetry}>
              <Text style={styles.errorButtonText}>Réessayer</Text>
            </Pressable>
            <Pressable style={errorStyles.secondaryButton} onPress={onBack}>
              <Text style={errorStyles.secondaryButtonText}>Retour</Text>
            </Pressable>
          </>
        ) : (
          <Pressable style={styles.errorButton} onPress={onBack}>
            <Text style={styles.errorButtonText}>
              {isNetworkError ? 'Retour' : 'Retour à l’accueil'}
            </Text>
          </Pressable>
        )}
      </Animated.View>
    </SafeAreaView>
  );
}

const errorStyles = StyleSheet.create({
  secondaryButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginTop: spacing.sm,
  },
  secondaryButtonText: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.muted,
  },
});

export const ErrorState = React.memo(ErrorStateComponent);
