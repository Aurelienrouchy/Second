/**
 * Article detail screen helpers.
 */

import { APP_LOCALE } from '@/constants/locale';
import { getCategoryInfoFromIds, getCategoryPath, getLeafCategoryLabel } from '@/data/categories-v2';
import { getColorName } from '@/data/colors';
import { getConditionLabel } from '@/data/conditions';
import { getMaterialName } from '@/data/materials';
import type { Article } from '@/types';

/** Priority badges; descriptive attributes are displayed in the details list. */
export const buildTags = (article: Article) => {
  const tags: string[] = [];
  // Historical documents can still carry an unqualified size string.
  const size = article.size as Article['size'] | string;
  if (typeof size === 'string' && size.trim()) tags.push(`Taille ${size} (système non déclaré)`);
  else if (typeof size === 'object' && size?.value?.trim()) {
    tags.push(`Taille ${size.value} ${size.system || '(système non déclaré)'}`);
  }
  if (article.condition?.trim()) tags.push(getConditionLabel(article.condition));
  return tags;
};

/** Keep canonical root + leaf, without parsing a translated breadcrumb. */
export const getCompactCategoryLabel = (article: Article, fallbackLabel?: string): string => {
  const ids = article.categoryIds ?? [];
  const leaf = getLeafCategoryLabel(ids);
  const path = ids.length ? getCategoryPath(ids[ids.length - 1]) : null;
  let previousIndex = -1;
  const coherent = path && ids.every(id => {
    const index = path.indexOf(id);
    if (index <= previousIndex) return false;
    previousIndex = index;
    return true;
  });
  if (leaf && coherent && path) {
    const parent = getCategoryInfoFromIds([path[0]])?.displayName;
    return parent && parent !== leaf ? `${parent} · ${leaf}` : leaf;
  }
  return article.category?.trim() || fallbackLabel?.trim() || '';
};

function attributeValues(values: string[] | undefined, legacy: string | undefined): string[] {
  const present = values?.map(value => value.trim()).filter(Boolean) ?? [];
  return present.length ? present : legacy?.trim() ? [legacy.trim()] : [];
}

/** Display-only labels; raw category and attribute values remain untouched. */
export const buildDetailRows = (article: Article, fallbackCategory?: string) => {
  const rows = [
    {label: 'Catégorie', value: getCompactCategoryLabel(article, fallbackCategory)},
    {label: 'Couleur', value: attributeValues(article.colors, article.color).map(getColorName).join(', ')},
    {label: 'Matière', value: attributeValues(article.materials, article.material).map(getMaterialName).join(', ')},
    {label: 'Motif', value: article.pattern?.trim() ?? ''},
  ];
  return rows.filter(row => row.value);
};

/** Compute discount percentage from price + originalPrice */
export const getDiscountPercent = (price: number, originalPrice?: number) => {
  if (!originalPrice || originalPrice <= price) return null;
  return Math.round((1 - price / originalPrice) * 100);
};

/** Ionicons icon name for meetup spot category (emojis banned by DS). */
export const spotIcon = (category?: string): string => {
  switch (category) {
    case 'cafe': return 'cafe-outline';
    case 'metro': return 'train-outline';
    case 'park': return 'leaf-outline';
    case 'library': return 'book-outline';
    case 'mall': return 'storefront-outline';
    case 'community_center': return 'people-outline';
    default: return 'location-outline';
  }
};

/** Format date relative to now in French. */
export const formatArticleDate = (date: Date) => {
  const now = new Date();
  const diffInMs = now.getTime() - date.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays === 0) return 'Aujourd\'hui';
  if (diffInDays === 1) return 'Hier';
  if (diffInDays < 7) return `Il y a ${diffInDays}j`;
  if (diffInDays < 30) return `Il y a ${Math.floor(diffInDays / 7)} sem.`;
  return date.toLocaleDateString(APP_LOCALE);
};
