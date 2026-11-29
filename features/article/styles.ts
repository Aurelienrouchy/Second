/**
 * Article detail screen styles — Proposal A "Editorial Scroll".
 */

import { Dimensions, StyleSheet } from 'react-native';

import { colors, components, fonts, radius, sizing, spacing, typography } from '@/constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
export const HERO_HEIGHT = SCREEN_WIDTH * 1.2;

export const articleStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  scrollView: {
    flex: 1,
  },

  // ── Floating Header ──
  floatingHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xs,
    zIndex: 100,
  },
  headerButton: {
    width: sizing.minTouchTarget,
    height: sizing.minTouchTarget,
    borderRadius: sizing.minTouchTarget / 2,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(26, 24, 20, 0.4)',
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },

  // ── Discount Badge ──
  discountBadge: {
    position: 'absolute',
    top: HERO_HEIGHT - 32,
    right: 20,
    backgroundColor: colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    zIndex: 10,
  },
  discountText: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.white,
    letterSpacing: 0.5,
  },

  // ── Info Block (below images) ──
  infoBlock: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.lg,
  },
  summary: {
    gap: spacing.sm,
  },

  // Brand, separated from the category details.
  brandCategory: {
    fontFamily: fonts.sansMedium,
    fontSize: typography.bodySmall.fontSize,
    lineHeight: typography.bodySmall.lineHeight,
    color: colors.muted,
  },

  // Title
  title: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: -0.5,
    color: colors.charcoal,
  },

  // Price
  priceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    gap: spacing.sm,
  },
  price: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 34,
    color: colors.primary,
    letterSpacing: -0.5,
  },
  originalPrice: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.muted,
    textDecorationLine: 'line-through',
  },

  // Engagement
  engagementRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.md,
    rowGap: spacing.sm,
  },
  engagementItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  engagementText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.muted,
  },
  engagementDate: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.muted,
  },

  // Tags
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  tagText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    letterSpacing: 0.3,
    color: colors.charcoal,
  },
  badgeFit: {
    maxWidth: '100%',
    flexShrink: 1,
  },
  badgeTextFit: {
    flexShrink: 1,
  },
  packageTag: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(122, 140, 110, 0.25)',
    backgroundColor: colors.sageLight,
  },
  packageTagText: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.sage,
  },

  // Sections own the spacing; optional texts leave no trailing margins.
  section: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.charcoal,
  },
  detailsList: {
    gap: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    columnGap: spacing.md,
    rowGap: spacing.xs,
  },
  detailLabel: {
    ...typography.bodySmall,
    color: colors.muted,
    flexBasis: '30%',
    flexGrow: 1,
    flexShrink: 1,
  },
  detailValue: {
    ...typography.bodySmall,
    color: colors.charcoal,
    flexBasis: '60%',
    flexGrow: 2,
    flexShrink: 1,
  },
  declaration: {
    gap: spacing.sm,
  },
  description: {
    ...typography.body,
    color: colors.foregroundSecondary,
  },

  // Delivery
  deliveryLocation: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  deliveryCardContent: {
    flex: 1,
    gap: spacing.sm,
  },

  // Section label
  sectionLabel: {
    ...typography.bodySmall,
    fontFamily: fonts.sansMedium,
    color: colors.charcoal,
  },

  // Meetup spots
  spotsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  spotChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    maxWidth: '100%',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
  },
  spotIcon: {
    marginRight: 2,
  },
  spotName: {
    ...typography.bodySmall,
    color: colors.charcoal,
    flexShrink: 1,
  },

  // Seller card
  sellerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
  },
  sellerInfo: {
    flex: 1,
  },
  sellerName: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
    color: colors.charcoal,
    marginBottom: 2,
  },
  sellerMeta: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.muted,
  },
  sellerRatingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  sellerRatingText: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.charcoal,
  },

  // Security notice
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.successLight,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    gap: spacing.xs,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  securityText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.success,
  },

  // ── Bottom CTA Bar ──
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.cream,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  ctaRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  offerOutlineButton: {
    ...components.button.container,
    ...components.button.secondary,
    flex: 1,
    paddingHorizontal: spacing.sm,
  },
  offerOutlineText: {
    ...components.button.label,
    ...components.button.secondaryLabel,
  },
  buyButton: {
    ...components.button.container,
    ...components.button.primary,
    flex: 2,
    paddingHorizontal: spacing.sm,
  },
  buyButtonText: {
    ...components.button.label,
    ...components.button.primaryLabel,
  },
  swapButton: {
    ...components.button.container,
    ...components.button.primary,
  },
  swapButtonText: {
    ...components.button.label,
    ...components.button.primaryLabel,
  },
  ownArticleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 50,
    gap: spacing.xs,
  },
  ownArticleText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.muted,
  },

  // ── Error State ──
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  errorIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surfaceWarm,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  errorTitle: {
    fontFamily: fonts.displaySemiBold,
    fontSize: 18,
    color: colors.foreground,
    marginBottom: spacing.xs,
  },
  errorText: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  errorButton: {
    ...components.button.container,
    ...components.button.primary,
  },
  errorButtonText: {
    ...components.button.label,
    ...components.button.primaryLabel,
  },

  // Bottom spacer to clear the CTA bar
  bottomSpacer: {
    height: 110,
  },
});
