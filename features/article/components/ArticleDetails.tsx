/** ArticleDetails — summary, attributes, seller statements and delivery information. */

import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import SimilarProducts from './SimilarProducts';
import { Avatar } from '@/components/ui';
import { SHIPPING_ENABLED } from '@/config/featureFlags';
import { animations, colors } from '@/constants/theme';
import { formatDisplayName } from '@/utils/formatName';
import { formatPrice } from '@/utils/formatPrice';
import { articleHygieneRequirement, articleHygieneInputFromStored, evaluateArticleHygieneInput } from '@/functions/src/shared/articleHygiene';
import type { Article } from '@/types';

import { articleStyles as styles } from '../styles';
import { buildDetailRows, formatArticleDate, spotIcon } from '../utils';

const PACKAGE_SIZE_LABELS: Record<string, string> = {
  small: 'Petit colis',
  medium: 'Colis moyen',
  large: 'Grand colis',
};

export interface ArticleDetailsProps {
  article: Article;
  categoryLabel: string | undefined;
  tags: string[];
  shippingCost: number | undefined;
  sellerRating: number | undefined;
  onViewProfile: () => void;
}

function ArticleDetailsComponent({
  article,
  categoryLabel,
  tags,
  shippingCost,
  sellerRating,
  onViewProfile,
}: ArticleDetailsProps) {
  const hygieneRequirement = articleHygieneRequirement(article.categoryIds);
  const hygiene = evaluateArticleHygieneInput(article.categoryIds, article.condition,
    articleHygieneInputFromStored(article.categoryIds, article.sellerId, article.hygieneDeclaration));
  const brandLabel = article.brandStatus === 'unbranded' ? 'Sans marque'
    : article.brandStatus === 'unknown' ? 'Marque non identifiée'
      : article.brand?.trim();
  const detailRows = buildDetailRows(article, categoryLabel);
  const showHygiene = hygieneRequirement !== 'none' && hygieneRequirement !== 'invalid';
  const showDefects = typeof article.hasKnownDefects === 'boolean';
  const showAlterations = article.hasAlterations !== undefined;
  const showDescription = !!article.description?.trim() || showHygiene || showDefects || showAlterations;
  const showShipping = SHIPPING_ENABLED && article.isShipping;
  const hasMeetupSpots = (article.preferredMeetupSpots?.length ?? 0) > 0;

  return (
    <View style={styles.infoBlock}>
      <Animated.View testID="article-summary" entering={FadeInDown.duration(animations.duration.slow).delay(80)} style={styles.summary}>
        {brandLabel ? <Text style={styles.brandCategory}>{brandLabel}</Text> : null}
        <Text style={styles.title}>{article.title}</Text>

        <View style={styles.priceRow}>
          <Text testID="article-price" style={styles.price}>{formatPrice(article.price)}</Text>
          {article.originalPrice != null && (
            <Text style={styles.originalPrice}>{formatPrice(article.originalPrice)}</Text>
          )}
        </View>

        {tags.length > 0 && (
          <View style={styles.tagsRow}>
            {tags.map((tag, i) => (
              <View key={i} style={[styles.tag, styles.badgeFit]}>
                <Text style={[styles.tagText, styles.badgeTextFit]}>{tag}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.engagementRow}>
          <View style={styles.engagementItem}>
            <Ionicons name="heart-outline" size={13} color={colors.muted} />
            <Text style={styles.engagementText}>{article.likes}</Text>
          </View>
          <View style={styles.engagementItem}>
            <Ionicons name="eye-outline" size={13} color={colors.muted} />
            <Text style={styles.engagementText}>{article.views} vues</Text>
          </View>
          <Text style={styles.engagementDate}>Publié {formatArticleDate(article.createdAt)}</Text>
        </View>
      </Animated.View>

      {detailRows.length > 0 && (
        <Animated.View testID="article-details-section" entering={FadeInDown.duration(animations.duration.slow).delay(120)} style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Détails</Text>
          <View style={styles.detailsList}>
            {detailRows.map(row => (
              <View key={row.label} style={styles.detailRow}>
                <Text style={styles.detailLabel}>{row.label}</Text>
                <Text style={styles.detailValue}>{row.value}</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      )}

      {showDescription && (
        <Animated.View testID="article-description-section" entering={FadeInDown.duration(animations.duration.slow).delay(160)} style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Description</Text>
          {article.description?.trim() ? <Text style={styles.description}>{article.description}</Text> : null}
          {showHygiene && (
            <View style={styles.declaration}>
              <Text style={styles.sectionLabel}>Déclaration du vendeur — hygiène</Text>
              <Text style={styles.description}>
                {hygiene.declaration?.kind === 'underwear' ? 'Le vendeur déclare que ce sous-vêtement n’a jamais été porté.'
                  : hygiene.declaration?.kind === 'cosmetic' ? 'Le vendeur déclare que ce cosmétique est neuf et encore scellé.'
                    : hygiene.declaration?.kind === 'not_applicable' ? 'Le vendeur déclare que cet article est d’une autre nature, sans sous-vêtement ou cosmétique.'
                      : 'La déclaration d’hygiène du vendeur reste à compléter avant une nouvelle vente.'}
              </Text>
            </View>
          )}
          {showDefects && (
            <View style={styles.declaration}>
              <Text style={styles.sectionLabel}>Défauts déclarés</Text>
              <Text style={styles.description}>
                {article.hasKnownDefects === true
                  ? article.defectsDescription || 'Le vendeur signale des défauts, sans précision.'
                  : 'Aucun défaut connu déclaré par le vendeur.'}
              </Text>
            </View>
          )}
          {showAlterations && (
            <View style={styles.declaration}>
              <Text style={styles.sectionLabel}>Retouches déclarées</Text>
              <Text style={styles.description}>
                {article.hasAlterations === true
                  ? article.alterationsDescription || 'Le vendeur signale des retouches, sans précision.'
                  : article.hasAlterations === false ? 'Aucune retouche connue déclarée par le vendeur.'
                    : article.hasAlterations === null ? 'Le vendeur ne sait pas si l’article a été retouché.'
                      : 'Les retouches n’ont pas été déclarées.'}
              </Text>
            </View>
          )}
        </Animated.View>
      )}

      {(article.isHandDelivery || hasMeetupSpots) && (
        <Animated.View testID="article-meetup-section" entering={FadeInDown.duration(animations.duration.slow).delay(200)} style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            {article.isHandDelivery ? 'Remise en personne' : 'Lieux de rencontre suggérés'}
          </Text>
          {article.isHandDelivery && (
            <View style={styles.deliveryLocation}>
              <Ionicons name="location-outline" size={16} color={colors.primary} />
              <View style={styles.deliveryCardContent}>
                {article.neighborhoods && article.neighborhoods.length > 0
                  ? article.neighborhoods.map((n, i) => <Text key={i} style={styles.description}>{n.name}</Text>)
                  : <Text style={styles.description}>{article.neighborhood?.name || 'À convenir'}</Text>}
              </View>
            </View>
          )}
          {hasMeetupSpots && (
            <View style={styles.declaration}>
              {article.isHandDelivery && <Text style={styles.sectionLabel}>Lieux de rencontre suggérés</Text>}
              <View style={styles.spotsRow}>
                {article.preferredMeetupSpots!.map((spot, i) => (
                  <View key={i} style={styles.spotChip}>
                    <Ionicons name={spotIcon(spot.category) as React.ComponentProps<typeof Ionicons>['name']} size={12} color={colors.muted} />
                    <Text style={styles.spotName}>{spot.name}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </Animated.View>
      )}

      {showShipping && (
        <Animated.View testID="article-shipping-section" entering={FadeInDown.duration(animations.duration.slow).delay(240)} style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Livraison</Text>
          <Text style={styles.description}>{shippingCost ? formatPrice(shippingCost) : 'Tarif calculé à l’achat'}</Text>
          {article.packageSize && (
            <View style={styles.tagsRow}>
              <View style={[styles.packageTag, styles.badgeFit]}>
                <Text style={styles.packageTagText}>{PACKAGE_SIZE_LABELS[article.packageSize] || article.packageSize}</Text>
              </View>
            </View>
          )}
        </Animated.View>
      )}

      <Animated.View testID="article-seller-section" entering={FadeInDown.duration(animations.duration.slow).delay(280)} style={styles.section}>
        <Pressable style={styles.sellerCard} onPress={onViewProfile} accessibilityRole="button" accessibilityLabel={`Voir le profil de ${formatDisplayName(article.sellerName)}`}>
          <Avatar source={article.sellerImage} name={article.sellerName} size="md" />
          <View style={styles.sellerInfo}>
            <Text style={styles.sellerName}>{formatDisplayName(article.sellerName)}</Text>
            <Text style={styles.sellerMeta}>
              {article.neighborhoods && article.neighborhoods.length > 0
                ? article.neighborhoods.map(n => n.name).join(', ')
                : article.neighborhood?.name}
              {article.neighborhood?.borough && !(article.neighborhoods && article.neighborhoods.length > 0)
                ? ` · ${article.neighborhood.borough}` : ''}
            </Text>
          </View>
          {sellerRating && (
            <View style={styles.sellerRatingContainer}>
              <Ionicons name="star" size={13} color={colors.primary} />
              <Text style={styles.sellerRatingText}>{sellerRating}</Text>
            </View>
          )}
          <Ionicons name="chevron-forward" size={16} color={colors.muted} />
        </Pressable>
      </Animated.View>

      <SimilarProducts currentArticleId={article.id} category={article.category} categoryIds={article.categoryIds} maxResults={10} />
    </View>
  );
}

export const ArticleDetails = React.memo(ArticleDetailsComponent);
